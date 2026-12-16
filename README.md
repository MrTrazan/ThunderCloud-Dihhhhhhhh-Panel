# ThunderCloud — Custom Pterodactyl Panel (v1.15.3)

Built directly on top of official **Pterodactyl Panel `v1.15.3`** (real Laravel backend, real authentication/2FA/CAPTCHA, real Wings WebSocket console, real file manager, databases, schedules, backups, allocations, and admin area).

## What's Customized
- **Neutral obsidian-charcoal UI + single-color accent:** matte `#0a0a0c` / `#0d0d10` / `#0e0e12` / `#131317` / `#0b0b0e` surfaces with `1px solid #232329` borders, full outlined active nav pill, `3px` left-accent cards, tinted icon squares, and recessed code/console boxes — strictly **Red** (default) or **Blue** (zero color mixing across buttons, badges, charts, logo, and wallpapers).
- **3 Login Screens:** `Bloom` (centered frosted card over 3D bloom wallpaper), `Split R` (silk wave on right), and `Split L` (silk wave on left) — backed by official Pterodactyl `/auth/login`, `reaptcha`, 2FA checkpoint, and password reset.
- **ThunderCloud Logos & Favicon:** recolored `logo-red.png` and `logo-blue.png` under `public/themes/thundercloud/images/` swap automatically with the active color.
- **Built-in Appearance Settings (`/account/appearance`):** switch `Red`/`Blue`, `Deep`/`Obsidian`/`Elevated` contrast, `Sidebar`/`Compact`/`Topbar` layout, `Bloom`/`Split R`/`Split L` login screen, wallpaper toggle + opacity, and **Privacy Mode** (blur IPs, IDs & code blocks until hovered). Also quick-linked from `/server/:id/settings`.
- **Single-color Console Charts:** `chart.ts` and `StatGraphs.tsx` update CPU, Memory, and Network graphs live between Red and Blue with zero yellow/cyan mixing.
- **Upgraded Search Trigger:** `Ctrl+K` or `Ctrl+/` opens the server search modal.

## Deploy on Linux VPS
Follow standard Pterodactyl 1.x requirements (PHP 8.2/8.3, Composer, MariaDB/MySQL, Redis, Nginx, Node 22+):

```bash
# 1. Install PHP dependencies
composer install --no-dev --optimize-autoloader

# 2. Configure environment & database
cp .env.example .env
php artisan key:generate --force
php artisan p:environment:setup
php artisan p:environment:database
php artisan migrate --seed --force
php artisan p:user:make

# 3. Frontend assets are already pre-built in public/assets/!
#    If you modify resources/scripts/*, rebuild with:
yarn install --frozen-lockfile
yarn build:production

# 4. Set permissions
chown -R www-data:www-data /var/www/pterodactyl/*
```

## Key Customized Files
- `resources/views/templates/wrapper.blade.php` — pre-paint theme boot + favicon
- `resources/scripts/lib/thundercloud.ts` — preferences store & `useThunderCloudPrefs` hook
- `resources/scripts/assets/css/thundercloud.css` — neutral obsidian palette + Red/Blue tokens
- `resources/scripts/components/auth/LoginFormContainer.tsx` — `Bloom` / `Split R` / `Split L` login shell
- `resources/scripts/components/NavigationBar.tsx` — obsidian topbar + `Ctrl+K` search + privacy toggle
- `resources/scripts/routers/DashboardRouter.tsx` & `ServerRouter.tsx` — `Sidebar` / `Compact` / `Topbar` shells
- `resources/scripts/components/dashboard/AppearanceContainer.tsx` — `/account/appearance`
- `resources/scripts/components/server/console/chart.ts` & `StatGraphs.tsx` — live single-color charts
- `public/themes/thundercloud/images/` — ThunderCloud logos & wallpapers
