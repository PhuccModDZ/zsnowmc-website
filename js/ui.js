/**
 * ============================================================================
 * THÀNH PHẦN GIAO DIỆN DÙNG CHUNG — js/ui.js
 * ============================================================================
 * Tự động tạo và gắn vào TẤT CẢ các trang:
 *  - Nền cực quang (.bg-aurora) + lưới + canvas hạt ánh sáng
 *  - Thanh tiêu đề trên cùng (.topbar)
 *  - Thanh Dock lơ lửng hiệu ứng Blur Glass (.floating-dock-wrap)
 *  - Hàm hiện thông báo Toast và escape HTML an toàn
 * ============================================================================
 */

window.UI = (() => {
  const CFG = window.SITE_CONFIG;
  const FX_KEY = CFG.storageKeys.fxSnow;

  // Chống lỗi XSS khi hiển thị dữ liệu người dùng nhập vào
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Kiểm tra link hợp lệ (chỉ cho phép http/https hoặc đường dẫn tương đối)
  function safeUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "#";
    if (/^(https?:\/\/|\.\/|\/)/i.test(raw)) return raw;
    return "#";
  }

  // Hiển thị thông báo góc trên bên phải
  function toast(message, type = "info") {
    let wrap = document.querySelector(".toast-container");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-container";
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
      el.style.transition = "all 0.22s ease";
      setTimeout(() => el.remove(), 240);
    }, 3200);
  }

  // Tạo HTML biểu tượng App (ưu tiên iconUrl nếu có, không thì dùng gradient + emoji)
  function renderAppIconHtml(app, extraClass = "") {
    const bg = escapeHtml(app.iconBg || "linear-gradient(135deg, #0ea5e9, #6366f1)");
    const url = String(app.iconUrl || "").trim();
    if (url && /^https?:\/\//i.test(url)) {
      return `<div class="app-icon ${extraClass}" style="background:${bg}"><img src="${escapeHtml(url)}" alt="${escapeHtml(app.name)}" loading="lazy"></div>`;
    }
    return `<div class="app-icon ${extraClass}" style="background:${bg}">${escapeHtml(app.emoji || "📱")}</div>`;
  }

  // Gắn nền cực quang + lưới mờ + canvas hạt sáng
  function injectBackground() {
    if (document.querySelector(".bg-aurora")) return;
    const bg = document.createElement("div");
    bg.className = "bg-aurora";
    bg.innerHTML = `
      <div class="aurora-orb orb-1"></div>
      <div class="aurora-orb orb-2"></div>
      <div class="aurora-orb orb-3"></div>
    `;
    const grid = document.createElement("div");
    grid.className = "bg-grid";
    const canvas = document.createElement("canvas");
    canvas.id = "fx-canvas";

    document.body.prepend(canvas);
    document.body.prepend(grid);
    document.body.prepend(bg);

    initParticles(canvas);
  }

  // Hiệu ứng hạt ánh sáng bay nhẹ (có nút bật/tắt ngay trên thanh Dock)
  function initParticles(canvas) {
    const ctx = canvas.getContext("2d");
    let enabled = localStorage.getItem(FX_KEY) !== "off";
    canvas.classList.toggle("is-hidden", !enabled);

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.9 + 0.7,
      vy: Math.random() * 0.45 + 0.18,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.45 + 0.15
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      if (enabled) {
        ctx.clearRect(0, 0, width, height);
        for (const p of particles) {
          p.y += p.vy;
          p.x += p.vx;
          if (p.y > height + 8) { p.y = -8; p.x = Math.random() * width; }
          if (p.x > width + 8) p.x = -8;
          if (p.x < -8) p.x = width + 8;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    window.UI._toggleFx = () => {
      enabled = !enabled;
      localStorage.setItem(FX_KEY, enabled ? "on" : "off");
      canvas.classList.toggle("is-hidden", !enabled);
      toast(enabled ? "Đã bật hiệu ứng hạt kính mờ" : "Đã tắt hiệu ứng hạt", "info");
    };
  }

  // Gắn Header tối giản ở trên cùng (đồng bộ tất cả các trang)
  function injectTopbar() {
    const mount = document.getElementById("site-header");
    if (!mount) return;
    mount.innerHTML = `
      <header class="topbar">
        <div class="container topbar-inner">
          <a href="./index.html" class="brand">
            <span class="brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="6" y="3" width="12" height="18" rx="3"></rect>
                <path d="M12 8v6"></path>
                <path d="m9.5 11.5 2.5 2.5 2.5-2.5"></path>
              </svg>
            </span>
            <span class="brand-text">
              <strong>${escapeHtml(CFG.siteName)}</strong>
              <span>${escapeHtml(CFG.siteTagline)}</span>
            </span>
          </a>
          <div class="topbar-actions">
            <span class="status-pill"><span class="status-dot"></span>Chỉ Admin đăng tải file</span>
          </div>
        </div>
      </header>
    `;
  }

  // Gắn Thanh Dock lơ lửng (Floating Blur Glass Dock)
  function injectFloatingDock(activePage) {
    if (document.querySelector(".floating-dock-wrap")) return;

    const links = [
      {
        id: "home",
        href: "./index.html",
        label: "Trang chủ",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg>`
      },
      {
        id: "apps",
        href: "./apps.html",
        label: "Kho App",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`
      },
      {
        id: "guide",
        href: "./guide.html",
        label: "Hướng dẫn",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.4 2.4 0 1 1 4.1 1.7c-.8.7-1.7 1.1-1.7 2.3"/><path d="M12 17h.01"/></svg>`
      },
      {
        id: "admin",
        href: "./admin.html",
        label: "Admin",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6.5v5.6c0 4.5 3.1 8.4 7.5 9.4 4.4-1 7.5-4.9 7.5-9.4V6.5L12 3Z"/><path d="m9.2 12 1.9 1.9 3.7-3.8"/></svg>`
      }
    ];

    const wrap = document.createElement("nav");
    wrap.className = "floating-dock-wrap";
    wrap.setAttribute("aria-label", "Thanh điều hướng chính");
    wrap.innerHTML = `
      <div class="floating-dock">
        ${links
          .map(
            (item) => `
          <a href="${item.href}" class="dock-item ${activePage === item.id ? "is-active" : ""}">
            ${item.icon}
            <span>${item.label}</span>
          </a>`
          )
          .join("")}
        <span class="dock-divider" aria-hidden="true"></span>
        <button type="button" class="dock-item" id="btn-toggle-fx" title="Bật / tắt hiệu ứng hạt">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>
          </svg>
          <span>Hiệu ứng</span>
        </button>
      </div>
    `;
    document.body.appendChild(wrap);

    const fxBtn = document.getElementById("btn-toggle-fx");
    if (fxBtn) {
      fxBtn.addEventListener("click", () => {
        if (window.UI._toggleFx) window.UI._toggleFx();
      });
    }
  }

  // Gắn Footer
  function injectFooter() {
    const mount = document.getElementById("site-footer");
    if (!mount) return;
    mount.innerHTML = `
      <footer class="site-footer container">
        © ${escapeHtml(CFG.copyrightYear)} <strong>${escapeHtml(CFG.siteName)}</strong> · Chia sẻ file & ứng dụng Android chọn lọc ·
        <a href="${escapeHtml(safeUrl(CFG.contactUrl))}" target="_blank" rel="noopener">${escapeHtml(CFG.contactLabel)}</a> ·
        <a href="./admin.html">Quản trị Admin</a>
      </footer>
    `;
  }

  // Khởi tạo giao diện chung cho mỗi trang
  function initShell(activePage) {
    injectBackground();
    injectTopbar();
    injectFloatingDock(activePage);
    injectFooter();
  }

  return {
    initShell,
    escapeHtml,
    safeUrl,
    toast,
    renderAppIconHtml
  };
})();
