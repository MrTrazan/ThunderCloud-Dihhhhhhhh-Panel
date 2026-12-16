#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/MrTrazan/ThunderCloud-Dihhhhhhhh-Panel.git}"
REPO_BRANCH="${REPO_BRANCH:-main}"
PANEL_DIR="${PANEL_DIR:-/var/www/pterodactyl}"
PHP_VERSION="8.3"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this script as root: sudo bash install.sh" >&2
  exit 1
fi

if ! command -v apt-get >/dev/null 2>&1; then
  echo "This installer supports Debian/Ubuntu (apt-get)." >&2
  exit 1
fi

prompt_tty() {
  local prompt_text="$1"
  local default_val="${2:-}"
  local reply=""
  if [[ -r /dev/tty ]]; then
    read -r -p "${prompt_text}" reply </dev/tty
  else
    reply="${default_val}"
  fi
  echo "${reply:-$default_val}"
}

set_env_value() {
  local env_file="$1"
  local key="$2"
  local value="$3"
  php -r '
    $file = $argv[1];
    $key = $argv[2];
    $val = $argv[3];
    $needsQuotes = preg_match("/[\s#\"'\''\\\\]/", $val) === 1;
    $formatted = $needsQuotes ? "\"" . addcslashes($val, "\\\"") . "\"" : $val;
    $content = file_exists($file) ? file_get_contents($file) : "";
    $pattern = "/^" . preg_quote($key, "/") . "=.*/m";
    $line = $key . "=" . $formatted;
    if (preg_match($pattern, $content) === 1) {
      $content = preg_replace($pattern, str_replace(["\\", "$"], ["\\\\", "\\$"], $line), $content);
    } else {
      $content = rtrim($content) . "\n" . $line . "\n";
    }
    file_put_contents($file, $content);
  ' "${env_file}" "${key}" "${value}"
}

ensure_packages() {
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y
  apt-get install -y software-properties-common curl apt-transport-https ca-certificates gnupg lsb-release git unzip tar openssl

  local os_id
  os_id="$(. /etc/os-release && echo "${ID}")"

  if [[ "${os_id}" == "ubuntu" ]]; then
    add-apt-repository -y ppa:ondrej/php
  else
    curl -fsSL https://packages.sury.org/php/apt.gpg | gpg --dearmor -o /usr/share/keyrings/sury-php.gpg
    echo "deb [signed-by=/usr/share/keyrings/sury-php.gpg] https://packages.sury.org/php/ $(lsb_release -sc) main" > /etc/apt/sources.list.d/sury-php.list
  fi

  apt-get update -y
  apt-get install -y \
    "php${PHP_VERSION}" \
    "php${PHP_VERSION}-{cli,common,gd,mysql,mbstring,bcmath,xml,fpm,curl,zip,intl,redis}" \
    mariadb-server \
    nginx \
    redis-server

  systemctl enable --now mariadb redis-server "php${PHP_VERSION}-fpm" nginx

  if ! command -v composer >/dev/null 2>&1; then
    echo "==> Installing Composer..."
    curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
  fi
}

setup_queue_and_cron() {
  cat > /etc/systemd/system/pteroq.service <<EOF
[Unit]
Description=Pterodactyl Queue Worker
After=redis-server.service

[Service]
User=www-data
Group=www-data
Restart=always
ExecStart=/usr/bin/php ${PANEL_DIR}/artisan queue:work --queue=high,standard,low --sleep=3 --tries=3
StartLimitInterval=180
StartLimitBurst=30
RestartSec=5s

[Install]
WantedBy=multi-user.target
EOF

  systemctl daemon-reload
  systemctl enable --now pteroq.service

  local cron_line="* * * * * php ${PANEL_DIR}/artisan schedule:run >> /dev/null 2>&1"
  local current_cron=""
  current_cron="$(crontab -l 2>/dev/null || true)"
  if ! grep -Fq "${PANEL_DIR}/artisan schedule:run" <<< "${current_cron}"; then
    (printf "%s\n%s\n" "${current_cron}" "${cron_line}" | sed '/^$/d') | crontab -
  fi
}

