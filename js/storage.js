/**
 * ============================================================================
 * QUẢN LÝ DỮ LIỆU & ĐỒNG BỘ — js/storage.js
 * ============================================================================
 * Cách dữ liệu hoạt động (chạy tốt 100% trên Vercel + GitHub):
 *  1. Mặc định khi khách truy cập web, trang đọc file gốc ./data/apps.json
 *  2. Khi Admin đăng nhập và thêm/sửa/xóa ứng dụng trong admin.html, thay đổi
 *     được lưu ngay vào localStorage để bạn xem trước tức thì.
 *  3. Để MỌI NGƯỜI TRUY CẬP đều thấy app mới:
 *     - Cách A (Đơn giản nhất): Bấm "Xuất apps.json" -> đè vào data/apps.json trên GitHub.
 *     - Cách B (Tự động): Nhập GitHub Token + Repo trong Cài đặt Admin -> bấm
 *       "Đồng bộ GitHub" để web tự cập nhật data/apps.json (Vercel tự build lại sau ~10s).
 * ============================================================================
 */

window.AppStorage = (() => {
  const KEYS = window.SITE_CONFIG.storageKeys;

  // Đọc dữ liệu cài đặt cục bộ (tài khoản admin đã đổi, cấu hình GitHub)
  function getSettings() {
    const defaults = {
      adminUsername: window.SITE_CONFIG.defaultAdmin.username,
      adminPassword: window.SITE_CONFIG.defaultAdmin.password,
      githubRepo: "",      // Ví dụ: "ten-github/kho-app-android"
      githubBranch: "main",
      githubPath: "data/apps.json",
      githubToken: ""
    };
    try {
      const saved = JSON.parse(localStorage.getItem(KEYS.settings) || "{}");
      return { ...defaults, ...saved };
    } catch {
      return defaults;
    }
  }

  function saveSettings(nextSettings) {
    const merged = { ...getSettings(), ...nextSettings };
    localStorage.setItem(KEYS.settings, JSON.stringify(merged));
    return merged;
  }

  // Đọc bộ đếm lượt tải cộng thêm trên trình duyệt hiện tại
  function getExtraDownloads() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.downloadCounts) || "{}");
    } catch {
      return {};
    }
  }

  function incrementDownload(appId) {
    const counts = getExtraDownloads();
    counts[appId] = (counts[appId] || 0) + 1;
    localStorage.setItem(KEYS.downloadCounts, JSON.stringify(counts));
  }

  function getDisplayDownloads(app) {
    const counts = getExtraDownloads();
    return (Number(app.downloads) || 0) + (counts[app.id] || 0);
  }

  // Tải danh sách ứng dụng: ưu tiên bản nháp Admin trong localStorage nếu có,
  // ngược lại đọc trực tiếp từ ./data/apps.json
  async function loadApps() {
    try {
      const localRaw = localStorage.getItem(KEYS.appsData);
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn("Không đọc được localStorage, chuyển sang đọc data/apps.json", err);
    }

    const res = await fetch("./data/apps.json?v=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("Không tải được data/apps.json");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  }

  // Lưu danh sách ứng dụng vào localStorage
  function saveAppsLocal(apps) {
    localStorage.setItem(KEYS.appsData, JSON.stringify(apps));
  }

  // Xóa bản chỉnh sửa cục bộ, quay lại dữ liệu gốc từ data/apps.json
  function resetToServerJson() {
    localStorage.removeItem(KEYS.appsData);
  }

  // Kiểm tra xem hiện tại trình duyệt có đang dùng bản chỉnh sửa cục bộ hay không
  function hasLocalDraft() {
    return localStorage.getItem(KEYS.appsData) !== null;
  }

  // Xuất file apps.json về máy tính để up lên GitHub
  function exportAppsJson(apps) {
    const blob = new Blob([JSON.stringify(apps, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "apps.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Đẩy trực tiếp data/apps.json lên GitHub Repository bằng GitHub REST API
  async function syncAppsToGitHub(apps) {
    const cfg = getSettings();
    const repo = (cfg.githubRepo || "").trim();
    const token = (cfg.githubToken || "").trim();
    const path = (cfg.githubPath || "data/apps.json").trim();
    const branch = (cfg.githubBranch || "main").trim();

    if (!repo || !token) {
      throw new Error("Vui lòng nhập GitHub Repo và Personal Access Token trong tab Cài đặt.");
    }

    const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };

    // Lấy SHA hiện tại của file (bắt buộc khi cập nhật file cũ trên GitHub)
    let sha = undefined;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    } else if (getRes.status !== 404) {
      const errData = await getRes.json().catch(() => ({}));
      throw new Error(errData.message || `Lỗi đọc GitHub (${getRes.status})`);
    }

    // Mã hóa nội dung JSON UTF-8 sang Base64
    const jsonText = JSON.stringify(apps, null, 2);
    const bytes = new TextEncoder().encode(jsonText);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    const contentBase64 = btoa(binary);

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Cập nhật kho ứng dụng (${apps.length} mục) từ Admin Panel`,
        content: contentBase64,
        branch,
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || `Lỗi ghi GitHub (${putRes.status})`);
    }

    return putRes.json();
  }

  // Tạo slug ID gọn đẹp từ tên ứng dụng
  function slugify(text) {
    return (text || "app")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "app-" + Date.now();
  }

  // Định dạng dung lượng byte -> KB / MB / GB
  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    const units = ["B", "KB", "MB", "GB"];
    let idx = 0;
    let size = bytes;
    while (size >= 1024 && idx < units.length - 1) {
      size /= 1024;
      idx++;
    }
    return `${size.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
  }

  // Phiên đăng nhập Admin (chỉ lưu trong phiên sessionStorage)
  function isAdminLoggedIn() {
    return sessionStorage.getItem(KEYS.session) === "authenticated";
  }

  function loginAdmin(username, password) {
    const cfg = getSettings();
    const ok =
      username.trim() === cfg.adminUsername &&
      password === cfg.adminPassword;
    if (ok) {
      sessionStorage.setItem(KEYS.session, "authenticated");
    }
    return ok;
  }

  function logoutAdmin() {
    sessionStorage.removeItem(KEYS.session);
  }

  return {
    getSettings,
    saveSettings,
    loadApps,
    saveAppsLocal,
    resetToServerJson,
    hasLocalDraft,
    exportAppsJson,
    syncAppsToGitHub,
    incrementDownload,
    getDisplayDownloads,
    slugify,
    formatBytes,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin
  };
})();
