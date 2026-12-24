/**
 * ============================================================================
 * FILE CẤU HÌNH TRUNG TÂM — js/config.js
 * ============================================================================
 * Bạn chỉ cần chỉnh sửa file này để đổi:
 *  - Tên website, khẩu hiệu, mô tả, thông tin liên hệ
 *  - Tài khoản Admin mặc định (tên đăng nhập & mật khẩu)
 *  - Danh sách danh mục ứng dụng hiển thị ở bộ lọc & form Admin
 *
 * LƯU Ý BẢO MẬT QUAN TRỌNG:
 * Vì đây là web tĩnh chạy trên GitHub + Vercel, tài khoản admin mặc định
 * được dùng để mở khóa giao diện quản trị trên trình duyệt. Nếu bạn muốn
 * đổi mật khẩu ngay trên trang Admin (lưu vào trình duyệt) hoặc đồng bộ
 * trực tiếp lên GitHub qua Personal Access Token, hãy vào mục Cài đặt
 * trong trang admin.html.
 * ============================================================================
 */

window.SITE_CONFIG = {
  // 1. THÔNG TIN THƯƠNG HIỆU WEBSITE
  siteName: "DroidGlass",
  siteTagline: "Kho Ứng Dụng & File Android Chọn Lọc",
  siteSubtitle: "Tổng hợp các file APK, công cụ tiện ích và preset hữu ích cho Android — được kiểm duyệt và đăng tải trực tiếp bởi Admin.",
  ownerName: "Admin DroidGlass",
  contactLabel: "Telegram / Zalo hỗ trợ",
  contactUrl: "https://t.me/",
  copyrightYear: "2026",

  // 2. TÀI KHOẢN ADMIN MẶC ĐỊNH
  // Bạn nên đổi ngay sau khi đưa web lên Vercel!
  defaultAdmin: {
    username: "krissz",
    password: "04122012"
  },

  // 3. DANH SÁCH DANH MỤC (Thêm/xóa/sửa tùy ý tại đây)
  categories: [
    "Tiện ích",
    "Công cụ",
    "Cá nhân hóa",
    "Đa phương tiện",
    "Nhiếp ảnh",
    "Trò chơi",
    "Tài liệu / File"
  ],

  // 4. MÀU SẮC GRADIENT GỢI Ý CHO BIỂU TƯỢNG APP (khi không dùng link ảnh)
  iconGradients: [
    { label: "Xanh đại dương", value: "linear-gradient(135deg, #0ea5e9, #6366f1)" },
    { label: "Ngọc lục bảo", value: "linear-gradient(135deg, #10b981, #0ea5e9)" },
    { label: "Tím hồng neon", value: "linear-gradient(135deg, #ec4899, #8b5cf6)" },
    { label: "Hoàng hôn cam", value: "linear-gradient(135deg, #f59e0b, #ef4444)" },
    { label: "Xanh ngọc cyan", value: "linear-gradient(135deg, #14b8a6, #06b6d4)" },
    { label: "Tím thiên hà", value: "linear-gradient(135deg, #6366f1, #a855f7)" }
  ],

  // 5. KHÓA LƯU TRỮ TRONG TRÌNH DUYỆT (Không cần sửa nếu không rành)
  storageKeys: {
    appsData: "droidglass_apps_v1",
    settings: "droidglass_settings_v1",
    session: "droidglass_admin_session_v1",
    fxSnow: "droidglass_fx_particles_v1",
    downloadCounts: "droidglass_dl_counts_v1"
  }
};
