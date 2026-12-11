<?php
// Villa Lux - Airbnb & Booking.com iCal Proxy
// Tarayıcıdan doğrudan bu sitelere istek atmak CORS tarafından engellenir.
// Bu dosya sunucu tarafında isteği yapar ve sonucu 5 dakika önbelleğe alır.
//
// GÜVENLİK: Takvim linkleri (gizli "t=" anahtarları içerir) artık tarayıcıya
// HİÇ gönderilmez. İstemci sadece villa kimliğini ve kaynağı söyler:
//   /ical-proxy.php?villa=villa-lux&source=airbnb
//   /ical-proxy.php?villa=villa-lux&source=booking
// Gerçek linkler public_html'in bir üst klasöründeki ical-config.php dosyasından okunur. Rastgele bir
// URL çekmek (?url=...) MÜMKÜN DEĞİLDİR — açık proxy / SSRF riski yoktur.

define('VILLALUX_ICAL_PROXY', true);

header('Content-Type: text/calendar; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$villa = isset($_GET['villa']) ? (string) $_GET['villa'] : 'villa-lux';
$source = isset($_GET['source']) ? (string) $_GET['source'] : 'airbnb';

// Sadece basit kimliklere izin ver
if (!preg_match('/^[a-z0-9-]{1,64}$/', $villa) || !preg_match('/^(airbnb|booking)$/', $source)) {
    http_response_code(400);
    echo 'Invalid request';
    exit;
}

// Yapılandırma web kökünün (public_html) DIŞINDA, bir üst klasörde durur;
// böylece PHP çalışmasa bile tarayıcıdan erişilemez.
$configFile = dirname(__DIR__) . '/ical-config.php';
$config = is_file($configFile) ? require $configFile : [];
$url = (is_array($config) && isset($config[$villa][$source])) ? trim((string) $config[$villa][$source]) : '';

if ($url === '') {
    http_response_code(404);
    echo 'Calendar not configured';
    exit;
}

// Ek savunma: yapılandırma dosyasındaki link de sadece bilinen sağlayıcılara gidebilir
$parsedUrl = parse_url($url);
$allowedHostPattern = '/(^|\.)(airbnb\.[a-z.]+|booking\.com)$/i';
if (!$parsedUrl || ($parsedUrl['scheme'] ?? '') !== 'https' || empty($parsedUrl['host']) || !preg_match($allowedHostPattern, $parsedUrl['host'])) {
    http_response_code(500);
    echo 'Calendar misconfigured';
    exit;
}

$cacheFile = sys_get_temp_dir() . '/villalux_ical_' . md5($villa . '|' . $source . '|' . $url) . '.ics';
$cacheTtl = 300; // 5 dakika

if (file_exists($cacheFile) && (time() - filemtime($cacheFile) < $cacheTtl)) {
    header('X-Cache: HIT');
    readfile($cacheFile);
    exit;
}

$userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_MAXREDIRS, 3);
    curl_setopt($ch, CURLOPT_PROTOCOLS, CURLPROTO_HTTPS);
    if (defined('CURLOPT_REDIR_PROTOCOLS')) {
        curl_setopt($ch, CURLOPT_REDIR_PROTOCOLS, CURLPROTO_HTTPS);
    }
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);
    curl_setopt($ch, CURLOPT_USERAGENT, $userAgent);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
} else {
    // curl eklentisi kapalıysa file_get_contents ile dene
    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'header' => "User-Agent: $userAgent\r\n",
            'timeout' => 15,
            'ignore_errors' => true,
        ],
    ]);
    $response = @file_get_contents($url, false, $context);
    $httpCode = 200;
    if ($response !== false && isset($http_response_header)) {
        foreach ($http_response_header as $header) {
            if (preg_match('/^HTTP\/\S+\s+(\d+)/', $header, $m)) {
                $httpCode = (int) $m[1];
            }
        }
    }
    if ($response === false) {
        $httpCode = 502;
    }
}

if ($response === false || $httpCode >= 400 || strpos((string) $response, 'BEGIN:VCALENDAR') === false) {
    // Sağlayıcıya ulaşılamadıysa, elimizde eski (bayat) bir önbellek varsa onu döndür — hiç veri vermemekten iyidir
    if (file_exists($cacheFile)) {
        header('X-Cache: STALE');
        readfile($cacheFile);
        exit;
    }
    // Not: Hata mesajında link veya ayrıntı DÖNDÜRÜLMEZ (gizli anahtar sızmasın diye)
    http_response_code(502);
    echo 'Failed to fetch calendar';
    exit;
}

file_put_contents($cacheFile, $response);
header('X-Cache: MISS');
echo $response;
