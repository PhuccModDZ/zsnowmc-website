/**
 * ============================================================================
 * LOGIC TRANG QUẢN TRỊ ADMIN — js/admin.js
 * ============================================================================
 * Chức năng chính:
 *  - Đăng nhập tài khoản Admin (mặc định: admin / ADMIN2026 trong js/config.js)
 *  - Thêm / Sửa / Xóa ứng dụng & file Android
 *  - Chọn file local để tự động lấy tên file & dung lượng
 *  - Xuất file data/apps.json hoặc đồng bộ trực tiếp lên GitHub qua API
 *  - Nhập file JSON sao lưu & đổi tài khoản Admin trên trình duyệt
 * ============================================================================
 */

(async function () {
  window.UI.initShell("admin");
  const { escapeHtml, renderAppIconHtml, toast } = window.UI;
  const Store = window.AppStorage;

  const loginSection = document.getElementById("login-section");
  const dashboardSection = document.getElementById("dashboard-section");
  const loginForm = document.getElementById("login-form");
  const loginUser = document.getElementById("login-username");
  const loginPass = document.getElementById("login-password");

  let apps = [];
  let editingId = null;

  // Cập nhật giao diện theo trạng thái đăng nhập
  function updateAuthUI() {
    const loggedIn = Store.isAdminLoggedIn();
    loginSection.classList.toggle("is-hidden", loggedIn);
    dashboardSection.classList.toggle("is-hidden", !loggedIn);
    if (loggedIn) {
      initDashboard();
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (Store.loginAdmin(loginUser.value, loginPass.value)) {
      toast("Đăng nhập Admin thành công!", "success");
      loginPass.value = "";
      updateAuthUI();
    } else {
      toast("Sai tài khoản hoặc mật khẩu Admin!", "error");
    }
  });

  document.getElementById("btn-logout").addEventListener("click", () => {
    Store.logoutAdmin();
    toast("Đã đăng xuất khỏi Admin Panel.", "info");
    updateAuthUI();
  });

  // Chuyển tab trong Admin Panel
  function switchTab(tabId) {
    document.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabId);
    });
    document.querySelectorAll(".admin-tab-pane").forEach((pane) => {
      pane.classList.toggle("is-hidden", pane.id !== `pane-${tabId}`);
    });
  }

  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Khởi tạo dữ liệu trong Dashboard
  let initialized = false;
  async function initDashboard() {
    if (!initialized) {
      // Đổ danh mục & gradient vào select
      const catSelect = document.getElementById("f-category");
      catSelect.innerHTML = window.SITE_CONFIG.categories
        .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
        .join("");

      const gradSelect = document.getElementById("f-icon-bg");
      gradSelect.innerHTML = window.SITE_CONFIG.iconGradients
        .map((g) => `<option value="${escapeHtml(g.value)}">${escapeHtml(g.label)}</option>`)
        .join("");

      // Điền cài đặt hiện tại vào tab Cài đặt
      const cfg = Store.getSettings();
      document.getElementById("set-username").value = cfg.adminUsername;
      document.getElementById("set-password").value = cfg.adminPassword;
      document.getElementById("set-gh-repo").value = cfg.githubRepo;
      document.getElementById("set-gh-branch").value = cfg.githubBranch;
      document.getElementById("set-gh-path").value = cfg.githubPath;
      document.getElementById("set-gh-token").value = cfg.githubToken;

      initialized = true;
    }

    try {
      apps = await Store.loadApps();
    } catch (err) {
      apps = [];
      toast("Không tải được apps.json, đang khởi tạo danh sách trống.", "error");
    }

    renderStats();
    renderTable();
  }

  function renderStats() {
    document.getElementById("adm-stat-total").textContent = apps.length;
    document.getElementById("adm-stat-featured").textContent = apps.filter((a) => a.featured).length;
    document.getElementById("adm-stat-cats").textContent = new Set(apps.map((a) => a.category)).size;
    document.getElementById("adm-stat-draft").textContent = Store.hasLocalDraft() ? "Chưa đồng bộ" : "Đã khớp";
    const banner = document.getElementById("draft-banner");
    if (banner) banner.classList.toggle("is-hidden", !Store.hasLocalDraft());
  }

  function renderTable() {
    const tbody = document.getElementById("admin-apps-tbody");
    if (!apps.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:30px">Chưa có ứng dụng nào. Hãy bấm tab <strong>Thêm / Đăng tải</strong> để tạo mới.</td></tr>`;
      return;
    }
    tbody.innerHTML = apps
      .map(
        (app) => `
      <tr>
        <td>
          <div class="table-app-cell">
            ${renderAppIconHtml(app, "table-app-icon")}
            <div>
              <strong>${escapeHtml(app.name)}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted)">${escapeHtml(app.developer || "Admin")}</div>
            </div>
          </div>
        </td>
        <td><span class="badge">${escapeHtml(app.category)}</span></td>
        <td style="font-family:var(--font-mono)">v${escapeHtml(app.version || "1.0")}</td>
        <td>${escapeHtml(app.size || "—")}</td>
        <td>${app.featured ? '<span class="badge emerald">Nổi bật</span>' : '<span style="color:var(--text-muted)">Thường</span>'}</td>
        <td>
          <div class="table-actions">
            <button type="button" class="btn btn-glass btn-sm" data-edit="${escapeHtml(app.id)}">Sửa</button>
            <button type="button" class="btn btn-danger btn-sm" data-del="${escapeHtml(app.id)}">Xóa</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  // Bấm Sửa / Xóa trong bảng
  document.getElementById("admin-apps-tbody").addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-del]");

    if (editBtn) {
      const id = editBtn.getAttribute("data-edit");
      const app = apps.find((a) => a.id === id);
      if (!app) return;
      editingId = id;
      document.getElementById("form-heading").textContent = `Chỉnh sửa: ${app.name}`;
      document.getElementById("f-name").value = app.name || "";
      document.getElementById("f-version").value = app.version || "";
      document.getElementById("f-size").value = app.size || "";
      document.getElementById("f-category").value = app.category || window.SITE_CONFIG.categories[0];
      document.getElementById("f-android").value = app.androidMin || "Android 8.0+";
      document.getElementById("f-developer").value = app.developer || "";
      document.getElementById("f-badge").value = app.badge || "";
      document.getElementById("f-emoji").value = app.emoji || "📱";
      document.getElementById("f-icon-bg").value = app.iconBg || window.SITE_CONFIG.iconGradients[0].value;
      document.getElementById("f-icon-url").value = app.iconUrl || "";
      document.getElementById("f-download-url").value = app.downloadUrl || "";
      document.getElementById("f-mirror-url").value = app.mirrorUrl || "";
      document.getElementById("f-short-desc").value = app.shortDesc || "";
      document.getElementById("f-desc").value = app.description || "";
      document.getElementById("f-changelog").value = app.changelog || "";
      document.getElementById("f-tags").value = (app.tags || []).join(", ");
      document.getElementById("f-featured").checked = Boolean(app.featured);
      switchTab("editor");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (delBtn) {
      const id = delBtn.getAttribute("data-del");
      const app = apps.find((a) => a.id === id);
      if (!app) return;
      if (!confirm(`Bạn có chắc muốn xóa "${app.name}" khỏi danh sách?`)) return;
      apps = apps.filter((a) => a.id !== id);
      Store.saveAppsLocal(apps);
      renderStats();
      renderTable();
      toast(`Đã xóa "${app.name}" (nhớ xuất JSON hoặc đồng bộ GitHub).`, "info");
    }
  });

  // Reset form thêm mới
  function resetForm() {
    editingId = null;
    document.getElementById("app-editor-form").reset();
    document.getElementById("form-heading").textContent = "Thêm ứng dụng / file mới";
    document.getElementById("f-android").value = "Android 8.0+";
    document.getElementById("f-emoji").value = "📱";
    document.getElementById("local-file-info").textContent = "Chưa chọn file nào.";
  }

  document.getElementById("btn-new-app").addEventListener("click", () => {
    resetForm();
    switchTab("editor");
  });

  document.getElementById("btn-cancel-edit").addEventListener("click", () => {
    resetForm();
    switchTab("list");
  });

  // Chọn file từ máy để tự động điền tên & dung lượng
  document.getElementById("local-file-picker").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeText = Store.formatBytes(file.size);
    document.getElementById("local-file-info").textContent = `Đã chọn: ${file.name} (${sizeText})`;
    const nameInput = document.getElementById("f-name");
    const sizeInput = document.getElementById("f-size");
    if (!nameInput.value.trim()) {
      nameInput.value = file.name.replace(/\.(apk|xapk|zip|rar|7z|obb)$/i, "");
    }
    if (!sizeInput.value.trim() && sizeText) {
      sizeInput.value = sizeText;
    }
    toast("Đã tự điền dung lượng file! Hãy dán link tải (Drive / GitHub Releases / MediaFire) vào ô Link tải chính.", "info");
  });

  // Lưu form Thêm / Sửa
  document.getElementById("app-editor-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("f-name").value.trim();
    const downloadUrl = document.getElementById("f-download-url").value.trim();
    if (!name || !downloadUrl) {
      toast("Vui lòng nhập Tên ứng dụng và Link tải chính!", "error");
      return;
    }

    const existing = editingId ? apps.find((a) => a.id === editingId) : null;
    const today = new Date().toISOString().slice(0, 10);

    const record = {
      id: existing ? existing.id : `${Store.slugify(name)}-${Date.now().toString(36).slice(-4)}`,
      name,
      version: document.getElementById("f-version").value.trim() || "1.0",
      size: document.getElementById("f-size").value.trim() || "Đang cập nhật",
      category: document.getElementById("f-category").value,
      androidMin: document.getElementById("f-android").value.trim() || "Android 8.0+",
      developer: document.getElementById("f-developer").value.trim() || window.SITE_CONFIG.ownerName,
      badge: document.getElementById("f-badge").value.trim(),
      featured: document.getElementById("f-featured").checked,
      downloads: existing ? existing.downloads || 0 : 0,
      rating: existing ? existing.rating || "4.8" : "4.8",
      updatedAt: today,
      emoji: document.getElementById("f-emoji").value.trim() || "📱",
      iconBg: document.getElementById("f-icon-bg").value,
      iconUrl: document.getElementById("f-icon-url").value.trim(),
      shortDesc: document.getElementById("f-short-desc").value.trim(),
      description: document.getElementById("f-desc").value.trim(),
      changelog: document.getElementById("f-changelog").value.trim(),
      downloadUrl,
      mirrorUrl: document.getElementById("f-mirror-url").value.trim(),
      tags: document.getElementById("f-tags").value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    };

    if (existing) {
      apps = apps.map((a) => (a.id === existing.id ? record : a));
      toast(`Đã cập nhật "${name}"!`, "success");
    } else {
      apps.unshift(record);
      toast(`Đã thêm "${name}" vào kho ứng dụng!`, "success");
    }

    Store.saveAppsLocal(apps);
    renderStats();
    renderTable();
    resetForm();
    switchTab("list");
  });

  // Xuất file apps.json
  document.getElementById("btn-export-json").addEventListener("click", () => {
    Store.exportAppsJson(apps);
    toast("Đã tải file apps.json! Hãy thay thế data/apps.json trên GitHub để cập nhật cho mọi người.", "success");
  });

  // Nhập file JSON sao lưu
  document.getElementById("import-json-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("File JSON phải là mảng ứng dụng []");
      apps = parsed;
      Store.saveAppsLocal(apps);
      renderStats();
      renderTable();
      toast(`Đã nhập thành công ${apps.length} mục từ file JSON!`, "success");
    } catch (err) {
      toast("File JSON không hợp lệ: " + err.message, "error");
    }
    e.target.value = "";
  });

  // Đồng bộ trực tiếp lên GitHub API
  document.getElementById("btn-sync-github").addEventListener("click", async () => {
    const btn = document.getElementById("btn-sync-github");
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Đang đồng bộ...";
    try {
      await Store.syncAppsToGitHub(apps);
      Store.resetToServerJson();
      renderStats();
      toast("Đã đồng bộ data/apps.json lên GitHub! Vercel sẽ tự cập nhật sau vài giây.", "success");
    } catch (err) {
      toast("Lỗi đồng bộ GitHub: " + err.message, "error");
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  });

  // Hủy bản nháp cục bộ, tải lại từ data/apps.json gốc
  document.getElementById("btn-reset-local").addEventListener("click", async () => {
    if (!confirm("Hủy mọi thay đổi chưa xuất/đồng bộ trên trình duyệt này và tải lại data/apps.json gốc?")) return;
    Store.resetToServerJson();
    apps = await Store.loadApps();
    renderStats();
    renderTable();
    toast("Đã khôi phục dữ liệu từ data/apps.json gốc.", "info");
  });

  // Lưu Cài đặt Admin & GitHub
  document.getElementById("settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("set-username").value.trim();
    const p = document.getElementById("set-password").value;
    if (!u || !p) {
      toast("Tên đăng nhập và mật khẩu không được để trống!", "error");
      return;
    }
    Store.saveSettings({
      adminUsername: u,
      adminPassword: p,
      githubRepo: document.getElementById("set-gh-repo").value.trim(),
      githubBranch: document.getElementById("set-gh-branch").value.trim() || "main",
      githubPath: document.getElementById("set-gh-path").value.trim() || "data/apps.json",
      githubToken: document.getElementById("set-gh-token").value.trim()
    });
    toast("Đã lưu cài đặt Admin & cấu hình GitHub!", "success");
  });

  updateAuthUI();
})();