setup_nginx() {
  local fqdn="$1"
  local use_ssl="$2"
  local php_sock="/run/php/php${PHP_VERSION}-fpm.sock"

  rm -f /etc/nginx/sites-enabled/default

  cat > /etc/nginx/sites-available/pterodactyl.conf <<EOF
server {
    listen 80;
    server_name ${fqdn};

    root ${PANEL_DIR}/public;
    index index.html index.htm index.php;
    charset utf-8;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    access_log off;
    error_log  /var/log/nginx/pterodactyl.app-error.log error;

    client_max_body_size 100m;
    client_body_timeout 120s;

    sendfile off;

    location ~ \.php$ {
        fastcgi_split_path_info ^(.+\.php)(/.+)$;
        fastcgi_pass unix:${php_sock};
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param PHP_VALUE "upload_max_filesize = 100M \n post_max_size=100M";
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        fastcgi_param HTTP_PROXY "";
        fastcgi_intercept_errors off;
        fastcgi_buffer_size 16k;
        fastcgi_buffers 4 16k;
        fastcgi_connect_timeout 300;
        fastcgi_send_timeout 300;
        fastcgi_read_timeout 300;
    }

    location ~ /\.ht {
        deny all;
    }
}
EOF

  ln -sf /etc/nginx/sites-available/pterodactyl.conf /etc/nginx/sites-enabled/pterodactyl.conf
  nginx -t
  systemctl reload nginx

  if [[ "${use_ssl}" == "y" || "${use_ssl}" == "Y" ]]; then
    apt-get install -y certbot python3-certbot-nginx
    certbot --nginx -d "${fqdn}" --non-interactive --agree-tos --register-unsafely-without-email --redirect || {
      echo "Certbot did not complete. Check DNS for ${fqdn} and rerun: certbot --nginx -d ${fqdn}" >&2
    }
  fi
}

fix_permissions() {
  chown -R www-data:www-data "${PANEL_DIR}"
  chmod -R 755 "${PANEL_DIR}/storage" "${PANEL_DIR}/bootstrap/cache"
}

SCRIPT_DIR=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

if [[ -f "${PANEL_DIR}/.env" ]]; then
  echo "==> Existing installation detected at ${PANEL_DIR}. Running update..."
  cp "${PANEL_DIR}/.env" "${PANEL_DIR}/.env.bak.$(date +%Y%m%d-%H%M%S)"
  cd "${PANEL_DIR}"
  php artisan down || true

  if [[ -d "${PANEL_DIR}/.git" ]]; then
    git fetch origin "${REPO_BRANCH}"
    git checkout "${REPO_BRANCH}"
    git pull --ff-only origin "${REPO_BRANCH}"
  else
    echo "Warning: ${PANEL_DIR} is not a git repo; skipping git pull." >&2
  fi

  COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader
  php artisan migrate --force
  php artisan view:clear
  php artisan config:clear
  php artisan cache:clear
  fix_permissions
  systemctl restart pteroq.service 2>/dev/null || true
  php artisan queue:restart || true
  php artisan up
  echo "Done! ThunderCloud panel updated."
  exit 0
fi

FQDN="$(prompt_tty "Panel domain or IP (e.g. panel.example.com): ")"
if [[ -z "${FQDN}" ]]; then
  echo "Domain or IP is required." >&2
  exit 1
fi

