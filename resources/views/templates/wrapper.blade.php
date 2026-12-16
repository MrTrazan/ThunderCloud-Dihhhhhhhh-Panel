<!DOCTYPE html>
<html data-theme="red" data-login-layout="bloom" data-surface="obsidian" data-panel-layout="sidebar" data-bg="true" data-privacy="false">
    <head>
        <title>{{ config('app.name', 'ThunderCloud') }}</title>

        @section('meta')
            <meta charset="utf-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" name="viewport">
            <meta name="csrf-token" content="{{ csrf_token() }}">
            <meta name="robots" content="noindex">
            <link rel="apple-touch-icon" sizes="180x180" href="/themes/thundercloud/images/logo-red.png">
            <link rel="icon" type="image/png" href="/themes/thundercloud/images/logo-red.png">
            <link rel="shortcut icon" href="/themes/thundercloud/images/logo-red.png">
            <meta name="theme-color" content="#0a0a0c">
            <script>
                (function () {
                    try {
                        var root = document.documentElement;
                        var t = localStorage.getItem('tc-theme') === 'blue' ? 'blue' : 'red';
                        var l = localStorage.getItem('tc-login-layout');
                        var s = localStorage.getItem('tc-surface-tone');
                        var p = localStorage.getItem('tc-panel-layout');
                        var pr = localStorage.getItem('tc-privacy') === 'true';
                        var bg = localStorage.getItem('tc-show-bg') !== 'false';
                        var op = Number(localStorage.getItem('tc-bg-opacity'));
                        root.setAttribute('data-theme', t);
                        root.setAttribute('data-login-layout', ['bloom', 'split', 'split-left'].indexOf(l) !== -1 ? l : 'bloom');
                        root.setAttribute('data-surface', ['deep', 'obsidian', 'elevated'].indexOf(s) !== -1 ? s : 'obsidian');
                        root.setAttribute('data-panel-layout', ['sidebar', 'compact', 'topbar'].indexOf(p) !== -1 ? p : 'sidebar');
                        root.setAttribute('data-privacy', pr ? 'true' : 'false');
                        root.setAttribute('data-bg', bg ? 'true' : 'false');
                        root.style.setProperty('--tc-bloom-img', "url('/themes/thundercloud/images/bg-bloom-" + t + ".jpg')");
                        root.style.setProperty('--tc-wave-img', "url('/themes/thundercloud/images/bg-wave-" + t + ".jpg')");
                        root.style.setProperty('--tc-logo-img', "url('/themes/thundercloud/images/logo-" + t + ".png')");
                        if (op >= 5 && op <= 50) root.style.setProperty('--tc-bg-opacity', String(op / 100));
                        var icon = document.querySelector('link[rel="icon"]');
                        if (icon) icon.href = t === 'blue' ? '/themes/thundercloud/images/logo-blue.png' : '/themes/thundercloud/images/logo-red.png';
                    } catch (e) {}
                })();
            </script>
        @show

        @section('user-data')
            @if(!is_null(Auth::user()))
                <script>
                    window.PterodactylUser = {!! json_encode(Auth::user()->toVueObject()) !!};
                </script>
            @endif
            @if(!empty($siteConfiguration))
                <script>
                    window.SiteConfiguration = {!! json_encode($siteConfiguration) !!};
                </script>
            @endif
        @show

        @yield('assets')

        @include('layouts.scripts')
    </head>
    <body class="bg-neutral-900 text-neutral-100">
        @section('content')
            @yield('above-container')
            @yield('container')
            @yield('below-container')
        @show
        @section('scripts')
            {!! $asset->js('main.js') !!}
        @show
    </body>
</html>
