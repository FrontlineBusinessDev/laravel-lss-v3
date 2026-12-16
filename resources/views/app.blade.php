<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Social-share tags, server-rendered only for pages that pass og view data
         (currently the public register page). Facebook's crawler runs no JS, so
         it never sees Inertia's client-side <Head> tags — these are what it
         scrapes. Guarded so every other page's <head> is unchanged.
         image:width/height/type let scrapers pre-size the 1200x630 card (a
         missing size is a common reason Messenger drops the image); secure_url
         is the HTTPS URL Facebook requires. fb:app_id is emitted only when
         configured (see config/services.php facebook.app_id). --}}
    @isset($ogImage)
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $ogSiteName }}">
        <meta property="og:title" content="{{ $ogTitle }}">
        <meta property="og:description" content="{{ $ogDescription }}">
        <meta property="og:url" content="{{ $ogUrl }}">
        <meta property="og:image" content="{{ $ogImage }}">
        <meta property="og:image:secure_url" content="{{ $ogImage }}">
        <meta property="og:image:type" content="image/png">
        <meta property="og:image:width" content="{{ $ogImageWidth }}">
        <meta property="og:image:height" content="{{ $ogImageHeight }}">
        <meta property="og:image:alt" content="{{ $ogImageAlt }}">
        @if (! empty($fbAppId))
            <meta property="fb:app_id" content="{{ $fbAppId }}">
        @endif
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $ogTitle }}">
        <meta name="twitter:description" content="{{ $ogDescription }}">
        <meta name="twitter:image" content="{{ $ogImage }}">
    @endisset

    <link rel="icon" href="/favicon.ico" sizes="any">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=JetBrains+Mono:wght@400..700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Merriweather:ital,wght@0,300..900;1,300..900&family=Great+Vibes&family=Cinzel:wght@600;700&family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Montserrat:wght@500;700&display=swap" rel="stylesheet">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    <x-inertia::head>
        <title>{{ config('app.name', 'LSS Admin') }}</title>
    </x-inertia::head>
</head>

<body class="font-sans antialiased">
    <x-inertia::app />
</body>

</html>
