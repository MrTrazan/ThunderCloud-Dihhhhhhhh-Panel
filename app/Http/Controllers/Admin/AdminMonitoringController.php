<?php

namespace Pterodactyl\Http\Controllers\Admin;

use GuzzleHttp\Client;
use Illuminate\View\View;
use Illuminate\Http\Request;
use Pterodactyl\Models\User;
use Pterodactyl\Models\Server;
use Pterodactyl\Models\ActivityLog;
use Illuminate\Support\Facades\Cache;
use GuzzleHttp\Exception\TransferException;
use Pterodactyl\Http\Controllers\Controller;

class AdminMonitoringController extends Controller
{
    /**
     * Show audit logs performed by administrators (plus optional toggle for all panel activity).
     */
    public function adminLogs(Request $request): View
    {
        $scope = $request->query('scope', 'admin') === 'all' ? 'all' : 'admin';
        $search = trim((string) $request->query('q', ''));
        $eventFilter = trim((string) $request->query('event', ''));

        $query = ActivityLog::query()
            ->with(['actor', 'subjects'])
            ->orderByDesc('timestamp')
            ->orderByDesc('id');

        if ($scope === 'admin') {
            $query->where(function ($q) {
                $q->where('event', 'like', 'admin:%')
                    ->orWhereHasMorph('actor', [User::class], fn ($u) => $u->where('root_admin', true));
            });
        }

        if ($eventFilter !== '') {
            $query->where('event', 'like', $eventFilter . '%');
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('event', 'like', '%' . $search . '%')
                    ->orWhere('description', 'like', '%' . $search . '%')
                    ->orWhere('ip', 'like', '%' . $search . '%')
                    ->orWhereHasMorph('actor', [User::class], function ($u) use ($search) {
                        $u->where('username', 'like', '%' . $search . '%')
                            ->orWhere('email', 'like', '%' . $search . '%');
                    });
            });
        }

        $logs = $query->paginate(25)->appends($request->query());

        $totalAdminEvents = ActivityLog::query()
            ->where(function ($q) {
                $q->where('event', 'like', 'admin:%')
                    ->orWhereHasMorph('actor', [User::class], fn ($u) => $u->where('root_admin', true));
            })
            ->count();

        $events24h = ActivityLog::query()
            ->where('timestamp', '>=', now()->subDay())
            ->where(function ($q) {
                $q->where('event', 'like', 'admin:%')
                    ->orWhereHasMorph('actor', [User::class], fn ($u) => $u->where('root_admin', true));
            })
            ->count();

        $themeEvents = ActivityLog::query()->where('event', 'like', 'admin:theme.%')->orWhere('event', 'like', 'admin:addons.%')->count();

        return view('admin.logs.admin', [
            'logs' => $logs,
            'scope' => $scope,
            'search' => $search,
            'eventFilter' => $eventFilter,
            'stats' => [
                'total' => $totalAdminEvents,
                'last24h' => $events24h,
                'themeChanges' => $themeEvents,
            ],
        ]);
    }

    /**
     * Show server creation history using the real servers table plus admin:server.create audit entries.
     */
    public function serverCreateLogs(Request $request): View
    {
        $search = trim((string) $request->query('q', ''));

        $query = Server::query()
            ->with(['user', 'node', 'egg', 'allocation'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', '%' . $search . '%')
                    ->orWhere('uuid', 'like', '%' . $search . '%')
                    ->orWhere('uuidShort', 'like', '%' . $search . '%')
                    ->orWhereHas('user', function ($u) use ($search) {
                        $u->where('username', 'like', '%' . $search . '%')
                            ->orWhere('email', 'like', '%' . $search . '%');
                    })
                    ->orWhereHas('node', function ($n) use ($search) {
                        $n->where('name', 'like', '%' . $search . '%');
                    });
            });
        }

        $servers = $query->paginate(25)->appends($request->query());

        $auditByServerUuid = [];
        $uuids = $servers->pluck('uuid')->filter()->all();
        if (!empty($uuids)) {
            $audits = ActivityLog::query()
                ->with('actor')
                ->where('event', 'admin:server.create')
                ->orderByDesc('timestamp')
                ->limit(200)
                ->get();

            foreach ($audits as $audit) {
                $sUuid = (string) ($audit->properties?->get('server_uuid') ?? '');
                if ($sUuid !== '' && in_array($sUuid, $uuids, true) && !isset($auditByServerUuid[$sUuid])) {
                    $auditByServerUuid[$sUuid] = $audit;
                }
            }
        }

        return view('admin.logs.servers', [
            'servers' => $servers,
            'auditByServerUuid' => $auditByServerUuid,
            'search' => $search,
            'stats' => [
                'total' => Server::count(),
                'last24h' => Server::where('created_at', '>=', now()->subDay())->count(),
                'last7d' => Server::where('created_at', '>=', now()->subDays(7))->count(),
            ],
        ]);
    }

    /**
     * Monitor live server utilization against configured CPU, RAM, and Disk thresholds to spot overloading servers.
     */
    public function overloads(Request $request): View
    {
        $cpuThreshold = max(10, min(100, (int) $request->query('cpu', 85)));
        $ramThreshold = max(10, min(100, (int) $request->query('ram', 85)));
        $diskThreshold = max(10, min(100, (int) $request->query('disk', 85)));
        $statusFilter = (string) $request->query('status', 'all');
        $forceRefresh = $request->boolean('refresh');

        $servers = Server::query()
            ->with(['user', 'node', 'allocation'])
            ->orderBy('name')
            ->limit(100)
            ->get();

        $deadNodes = [];
        $clients = [];
        $rows = [];
        $counts = [
            'total' => $servers->count(),
            'overloading' => 0,
            'warning' => 0,
            'online' => 0,
            'offline' => 0,
            'unreachable' => 0,
        ];

        foreach ($servers as $server) {
            $node = $server->node;
            $cacheKey = "admin:overload:{$server->uuid}";
            $details = null;
            $unreachable = false;

            if (!$node || $node->maintenance_mode) {
                $unreachable = true;
            } elseif (isset($deadNodes[$node->id])) {
                $unreachable = true;
            } else {
                if ($forceRefresh) {
                    Cache::forget($cacheKey);
                }

                $cached = Cache::get($cacheKey);
                if (is_array($cached)) {
                    $details = $cached;
                } else {
                    try {
                        if (!isset($clients[$node->id])) {
                            $clients[$node->id] = new Client([
                                'verify' => app()->environment('production'),
                                'base_uri' => $node->getConnectionAddress(),
                                'connect_timeout' => 1.5,
                                'timeout' => 2.5,
                                'headers' => [
                                    'Authorization' => 'Bearer ' . $node->getDecryptedKey(),
                                    'Accept' => 'application/json',
                                ],
                            ]);
                        }
                        $resp = $clients[$node->id]->get('/api/servers/' . $server->uuid);
                        $decoded = json_decode((string) $resp->getBody(), true);
                        if (is_array($decoded)) {
                            $details = $decoded;
                            Cache::put($cacheKey, $details, now()->addSeconds(15));
                        } else {
                            $unreachable = true;
                        }
                    } catch (TransferException) {
                        $deadNodes[$node->id] = true;
                        $unreachable = true;
                    } catch (\Throwable) {
                        $unreachable = true;
                    }
                }
            }

            $state = $details['state'] ?? ($unreachable ? 'unreachable' : 'offline');
            $cpuAbs = (float) data_get($details, 'utilization.cpu_absolute', 0);
            $memBytes = (int) data_get($details, 'utilization.memory_bytes', 0);
            $diskBytes = (int) data_get($details, 'utilization.disk_bytes', 0);

            $cpuLimit = (int) $server->cpu;
            $memLimitBytes = (int) $server->memory * 1024 * 1024;
            $diskLimitBytes = (int) $server->disk * 1024 * 1024;

            $cpuPct = $cpuLimit > 0 ? round(min(999, ($cpuAbs / $cpuLimit) * 100), 1) : null;
            $ramPct = $memLimitBytes > 0 ? round(min(999, ($memBytes / $memLimitBytes) * 100), 1) : null;
            $diskPct = $diskLimitBytes > 0 ? round(min(999, ($diskBytes / $diskLimitBytes) * 100), 1) : null;

            $reasons = [];
            $isWarning = false;
            $isOverload = false;

            if (!$unreachable) {
                if ($cpuPct !== null) {
                    if ($cpuPct >= $cpuThreshold) {
                        $isOverload = true;
                        $reasons[] = "CPU {$cpuPct}%";
                    } elseif ($cpuPct >= max(10, $cpuThreshold - 15)) {
                        $isWarning = true;
                    }
                }
                if ($ramPct !== null) {
                    if ($ramPct >= $ramThreshold) {
                        $isOverload = true;
                        $reasons[] = "RAM {$ramPct}%";
                    } elseif ($ramPct >= max(10, $ramThreshold - 15)) {
                        $isWarning = true;
                    }
                }
                if ($diskPct !== null) {
                    if ($diskPct >= $diskThreshold) {
                        $isOverload = true;
                        $reasons[] = "Disk {$diskPct}%";
                    } elseif ($diskPct >= max(10, $diskThreshold - 15)) {
                        $isWarning = true;
                    }
                }
            }

            if ($unreachable) {
                $health = 'unreachable';
                $counts['unreachable']++;
                $severity = 2;
            } elseif ($isOverload) {
                $health = 'overloading';
                $counts['overloading']++;
                $counts['online']++;
                $severity = 5;
            } elseif ($isWarning) {
                $health = 'warning';
                $counts['warning']++;
                if ($state === 'running') {
                    $counts['online']++;
                }
                $severity = 4;
            } elseif ($state === 'running' || $state === 'starting') {
                $health = 'normal';
                $counts['online']++;
                $severity = 3;
            } else {
                $health = 'offline';
                $counts['offline']++;
                $severity = 1;
            }

            $peak = max($cpuPct ?? 0, $ramPct ?? 0, $diskPct ?? 0);

            $rows[] = [
                'server' => $server,
                'state' => $state,
                'health' => $health,
                'severity' => $severity,
                'peak' => $peak,
                'cpuAbs' => round($cpuAbs, 1),
                'cpuPct' => $cpuPct,
                'memBytes' => $memBytes,
                'memLimitBytes' => $memLimitBytes,
                'ramPct' => $ramPct,
                'diskBytes' => $diskBytes,
                'diskLimitBytes' => $diskLimitBytes,
                'diskPct' => $diskPct,
                'reasons' => $reasons,
            ];
        }

        usort($rows, function (array $a, array $b) {
            if ($a['severity'] !== $b['severity']) {
                return $b['severity'] <=> $a['severity'];
            }
            return $b['peak'] <=> $a['peak'];
        });

        if (in_array($statusFilter, ['overloading', 'warning', 'normal', 'offline', 'unreachable'], true)) {
            $rows = array_values(array_filter($rows, fn (array $r) => $r['health'] === $statusFilter));
        }

        return view('admin.overloads', [
            'rows' => $rows,
            'counts' => $counts,
            'cpuThreshold' => $cpuThreshold,
            'ramThreshold' => $ramThreshold,
            'diskThreshold' => $diskThreshold,
            'statusFilter' => $statusFilter,
        ]);
    }
}
