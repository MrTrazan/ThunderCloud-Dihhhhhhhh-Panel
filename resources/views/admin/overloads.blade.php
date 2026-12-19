@extends('layouts.admin')

@section('title')
    Server Overloads
@endsection

@section('content-header')
    <h1>Server Overloads<small>Live CPU, RAM, and disk saturation monitor across all nodes.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li class="active">Server Overloads</li>
    </ol>
@endsection

@section('content')
    <div class="hp-kpi-grid">
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Scanned Servers</div>
            <div class="hp-kpi-value">{{ $counts['total'] }}</div>
        </div>
        <div class="hp-kpi-card" style="border-color: {{ $counts['overloading'] > 0 ? 'rgba(239,68,68,0.55)' : 'rgba(255,255,255,0.08)' }};">
            <div class="hp-kpi-label">Overloading</div>
            <div class="hp-kpi-value" style="color: {{ $counts['overloading'] > 0 ? '#f87171' : '#fff' }};">{{ $counts['overloading'] }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Warning</div>
            <div class="hp-kpi-value" style="color: {{ $counts['warning'] > 0 ? '#fbbf24' : '#fff' }};">{{ $counts['warning'] }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Running Online</div>
            <div class="hp-kpi-value" style="color: #4ade80;">{{ $counts['online'] }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Node Unreachable</div>
            <div class="hp-kpi-value" style="color: #a1a1aa;">{{ $counts['unreachable'] }}</div>
        </div>
    </div>

    <div class="row">
        <div class="col-xs-12">
            <div class="box">
                <div class="box-header with-border" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                    <h3 class="box-title"><i class="fa fa-exclamation-triangle" style="color:var(--hp-primary);margin-right:6px;"></i> Overload Monitor</h3>
                    <form method="GET" action="{{ route('admin.overloads') }}" class="form-inline" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                        <label style="color:#a1a1aa;font-size:12px;">CPU % <input type="number" name="cpu" min="10" max="100" value="{{ $cpuThreshold }}" class="form-control input-sm" style="width:66px;" /></label>
                        <label style="color:#a1a1aa;font-size:12px;">RAM % <input type="number" name="ram" min="10" max="100" value="{{ $ramThreshold }}" class="form-control input-sm" style="width:66px;" /></label>
                        <label style="color:#a1a1aa;font-size:12px;">Disk % <input type="number" name="disk" min="10" max="100" value="{{ $diskThreshold }}" class="form-control input-sm" style="width:66px;" /></label>
                        <select name="status" class="form-control input-sm">
                            <option value="all" @if($statusFilter === 'all') selected @endif>All Servers</option>
                            <option value="overloading" @if($statusFilter === 'overloading') selected @endif>Overloading Only</option>
                            <option value="warning" @if($statusFilter === 'warning') selected @endif>Warning Only</option>
                            <option value="normal" @if($statusFilter === 'normal') selected @endif>Normal Online</option>
                            <option value="offline" @if($statusFilter === 'offline') selected @endif>Offline</option>
                            <option value="unreachable" @if($statusFilter === 'unreachable') selected @endif>Node Unreachable</option>
                        </select>
                        <button type="submit" class="btn btn-sm btn-primary">Apply</button>
                        <a href="{{ route('admin.overloads', ['cpu' => $cpuThreshold, 'ram' => $ramThreshold, 'disk' => $diskThreshold, 'status' => $statusFilter, 'refresh' => 1]) }}" class="btn btn-sm btn-default"><i class="fa fa-refresh"></i> Live Refresh</a>
                    </form>
                </div>
                <div class="box-body table-responsive no-padding hp-table-wrap">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Server</th>
                                <th>Owner / Node</th>
                                <th>Health</th>
                                <th>CPU</th>
                                <th>RAM</th>
                                <th>Disk</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($rows as $row)
                                @php
                                    $s = $row['server'];
                                    $badge = match($row['health']) {
                                        'overloading' => ['hp-badge-danger', 'OVERLOADING'],
                                        'warning' => ['hp-badge-warn', 'WARNING'],
                                        'normal' => ['hp-badge-ok', 'NORMAL'],
                                        'unreachable' => ['hp-badge-muted', 'UNREACHABLE'],
                                        default => ['hp-badge-muted', strtoupper($row['state'])],
                                    };
                                    $barColor = function ($pct, $thr) {
                                        if ($pct === null) return '#52525b';
                                        if ($pct >= $thr) return '#ef4444';
                                        if ($pct >= max(10, $thr - 15)) return '#f59e0b';
                                        return '#22c55e';
                                    };
                                    $fmtMb = fn($bytes) => $bytes > 0 ? number_format($bytes / 1048576, 1) . ' MB' : '0 MB';
                                @endphp
                                <tr>
                                    <td>
                                        <a href="{{ route('admin.servers.view', $s->id) }}"><strong>{{ $s->name }}</strong></a>
                                        <div><small class="text-muted">{{ $s->uuidShort }}</small></div>
                                    </td>
                                    <td>
                                        <div>{{ $s->user->username ?? '—' }}</div>
                                        <small class="text-muted">{{ $s->node->name ?? '—' }}</small>
                                    </td>
                                    <td>
                                        <span class="hp-badge {{ $badge[0] }}">{{ $badge[1] }}</span>
                                        @if(!empty($row['reasons']))
                                            <div style="font-size:11px;color:#f87171;margin-top:3px;">{{ implode(' · ', $row['reasons']) }}</div>
                                        @endif
                                    </td>
                                    <td style="min-width:125px;">
                                        @if($row['health'] === 'unreachable')
                                            <span class="text-muted">—</span>
                                        @else
                                            <small>{{ $row['cpuAbs'] }}% @if($s->cpu > 0) / {{ $s->cpu }}% ({{ $row['cpuPct'] }}%) @else (Unlimited) @endif</small>
                                            <div class="hp-meter"><span style="width:{{ min(100, $row['cpuPct'] ?? 0) }}%;background:{{ $barColor($row['cpuPct'], $cpuThreshold) }};"></span></div>
                                        @endif
                                    </td>
                                    <td style="min-width:135px;">
                                        @if($row['health'] === 'unreachable')
                                            <span class="text-muted">—</span>
                                        @else
                                            <small>{{ $fmtMb($row['memBytes']) }} @if($s->memory > 0) / {{ $s->memory }} MB ({{ $row['ramPct'] }}%) @else (Unlimited) @endif</small>
                                            <div class="hp-meter"><span style="width:{{ min(100, $row['ramPct'] ?? 0) }}%;background:{{ $barColor($row['ramPct'], $ramThreshold) }};"></span></div>
                                        @endif
                                    </td>
                                    <td style="min-width:135px;">
                                        @if($row['health'] === 'unreachable')
                                            <span class="text-muted">—</span>
                                        @else
                                            <small>{{ $fmtMb($row['diskBytes']) }} @if($s->disk > 0) / {{ $s->disk }} MB ({{ $row['diskPct'] }}%) @else (Unlimited) @endif</small>
                                            <div class="hp-meter"><span style="width:{{ min(100, $row['diskPct'] ?? 0) }}%;background:{{ $barColor($row['diskPct'], $diskThreshold) }};"></span></div>
                                        @endif
                                    </td>
                                    <td>
                                        <a href="{{ route('admin.servers.view', $s->id) }}" class="btn btn-xs btn-default">Inspect</a>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="7" class="text-center text-muted" style="padding:28px;">
                                        No servers match the selected filter. Once you add a Node + Wings and create servers, live overload detection appears here automatically.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="box-footer">
                    <small class="text-muted">Results are cached for 15 seconds per server with fast 2.5s Wings timeouts so unreachable nodes never stall this page. Click <strong>Live Refresh</strong> to force an immediate poll.</small>
                </div>
            </div>
        </div>
    </div>
@endsection
