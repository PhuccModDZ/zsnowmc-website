CẤU TRÚC PROJECT SERVERKEY (GOOGLE WHITE BLUR GLASS)
======================================================

serverkey_google_glass/
├── assets/
│   ├── style.css      (Giao diện trắng tối giản kiểu Google + Blur Glass)
│   ├── snow.js        (Hiệu ứng tuyết rơi dịu mắt trên nền sáng)
│   └── app.js         (Lưu cấu hình, thông báo toast, sao chép Key)
├── index.html         (Trang Lấy Key chính — ẩn Admin, nhập mã mở bên dưới)
├── callback.html      (Trang Callback nhận Key / chuyển tiếp tới backend)
├── check.html         (Trang Kiểm tra thời hạn Key & HWID)
├── admin.html         (Trang Quản trị API Link4M/LayMa/YeuMoney + xuất config.php)
└── backend/
    ├── config.php     (Điền API Key thật của Link4M, LayMa, YeuMoney)
    ├── start.php      (Tạo mã phiên, gọi API và chuyển hướng thật)
    ├── callback.php   (Xác thực ?verify=, chống F5, cấp Key thật & lưu keys.json)
    ├── verify_key.php (API JSON kiểm tra Key + HWID cho ứng dụng)
    └── .htaccess      (Bảo mật config.php và file JSON)

CÁCH CHẠY THẬT:
1. Mở `backend/config.php` điền API Key thật của Link4M / LayMa / YeuMoney.
2. Upload toàn bộ thư mục `serverkey_google_glass` lên hosting hỗ trợ PHP.
3. Mở `index.html` trên tên miền của bạn để sử dụng.
   - Mã mở khóa Admin mặc định: ADMIN2026 (có thể đổi trong admin.html).
