/**
 * ============================================================================
 * LOGIC HIỂN THỊ CHO CÁC TRANG NGƯỜI DÙNG — js/app-pages.js
 * ============================================================================
 * Phục vụ riêng cho 3 trang:
 *  - index.html  (data-page="home")
 *  - apps.html   (data-page="apps")
 *  - detail.html (data-page="detail")
 * ============================================================================
 */

(async function () {
  const page = document.body.dataset.page;
  window.UI.initShell(page);

  const { escapeHtml, safeUrl, renderAppIconHtml, toast } = window.UI;

  // Hàm tạo 1 thẻ ứng dụng (card) dùng chung cho trang chủ và kho app
  function createAppCard(app) {
    const dlCount = window.AppStorage.getDisplayDownloads(app).toLocaleString("vi-VN");
    const badgeClass = app.badge === "Mới" ? "emerald" : app.badge === "Hot" ? "violet" : "";
    return `
      <article class="glass-card app-card">
        <div class="app-card-top">
          ${renderAppIconHtml(app)}
          <div class="app-meta">
            <h3>${escapeHtml(app.name)}</h3>
            <div class="app-meta-sub">
              <span>${escapeHtml(app.category)}</span>
              ${app.badge ? `<span class="badge ${badgeClass}">${escapeHtml(app.badge)}</span>` : ""}
            </div>
          </div>
        </div>
        <p class="app-desc">${escapeHtml(app.shortDesc || app.description)}</p>
        <div class="app-specs">
          <span>v${escapeHtml(app.version || "1.0")}</span>
          <span>${escapeHtml(app.size || "—")}</span>
          <span>↓ ${dlCount}</span>
        </div>
        <div class="app-card-actions">
          <a href="./detail.html?id=${encodeURIComponent(app.id)}" class="btn btn-glass btn-sm">Chi tiết</a>
          <a href="${escapeHtml(safeUrl(app.downloadUrl))}" target="_blank" rel="noopener"
             class="btn btn-primary btn-sm" data-download-id="${escapeHtml(app.id)}">Tải APK</a>
        </div>
      </article>
    `;
  }

  // Ghi nhận lượt tải khi người dùng bấm nút tải
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-download-id]");
    if (!btn) return;
    const id = btn.getAttribute("data-download-id");
    window.AppStorage.incrementDownload(id);
    toast("Đang mở liên kết tải file...", "success");
  });

  // Đọc danh sách ứng dụng từ data/apps.json (hoặc bản nháp cục bộ của Admin)
  let apps = [];
  try {
    apps = await window.AppStorage.loadApps();
  } catch (err) {
    console.error(err);
    toast("Không tải được danh sách ứng dụng. Hãy kiểm tra file data/apps.json", "error");
  }

  // --------------------------------------------------------------------------
  // 1. TRANG CHỦ (index.html)
  // --------------------------------------------------------------------------
  if (page === "home") {
    const heroTitle = document.getElementById("hero-subtitle");
    if (heroTitle) heroTitle.textContent = window.SITE_CONFIG.siteSubtitle;

    // Thống kê nhanh
    const statApps = document.getElementById("stat-apps");
    const statCats = document.getElementById("stat-cats");
    const statDls = document.getElementById("stat-dls");
    if (statApps) statApps.textContent = apps.length;
    if (statCats) statCats.textContent = new Set(apps.map((a) => a.category)).size;
    if (statDls) {
      const total = apps.reduce((sum, a) => sum + window.AppStorage.getDisplayDownloads(a), 0);
      statDls.textContent = total.toLocaleString("vi-VN");
    }

    // Ứng dụng nổi bật
    const featuredGrid = document.getElementById("featured-grid");
    if (featuredGrid) {
      const featured = apps.filter((a) => a.featured).slice(0, 6);
      const list = featured.length ? featured : apps.slice(0, 6);
      featuredGrid.innerHTML = list.length
        ? list.map(createAppCard).join("")
        : `<div class="glass-panel empty-state"><strong>Chưa có ứng dụng nào</strong>Hãy vào trang Admin để thêm file hoặc ứng dụng đầu tiên.</div>`;
    }

    // Ứng dụng mới cập nhật
    const latestGrid = document.getElementById("latest-grid");
    if (latestGrid) {
      const latest = [...apps]
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
        .slice(0, 3);
      latestGrid.innerHTML = latest.length ? latest.map(createAppCard).join("") : "";
    }

    // Tìm kiếm nhanh chuyển sang apps.html?q=...
    const searchForm = document.getElementById("home-search-form");
    const searchInput = document.getElementById("home-search-input");
    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = searchInput.value.trim();
        window.location.href = q
          ? `./apps.html?q=${encodeURIComponent(q)}`
          : "./apps.html";
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. TRANG KHO ỨNG DỤNG (apps.html)
  // --------------------------------------------------------------------------
  if (page === "apps") {
    const params = new URLSearchParams(window.location.search);
    let activeCategory = params.get("cat") || "Tất cả";
    let searchQuery = params.get("q") || "";
    let sortMode = "latest";

    const filterWrap = document.getElementById("category-filters");
    const searchInput = document.getElementById("catalog-search");
    const sortSelect = document.getElementById("catalog-sort");
    const grid = document.getElementById("catalog-grid");
    const countLabel = document.getElementById("catalog-count");

    if (searchInput) searchInput.value = searchQuery;

    // Tạo nút lọc danh mục
    const categories = ["Tất cả", ...new Set([...window.SITE_CONFIG.categories, ...apps.map((a) => a.category)])];
    function renderFilters() {
      if (!filterWrap) return;
      filterWrap.innerHTML = categories
        .map(
          (cat) => `
        <button type="button" class="chip ${cat === activeCategory ? "is-active" : ""}" data-cat="${escapeHtml(cat)}">
          ${escapeHtml(cat)}
        </button>`
        )
        .join("");
    }

    function renderCatalog() {
      if (!grid) return;
      const q = searchQuery.trim().toLowerCase();
      let list = apps.filter((app) => {
        const matchCat = activeCategory === "Tất cả" || app.category === activeCategory;
        const haystack = `${app.name} ${app.shortDesc} ${app.category} ${(app.tags || []).join(" ")}`.toLowerCase();
        const matchQ = !q || haystack.includes(q);
        return matchCat && matchQ;
      });

      if (sortMode === "latest") {
        list.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
      } else if (sortMode === "popular") {
        list.sort((a, b) => window.AppStorage.getDisplayDownloads(b) - window.AppStorage.getDisplayDownloads(a));
      } else if (sortMode === "name") {
        list.sort((a, b) => String(a.name).localeCompare(String(b.name), "vi"));
      }

      if (countLabel) {
        countLabel.textContent = `Hiển thị ${list.length} / ${apps.length} mục`;
      }

      grid.innerHTML = list.length
        ? list.map(createAppCard).join("")
        : `<div class="glass-panel empty-state"><strong>Không tìm thấy ứng dụng phù hợp</strong>Hãy thử từ khóa khác hoặc chọn danh mục "Tất cả".</div>`;
    }

    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat]");
        if (!btn) return;
        activeCategory = btn.getAttribute("data-cat");
        renderFilters();
        renderCatalog();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        renderCatalog();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        sortMode = sortSelect.value;
        renderCatalog();
      });
    }

    renderFilters();
    renderCatalog();
  }

  // --------------------------------------------------------------------------
  // 3. TRANG CHI TIẾT ỨNG DỤNG (detail.html)
  // --------------------------------------------------------------------------
  if (page === "detail") {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const app = apps.find((a) => a.id === id);
    const mount = document.getElementById("detail-content");
    const relatedGrid = document.getElementById("related-grid");

    if (!app || !mount) {
      if (mount) {
        mount.innerHTML = `
          <div class="glass-panel empty-state">
            <strong>Không tìm thấy ứng dụng này</strong>
            Có thể file đã bị xóa hoặc đường dẫn chưa đúng.
            <div style="margin-top:16px">
              <a href="./apps.html" class="btn btn-primary btn-sm">Quay lại Kho App</a>
            </div>
          </div>`;
      }
      return;
    }

    document.title = `${app.name} — ${window.SITE_CONFIG.siteName}`;
    const dlCount = window.AppStorage.getDisplayDownloads(app).toLocaleString("vi-VN");
    const tagsHtml = (app.tags || [])
      .map((t) => `<span class="tag">#${escapeHtml(t)}</span>`)
      .join("");

    mount.innerHTML = `
      <div class="detail-layout">
        <div class="glass-panel detail-main">
          <div class="detail-head">
            ${renderAppIconHtml(app, "detail-icon")}
            <div class="detail-title">
              <h1>${escapeHtml(app.name)}</h1>
              <div class="detail-title-meta">
                <span class="badge">${escapeHtml(app.category)}</span>
                ${app.badge ? `<span class="badge emerald">${escapeHtml(app.badge)}</span>` : ""}
                <span>⭐ ${escapeHtml(app.rating || "4.8")}</span>
              </div>
            </div>
          </div>

          <p class="detail-prose">${escapeHtml(app.shortDesc || "")}</p>

          <div class="detail-block">
            <h2>Giới thiệu chi tiết</h2>
            <div class="detail-prose">${escapeHtml(app.description || "Đang cập nhật mô tả.")}</div>
          </div>

          ${app.changelog ? `
          <div class="detail-block">
            <h2>Có gì mới ở phiên bản ${escapeHtml(app.version)}</h2>
            <div class="detail-prose">${escapeHtml(app.changelog)}</div>
          </div>` : ""}

          ${tagsHtml ? `
          <div class="detail-block">
            <h2>Từ khóa</h2>
            <div class="tag-list">${tagsHtml}</div>
          </div>` : ""}
        </div>

        <aside class="glass-panel detail-side">
          <h2 style="font-size:1.1rem;margin-bottom:16px">Thông tin file</h2>
          <div class="spec-list">
            <div class="spec-item"><span>Phiên bản</span><strong>v${escapeHtml(app.version || "1.0")}</strong></div>
            <div class="spec-item"><span>Dung lượng</span><strong>${escapeHtml(app.size || "—")}</strong></div>
            <div class="spec-item"><span>Yêu cầu</span><strong>${escapeHtml(app.androidMin || "Android 7.0+")}</strong></div>
            <div class="spec-item"><span>Nhà phát triển</span><strong>${escapeHtml(app.developer || "Admin")}</strong></div>
            <div class="spec-item"><span>Cập nhật</span><strong>${escapeHtml(app.updatedAt || "—")}</strong></div>
            <div class="spec-item"><span>Lượt tải</span><strong>${dlCount}</strong></div>
          </div>

          <div style="display:grid;gap:10px">
            <a href="${escapeHtml(safeUrl(app.downloadUrl))}" target="_blank" rel="noopener"
               class="btn btn-primary" data-download-id="${escapeHtml(app.id)}">
              Tải xuống ngay
            </a>
            ${app.mirrorUrl ? `
            <a href="${escapeHtml(safeUrl(app.mirrorUrl))}" target="_blank" rel="noopener"
               class="btn btn-glass" data-download-id="${escapeHtml(app.id)}">
              Link tải dự phòng
            </a>` : ""}
            <button type="button" class="btn btn-glass btn-sm" id="btn-copy-link">Sao chép link chia sẻ</button>
          </div>
        </aside>
      </div>
    `;

    const copyBtn = document.getElementById("btn-copy-link");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast("Đã sao chép link ứng dụng!", "success");
        } catch {
          toast("Không sao chép tự động được, hãy copy trên thanh địa chỉ.", "error");
        }
      });
    }

    if (relatedGrid) {
      const related = apps.filter((a) => a.id !== app.id && a.category === app.category).slice(0, 3);
      const fallback = related.length ? related : apps.filter((a) => a.id !== app.id).slice(0, 3);
      relatedGrid.innerHTML = fallback.map(createAppCard).join("");
    }
  }
})();
