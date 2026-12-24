# DroidGlass — Website Chia Sẻ Ứng Dụng & File Android

Bộ mã nguồn website chia sẻ file APK và ứng dụng Android với phong cách **Blur Glass (kính mờ)**, nền cực quang chuyển động, hiệu ứng hạt ánh sáng và **thanh Dock lơ lửng**. Tất cả các trang đều tách file HTML riêng biệt để chạy ổn định trên **GitHub + Vercel** mà không gặp lỗi định tuyến.

---

## 1. Cấu trúc thư mục

```text
droidglass/
├── index.html          # Trang chủ (Hero, tìm kiếm nhanh, app nổi bật, mới cập nhật)
├── apps.html           # Trang Kho App (tìm kiếm realtime, lọc danh mục, sắp xếp)
├── detail.html         # Trang Chi tiết ứng dụng (?id=...)
├── guide.html          # Trang Hướng dẫn cài APK & deploy Vercel
├── admin.html          # Trang Quản trị riêng cho Admin (đăng nhập, thêm/sửa/xóa, đồng bộ)
├── vercel.json         # Cấu hình giữ nguyên đường dẫn .html & tắt cache data/apps.json
├── assets/
│   └── favicon.svg     # Icon tab trình duyệt
├── css/
│   ├── style.css       # Giao diện chính, màu sắc, blur glass, floating dock
│   └── admin.css       # Giao diện riêng cho trang quản trị admin.html
├── js/
│   ├── config.js       # CẤU HÌNH TRUNG TÂM (tên web, tài khoản admin mặc định, danh mục)
│   ├── storage.js      # Đọc/ghi dữ liệu apps.json, localStorage & GitHub API
│   ├── ui.js           # Tự tạo nền cực quang, header, thanh dock lơ lửng, toast
│   ├── app-pages.js    # Logic hiển thị index.html, apps.html, detail.html
│   └── admin.js        # Logic đăng nhập & quản lý ứng dụng trong admin.html
└── data/
    └── apps.json       # Danh sách ứng dụng & file Android hiển thị cho mọi người
```

---

## 2. Chỉnh sửa nhanh trước khi đưa lên mạng

1. **Đổi tên web, liên hệ, danh mục & tài khoản Admin mặc định:**
   Mở file `js/config.js` và sửa các mục đã chú thích sẵn tiếng Việt:
   - `siteName`, `siteTagline`, `siteSubtitle`
   - `contactLabel`, `contactUrl`
   - `defaultAdmin: { username: "admin", password: "ADMIN2026" }` *(Hãy đổi mật khẩu trước khi up!)*
   - `categories: [...]`

2. **Đổi màu sắc hoặc độ mờ kính (Blur Glass):**
   Mở file `css/style.css`, chỉnh các biến ở đầu file trong `:root`:
   - `--bg-base`, `--accent`, `--accent-2`, `--accent-3`
   - `--glass-blur: 22px;` (tăng để mờ hơn)
   - `--glass-bg: rgba(255, 255, 255, 0.065);`

---

## 3. Hướng dẫn đưa web lên GitHub + Vercel (miễn phí 100%)

### Bước 1: Đưa mã nguồn lên GitHub
1. Đăng nhập [GitHub](https://github.com) → bấm **New** để tạo repository mới.
2. Đặt tên (ví dụ: `kho-app-android`), chọn **Public** rồi bấm **Create repository**.
3. Bấm **uploading an existing file**.
4. Kéo **tất cả các file và thư mục bên trong `droidglass/`** vào (đảm bảo `index.html` và `vercel.json` nằm ngay ở thư mục gốc của repo, KHÔNG bị lồng thêm một lớp thư mục `droidglass/`).
5. Bấm **Commit changes**.

### Bước 2: Deploy lên Vercel (`vercel.app`)
1. Đăng nhập [Vercel](https://vercel.com) bằng tài khoản GitHub.
2. Bấm **Add New... → Project** → chọn repository `kho-app-android` vừa tạo → **Import**.
3. Ở phần **Framework Preset**, giữ nguyên **Other** (không cần Build Command hay Output Directory).
4. Bấm **Deploy**. Chờ khoảng 10 giây là bạn sẽ nhận được đường dẫn dạng `https://kho-app-android.vercel.app`.

---

## 4. Cách Admin đăng tải file / ứng dụng mới

1. Mở trang `https://ten-web-cua-ban.vercel.app/admin.html` (hoặc bấm mục **Admin** trên thanh Dock lơ lửng).
2. Đăng nhập bằng tài khoản bạn đã cài trong `js/config.js` (mặc định: `admin` / `ADMIN2026`).
3. Vào tab **Thêm / Đăng tải**:
   - Có thể bấm **Chọn file...** để chọn file APK/ZIP trên máy — web tự điền tên file và dung lượng.
   - Do Vercel là hosting tĩnh miễn phí, bạn nên tải file APK thật lên **Google Drive**, **GitHub Releases**, **MediaFire** hoặc **Pixeldrain**, sau đó dán đường link tải trực tiếp vào ô **Link tải chính**.
   - Bấm **Lưu ứng dụng**.
4. Để **tất cả người truy cập** đều nhìn thấy app bạn vừa đăng, chọn 1 trong 2 cách:
   - **Cách A (Khuyên dùng - đơn giản):** Bấm nút **Xuất apps.json** → mở repo GitHub → vào `data/apps.json` → tải đè file vừa xuất lên (Commit). Sau ~10 giây Vercel tự cập nhật toàn cầu!
   - **Cách B (Tự động 1 chạm):** Tạo GitHub Fine-grained Personal Access Token (quyền `Contents: Read & Write` chỉ cho repo này), dán vào tab **Cài đặt & GitHub** trong Admin Panel. Từ lần sau chỉ cần bấm **Đồng bộ GitHub**!

---

## 5. Lưu ý bảo mật
- Không bao giờ lưu mật khẩu cá nhân quan trọng hoặc GitHub Token vào file `js/config.js` hay đưa lên repo Public.
- Token GitHub nhập trong trang Admin chỉ lưu cục bộ trong `localStorage` của trình duyệt bạn đang dùng.
- Nếu muốn có đăng nhập backend thật (CSDL Cloud + bảo mật phía máy chủ), ở phiên bản nâng cấp bạn có thể kết nối thêm **Supabase** hoặc **Firebase Auth + Firestore**.
