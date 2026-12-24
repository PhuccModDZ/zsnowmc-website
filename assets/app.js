window.ServerKeyApp = (function () {
  const STORE_KEY = 'serverkey_google_glass_v1';
  const defaults = {
    appName: 'FrostKey Server',
    prefix: 'FROST',
    expiryHours: 24,
    adminCode: 'ADMIN2026',
    callbackUrl: 'backend/callback.php?verify={SESSION_TOKEN}',
    backendStartUrl: 'backend/start.php',
    backendVerifyUrl: 'backend/verify_key.php',
    providers: [
      { id: 'l4m', name: 'Link4M (L4M)', tag: 'Phổ biến', enabled: true, apiKey: '', endpoint: 'https://link4m.co/api-shorten/v2?api={API_KEY}&url={URL}', jsonField: 'shortenedUrl', desc: 'Tốc độ nhanh, dễ vượt trên điện thoại và máy tính.' },
      { id: 'layma', name: 'LayMa', tag: 'Ổn định', enabled: true, apiKey: '', endpoint: 'https://api.layma.net/api/admin/shortlink/quicklink?tokenUser={API_KEY}&format=json&url={URL}', jsonField: 'html', desc: 'Ổn định, hỗ trợ trả link JSON tự động.' },
      { id: 'yeumoney', name: 'YeuMoney', tag: 'Dự phòng', enabled: true, apiKey: '', endpoint: 'https://yeumoney.com/QL_api.php?token={API_KEY}&format=json&url={URL}', jsonField: 'shortenedUrl', desc: 'Cổng dự phòng khi cổng chính bảo trì.' }
    ],
    keys: []
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaults));
      const p = JSON.parse(raw);
      return { ...JSON.parse(JSON.stringify(defaults)), ...p };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaults));
    }
  }

  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function toast(msg) {
    let wrap = document.getElementById('toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function copy(text, msg = 'Đã sao chép!') {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(msg); } catch (e) {}
    ta.remove();
  }

  return { load, save, toast, copy, defaults };
})();
