<?php
header('Content-Type: application/json; charset=utf-8');
$config = require __DIR__ . '/config.php';
$key    = strtoupper(trim($_GET['key'] ?? ''));
$hwid   = trim($_GET['hwid'] ?? '');

if ($key === '') {
    echo json_encode(['valid' => false, 'reason' => 'Thiếu tham số key']);
    exit;
}

$keys = file_exists($config['keys_file'])
    ? (json_decode(file_get_contents($config['keys_file']), true) ?: [])
    : [];

if (!isset($keys[$key])) {
    echo json_encode(['valid' => false, 'reason' => 'Key không tồn tại']);
    exit;
}

$record = $keys[$key];
$now    = time();
if (($record['expires_at'] ?? 0) < $now) {
    echo json_encode(['valid' => false, 'reason' => 'Key đã hết hạn']);
    exit;
}

if ($hwid !== '' && !empty($record['hwid']) && $record['hwid'] !== 'Default' && $record['hwid'] !== $hwid) {
    echo json_encode(['valid' => false, 'reason' => 'Key đã gắn với thiết bị (HWID) khác']);
    exit;
}

echo json_encode([
    'valid'      => true,
    'key'        => $record['key'],
    'hwid'       => $record['hwid'],
    'provider'   => $record['provider'],
    'expires_at' => $record['expires_at'],
    'expires_in' => $record['expires_at'] - $now,
]);
