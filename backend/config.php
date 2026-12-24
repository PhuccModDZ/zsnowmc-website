<?php
return [
    'app_name'     => 'FrostKey Server',
    'key_prefix'   => 'FROST',
    'expiry_hours' => 24,
    'session_ttl'  => 1800,
    'base_url'     => '', // Để trống để tự nhận diện domain hiện tại
    'providers' => [
        'l4m' => [
            'name'       => 'Link4M (L4M)',
            'api_key'    => 'DAN_API_KEY_LINK4M_VAO_DAY',
            'endpoint'   => 'https://link4m.co/api-shorten/v2?api={API_KEY}&url={URL}',
            'json_field' => 'shortenedUrl',
        ],
        'layma' => [
            'name'       => 'LayMa',
            'api_key'    => 'DAN_API_KEY_LAYMA_VAO_DAY',
            'endpoint'   => 'https://api.layma.net/api/admin/shortlink/quicklink?tokenUser={API_KEY}&format=json&url={URL}',
            'json_field' => 'html',
        ],
        'yeumoney' => [
            'name'       => 'YeuMoney',
            'api_key'    => 'DAN_API_KEY_YEUMONEY_VAO_DAY',
            'endpoint'   => 'https://yeumoney.com/QL_api.php?token={API_KEY}&format=json&url={URL}',
            'json_field' => 'shortenedUrl',
        ],
    ],
    'sessions_file' => __DIR__ . '/sessions.json',
    'keys_file'     => __DIR__ . '/keys.json',
];