USE_SSL="n"
APP_URL="http://${FQDN}"
if [[ ! "${FQDN}" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  USE_SSL="$(prompt_tty "Enable free HTTPS with Let's Encrypt? [Y/n]: " "Y")"
  if [[ "${USE_SSL}" == "y" || "${USE_SSL}" == "Y" ]]; then
    APP_URL="https://${FQDN}"
  fi
fi

DB_NAME="$(prompt_tty "Database name [panel]: " "panel")"
DB_USER="$(prompt_tty "Database username [pterodactyl]: " "pterodactyl")"
if [[ ! "${DB_NAME}" =~ ^[a-zA-Z0-9_]+$ || ! "${DB_USER}" =~ ^[a-zA-Z0-9_]+$ ]]; then
  echo "Database name and username may only contain letters, numbers, and underscores." >&2
  exit 1
fi
DB_PASS="$(openssl rand -hex 18)"

echo "==> Installing system dependencies (PHP ${PHP_VERSION}, MariaDB, Redis, Nginx, Composer)..."
ensure_packages

echo "==> Fetching ThunderCloud panel into ${PANEL_DIR}..."
mkdir -p "${PANEL_DIR}"
if [[ -n "${SCRIPT_DIR}" && "${SCRIPT_DIR}" == "${PANEL_DIR}" ]]; then
  echo "Already inside ${PANEL_DIR}."
elif [[ -n "${SCRIPT_DIR}" && -f "${SCRIPT_DIR}/artisan" && "${SCRIPT_DIR}" != "${PANEL_DIR}" ]]; then
  cp -a "${SCRIPT_DIR}/." "${PANEL_DIR}/"
elif [[ -z "$(ls -A "${PANEL_DIR}" 2>/dev/null || true)" ]]; then
  git clone --branch "${REPO_BRANCH}" "${REPO_URL}" "${PANEL_DIR}"
else
  echo "Error: ${PANEL_DIR} is not empty and has no .env file. Clear it or set PANEL_DIR." >&2
  exit 1
fi

echo "==> Configuring MariaDB database..."
mariadb -u root <<SQL
CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;
CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
ALTER USER '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1' WITH GRANT OPTION;
FLUSH PRIVILEGES;
SQL

cd "${PANEL_DIR}"
cp .env.example .env

echo "==> Installing PHP packages..."
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader

echo "==> Writing .env..."
php artisan key:generate --force
set_env_value "${PANEL_DIR}/.env" "APP_NAME" "ThunderCloud"
set_env_value "${PANEL_DIR}/.env" "APP_URL" "${APP_URL}"
set_env_value "${PANEL_DIR}/.env" "APP_ENVIRONMENT_ONLY" "false"
set_env_value "${PANEL_DIR}/.env" "DB_CONNECTION" "mysql"
set_env_value "${PANEL_DIR}/.env" "DB_HOST" "127.0.0.1"
set_env_value "${PANEL_DIR}/.env" "DB_PORT" "3306"
set_env_value "${PANEL_DIR}/.env" "DB_DATABASE" "${DB_NAME}"
set_env_value "${PANEL_DIR}/.env" "DB_USERNAME" "${DB_USER}"
set_env_value "${PANEL_DIR}/.env" "DB_PASSWORD" "${DB_PASS}"
set_env_value "${PANEL_DIR}/.env" "CACHE_DRIVER" "redis"
set_env_value "${PANEL_DIR}/.env" "SESSION_DRIVER" "redis"
set_env_value "${PANEL_DIR}/.env" "QUEUE_CONNECTION" "redis"
set_env_value "${PANEL_DIR}/.env" "REDIS_HOST" "127.0.0.1"
set_env_value "${PANEL_DIR}/.env" "REDIS_PORT" "6379"

echo "==> Running database migrations & seeds..."
php artisan migrate --seed --force

echo "==> Create your admin account:"
if [[ -r /dev/tty ]]; then
  php artisan p:user:make </dev/tty
else
  echo "Skipping interactive user creation; run: php ${PANEL_DIR}/artisan p:user:make"
fi

echo "==> Setting permissions, cron, and queue worker..."
fix_permissions
setup_queue_and_cron

echo "==> Configuring Nginx..."
setup_nginx "${FQDN}" "${USE_SSL}"

php artisan config:clear
php artisan view:clear
php artisan cache:clear
fix_permissions

echo ""
echo "Installed! Open: ${APP_URL}"
echo "Appearance settings: ${APP_URL}/account/appearance"
echo "Database: ${DB_NAME} | User: ${DB_USER} (password stored in ${PANEL_DIR}/.env)"
