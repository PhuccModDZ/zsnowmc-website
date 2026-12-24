<?php
$config     = require __DIR__ . '/config.php';
$providerId = $_GET['provider'] ?? 'l4m';
$hwid       = trim($_GET['hwid'] ?? 'Default');

if (!isset($config['providers'][$providerId])) {
    http_response_code(400);
    exit('Cổng vượt link không hợp lệ.');
}

$prov = $config['providers'][$providerId];
if (empty($prov['api_key']) || str_starts_with($prov['api_key'], 'DAN_API_KEY')) {
    http_response_code(500);
    exit('Chưa cấu hình API Key cho ' . htmlspecialchars($prov['name']) . ' trong backend/config.php.');
}

$token   = 'GK_' . strtoupper(bin2hex(random_bytes(8)));
$baseUrl = rtrim($config['base_url'], '/');
if ($baseUrl === '') {
    $scheme  = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host    = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $dir     = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\');
    $baseUrl = $scheme . '://' . $host . ($dir ? $dir : '');
}
$callbackUrl = $baseUrl . '/callback.php?verify=' . urlencode($token);

$sessions = file_exists($config['sessions_file'])
    ? (json_decode(file_get_contents($config['sessions_file']), true) ?: [])
    : [];

$now = time();
foreach ($sessions as $k => $v) {
    if (($v['expires_at'] ?? 0) < $now) unset($sessions[$k]);
}

$sessions[$token] = [
    'provider_id'   => $providerId,
    'provider_name' => $prov['name'],
    'hwid'          => mb_substr($hwid, 0, 64),
    'created_at'    => $now,
    'expires_at'    => $now + (int)$config['session_ttl'],
    'used'          => false,
];
file_put_contents($config['sessions_file'], json_encode($sessions, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);

$apiUrl = str_replace(
    ['{API_KEY}', '{URL}'],
    [urlencode($prov['api_key']), urlencode($callbackUrl)],
    $prov['endpoint']
);

$ch = curl_init($apiUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_SSL_VERIFYPEER => true,
]);
$response = curl_exec($ch);
curl_close($ch);

$data      = json_decode($response ?: '', true);
$field     = $prov['json_field'] ?? 'shortenedUrl';
$shortLink = $data[$field] ?? $data['shortenedUrl'] ?? $data['url'] ?? $data['shortLink'] ?? '';

if (!$shortLink || !filter_var($shortLink, FILTER_VALIDATE_URL)) {
    http_response_code(502);
    exit('API ' . htmlspecialchars($prov['name']) . ' không trả về link hợp lệ. Kiểm tra lại API Key!');
}

header('Location: ' . $shortLink);
exit;
