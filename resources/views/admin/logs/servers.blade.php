@extends('layouts.admin')

@section('title')
    Server Create Logs
@endsection

@section('content-header')
    <h1>Server Create Logs<small>History of every server created across your panel and nodes.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li class="active">Server Create Logs</li>
    </ol>
@endsection

@section('content')
    <div class="hp-kpi-grid">
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Total Servers</div>
            <div class="hp-kpi-value">{{ number_format($stats['total']) }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Created (24h)</div>
            <div class="hp-kpi-value" style="color: var(--hp-primary);">{{ number_format($stats['last24h']) }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Created (7d)</div>
            <div class="hp-kpi-value">{{ number_format($stats['last7d']) }}</div>
        </div>
    </div>

    <div class="row">
        <div class="col-xs-12">
            <div class="box">
                <div class="box-header with-border" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                    <h3 class="box-title"><i class="fa fa-plus-square" style="color:var(--hp-primary);margin-right:6px;"></i> Server Creation History</h3>
                    <form method="GET" action="{{ route('admin.logs.servers') }}" class="form-inline" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                        <input type="text" name="q" value="{{ $search }}" class="form-control input-sm" placeholder="Search server, owner, node..." />
                        <button type="submit" class="btn btn-sm btn-primary"><i class="fa fa-search"></i> Search</button>
                        <a href="{{ route('admin.logs.servers') }}" class="btn btn-sm btn-default">Reset</a>
                    </form>
                </div>
                <div class="box-body table-responsive no-padding hp-table-wrap">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Created</th>
                                <th>Server</th>
                                <th>Owner</th>
                                <th>Created By</th>
                                <th>Node / Address</th>
                                <th>Limits</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($servers as $server)
                                @php
                                    $audit = $auditByServerUuid[$server->uuid] ?? null;
                                    $creator = $audit?->actor;
                                    $alloc = $server->allocation;
                                    $addr = $alloc ? ($alloc->alias ?: $alloc->ip) . ':' . $alloc->port : 'Unassigned';
                                    $badgeClass = match($server->status) {
                                        'suspended' => 'hp-badge-danger',
                                        'installing', 'restoring_backup' => 'hp-badge-warn',
                                        default => 'hp-badge-ok',
                                    };
                                @endphp
                                <tr>
                                    <td style="white-space:nowrap;">
                                        <div>{{ $server->created_at ? $server->created_at->format('Y-m-d H:i:s') : '—' }}</div>
                                        <small class="text-muted">{{ $server->created_at ? $server->created_at->diffForHumans() : '' }}</small>
                                    </td>
                                    <td>
                                        <a href="{{ route('admin.servers.view', $server->id) }}"><strong>{{ $server->name }}</strong></a>
                                        <div><code style="font-size:11px;background:rgba(255,255,255,0.06);color:#d4d4d8;">{{ $server->uuidShort }}</code></div>
                                    </td>
                                    <td>
                                        @if($server->user)
                                            <a href="{{ route('admin.users.view', $server->user->id) }}">{{ $server->user->username }}</a>
                                            <div><small class="text-muted">{{ $server->user->email }}</small></div>
                                        @else
                                            <span class="text-muted">—</span>
                                        @endif
                                    </td>
                                    <td>
                                        @if($creator)
                                            <a href="{{ route('admin.users.view', $creator->id) }}">{{ $creator->username }}</a>
                                            <div><small class="text-muted">IP: {{ $audit->ip ?: '—' }}</small></div>
                                        @else
                                            <span class="text-muted">Pre-log / API / CLI</span>
                                        @endif
                                    </td>
                                    <td>
                                        <div>{{ $server->node->name ?? '—' }}</div>
                                        <small class="text-muted">{{ $addr }}</small>
                                    </td>
                                    <td style="white-space:nowrap;">
                                        <small>
                                            CPU: <strong>{{ $server->cpu > 0 ? $server->cpu . '%' : 'Unlimited' }}</strong><br />
                                            RAM: <strong>{{ $server->memory > 0 ? $server->memory . ' MB' : 'Unlimited' }}</strong><br />
                                            Disk: <strong>{{ $server->disk > 0 ? $server->disk . ' MB' : 'Unlimited' }}</strong>
                                        </small>
                                    </td>
                                    <td>
                                        <span class="hp-badge {{ $badgeClass }}">{{ $server->status ? strtoupper($server->status) : 'ACTIVE' }}</span>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="7" class="text-center text-muted" style="padding:28px;">
                                        No servers found yet. Create a server under <a href="{{ route('admin.servers.new') }}">Servers → Create New</a> and it will be logged here.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                @if($servers->hasPages())
                    <div class="box-footer clearfix">
                        <div class="pull-right">{{ $servers->links() }}</div>
                    </div>
                @endif
            </div>
        </div>
    </div>
@endsection
