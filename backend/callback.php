<?php
$config = require __DIR__ . '/config.php';
$token  = trim($_GET['verify'] ?? '');

$status = 'error';
$title  = 'Xác thực không hợp lệ';
$msg    = 'Thiếu mã xác thực (?verify=...). Vui lòng bắt đầu từ trang Lấy Key.';
$issuedKey = '';
$providerStr = '';
$expiryStr = '';

if ($token !== '') {
    $sessions = file_exists($config['sessions_file'])
        ? (json_decode(file_get_contents($config['sessions_file']), true) ?: [])
        : [];
    $now = time();

    if (!isset($sessions[$token])) {
        $title = 'Phiên không tồn tại';
        $msg   = 'Mã xác thực không hợp lệ hoặc đã hết hạn.';
    } elseif (!empty($sessions[$token]['used'])) {
        $title = 'Link đã được sử dụng';
        $msg   = 'Mỗi lần vượt link chỉ được cấp 1 Key duy nhất.';
    } elseif (($sessions[$token]['expires_at'] ?? 0) < $now) {
        $title = 'Phiên đã hết hạn';
        $msg   = 'Bạn đã vượt quá thời gian chờ. Hãy tạo link mới.';
    } else {
        $sessions[$token]['used'] = true;
        file_put_contents($config['sessions_file'], json_encode($sessions, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);

        $prefix = strtoupper(preg_replace('/[^A-Z0-9]/i', '', $config['key_prefix'] ?: 'KEY'));
        $seg = fn() => strtoupper(substr(bin2hex(random_bytes(3)), 0, 4));
        $issuedKey = $prefix . '-' . $seg() . '-' . $seg() . '-' . $seg();

        $expiresAt   = $now + ((int)$config['expiry_hours'] * 3600);
        $providerStr = $sessions[$token]['provider_name'] ?? 'Link vượt';
        $expiryStr   = date('d/m/Y H:i', $expiresAt);

        $keys = file_exists($config['keys_file'])
            ? (json_decode(file_get_contents($config['keys_file']), true) ?: [])
            : [];
        $keys[$issuedKey] = [
            'key'        => $issuedKey,
            'hwid'       => $sessions[$token]['hwid'] ?? 'Default',
            'provider'   => $providerStr,
            'created_at' => $now,
            'expires_at' => $expiresAt,
        ];
        file_put_contents($config['keys_file'], json_encode($keys, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);

        $status = 'ok';
        $title  = 'Key của bạn đã sẵn sàng!';
        $msg    = 'Sao chép mã Key bên dưới và dán vào ứng dụng để kích hoạt.';
    }
}
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars($config['app_name']) ?> — Callback</title>
  <link rel="stylesheet" href="../assets/style.css">
</head>
<body>
  <div class="bg-orbs">
    <div class="orb orb-blue"></div>
    <div class="orb orb-violet"></div>
    <div class="orb orb-mint"></div>
  </div>
  <canvas id="snow-canvas"></canvas>
  <div class="page-wrap">
    <main class="container" style="max-width: 560px; display:flex; align-items:center;">
      <section class="card glass" style="width:100%; text-align:center; padding: 34px 26px;">
        <div class="badge <?= $status === 'ok' ? 'badge-green' : 'badge-red' ?>" style="margin-bottom: 12px;">
          <?= $status === 'ok' ? 'Xác thực thành công' : 'Không thể cấp Key' ?>
        </div>
        <h1 style="margin:0 0 8px; font-size:24px;"><?= htmlspecialchars($title) ?></h1>
        <p style="margin:0 0 18px; color:var(--text-muted); font-size:14px;"><?= htmlspecialchars($msg) ?></p>
        <?php if ($status === 'ok'): ?>
          <div class="key-box">
            <div class="key-value" id="kval"><?= htmlspecialchars($issuedKey) ?></div>
            <div class="meta-text">Cổng: <strong><?= htmlspecialchars($providerStr) ?></strong> • Hết hạn: <strong><?= htmlspecialchars($expiryStr) ?></strong></div>
          </div>
          <div class="row" style="justify-content:center;">
            <button type="button" class="btn btn-primary" onclick="ServerKeyApp.copy(document.getElementById('kval').textContent.trim())">Sao chép Key</button>
            <a href="../index.html" class="btn btn-secondary">Trang Lấy Key</a>
          </div>
        <?php else: ?>
          <a href="../index.html" class="btn btn-primary">Thử lại từ trang chủ</a>
        <?php endif; ?>
      </section>
    </main>
  </div>
  <script src="../assets/snow.js"></script>
  <script src="../assets/app.js"></script>
</body>
</html>
