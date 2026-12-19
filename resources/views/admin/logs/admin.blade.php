@extends('layouts.admin')

@section('title')
    Admin Logs
@endsection

@section('content-header')
    <h1>Admin Logs<small>Track administrator actions and panel-wide audit events.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li class="active">Admin Logs</li>
    </ol>
@endsection

@section('content')
    <div class="hp-kpi-grid">
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Total Admin Events</div>
            <div class="hp-kpi-value">{{ number_format($stats['total']) }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Last 24 Hours</div>
            <div class="hp-kpi-value" style="color: var(--hp-primary);">{{ number_format($stats['last24h']) }}</div>
        </div>
        <div class="hp-kpi-card">
            <div class="hp-kpi-label">Theme &amp; Addon Changes</div>
            <div class="hp-kpi-value">{{ number_format($stats['themeChanges']) }}</div>
        </div>
    </div>

    <div class="row">
        <div class="col-xs-12">
            <div class="box">
                <div class="box-header with-border" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                    <h3 class="box-title"><i class="fa fa-history" style="color:var(--hp-primary);margin-right:6px;"></i> Audit Log Stream</h3>
                    <form method="GET" action="{{ route('admin.logs.admin') }}" class="form-inline" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                        <select name="scope" class="form-control input-sm">
                            <option value="admin" @if($scope === 'admin') selected @endif>Admin Actions Only</option>
                            <option value="all" @if($scope === 'all') selected @endif>All Activity Logs</option>
                        </select>
                        <select name="event" class="form-control input-sm">
                            <option value="">All Events</option>
                            <option value="admin:" @if($eventFilter === 'admin:') selected @endif>admin:*</option>
                            <option value="server:" @if($eventFilter === 'server:') selected @endif>server:*</option>
                            <option value="user:" @if($eventFilter === 'user:') selected @endif>user:*</option>
                            <option value="auth:" @if($eventFilter === 'auth:') selected @endif>auth:*</option>
                        </select>
                        <input type="text" name="q" value="{{ $search }}" class="form-control input-sm" placeholder="Search event, user, IP..." />
                        <button type="submit" class="btn btn-sm btn-primary"><i class="fa fa-search"></i> Filter</button>
                        <a href="{{ route('admin.logs.admin') }}" class="btn btn-sm btn-default">Reset</a>
                    </form>
                </div>
                <div class="box-body table-responsive no-padding hp-table-wrap">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Admin / Actor</th>
                                <th>Event</th>
                                <th>Details</th>
                                <th>IP Address</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($logs as $log)
                                @php
                                    $actor = $log->actor;
                                    $actorLabel = $actor ? ($actor->username ?? $actor->email ?? ('User #' . $actor->id)) : 'System / Anonymous';
                                    $isAdminEvent = str_starts_with((string) $log->event, 'admin:');
                                    $propsSummary = '';
                                    if ($log->properties && $log->properties->isNotEmpty()) {
                                        $propsSummary = json_encode($log->properties->except(['ip', 'useragent'])->toArray(), JSON_UNESCAPED_SLASHES);
                                        if ($propsSummary === '[]' || $propsSummary === '{}') {
                                            $propsSummary = '';
                                        }
                                    }
                                @endphp
                                <tr>
                                    <td style="white-space:nowrap;">
                                        <div>{{ $log->timestamp ? $log->timestamp->format('Y-m-d H:i:s') : '—' }}</div>
                                        <small class="text-muted">{{ $log->timestamp ? $log->timestamp->diffForHumans() : '' }}</small>
                                    </td>
                                    <td>
                                        @if($actor && isset($actor->id))
                                            <a href="{{ route('admin.users.view', $actor->id) }}">{{ $actorLabel }}</a>
                                            @if(!empty($actor->root_admin))
                                                <span class="hp-badge hp-badge-primary" style="margin-left:4px;">Admin</span>
                                            @endif
                                        @else
                                            <span class="text-muted">{{ $actorLabel }}</span>
                                        @endif
                                    </td>
                                    <td>
                                        <span class="hp-badge {{ $isAdminEvent ? 'hp-badge-primary' : 'hp-badge-muted' }}">
                                            {{ $log->event }}
                                        </span>
                                    </td>
                                    <td style="max-width:360px;">
                                        <div>{{ $log->description ?: '—' }}</div>
                                        @if($propsSummary)
                                            <code style="font-size:11px;display:inline-block;margin-top:3px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:rgba(255,255,255,0.06);color:#d4d4d8;">{{ $propsSummary }}</code>
                                        @endif
                                    </td>
                                    <td><code>{{ $log->ip ?: '—' }}</code></td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" class="text-center text-muted" style="padding:28px;">
                                        No matching logs recorded yet. Theme/addon changes, server creations, and admin activity appear here automatically.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                @if($logs->hasPages())
                    <div class="box-footer clearfix">
                        <div class="pull-right">{{ $logs->links() }}</div>
                    </div>
                @endif
            </div>
        </div>
    </div>
@endsection
