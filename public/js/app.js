// RythuAasara - shared code used by every page:
// language, API calls, location, header/footer, modals, toasts.
(function () {
  const RA = (window.RA = {});
  const listeners = { lang: [], loc: [] };

  /* ---------------------------------------------------------- small helpers */
  RA.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  RA.$ = (sel, root = document) => root.querySelector(sel);
  RA.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  RA.icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${window.RA_ICONS[name] || ''}</svg>`;
  RA.on = (evt, fn) => listeners[evt].push(fn);
  RA.emit = (evt, ...a) => listeners[evt].forEach((fn) => fn(...a));
  RA.store = {
    get(k, d) { try { const v = localStorage.getItem('ra_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ra_' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /* ---------------------------------------------------------- language */
  RA.lang = RA.store.get('lang', null) || ((navigator.language || '').toLowerCase().startsWith('te') ? 'te' : 'en');

  RA.t = (key, params) => {
    const d = window.RA_I18N;
    let s = (d[RA.lang] && d[RA.lang][key]) ?? d.en[key] ?? key;
    if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? params[k] : m));
    return s;
  };
  RA.tx = (obj) => (obj ? obj[RA.lang] || obj.en : '');     // pick a {en,te} text
  RA.txList = (obj) => (obj ? obj[RA.lang] || obj.en : []);

  RA.applyI18n = (root = document) => {
    RA.$$('[data-i18n]', root).forEach((el) => { el.textContent = RA.t(el.dataset.i18n); });
    RA.$$('[data-i18n-ph]', root).forEach((el) => { el.placeholder = RA.t(el.dataset.i18nPh); });
    RA.$$('[data-i18n-label]', root).forEach((el) => { el.setAttribute('aria-label', RA.t(el.dataset.i18nLabel)); });
    RA.$$('[data-i18n-html]', root).forEach((el) => { el.innerHTML = RA.t(el.dataset.i18nHtml); });
  };

  RA.setLang = (l) => {
    RA.lang = l;
    RA.store.set('lang', l);
    document.documentElement.lang = l;
    RA.$$('.lang-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    RA.applyI18n();
    RA.layoutText();
    RA.emit('lang', l);
  };

  const MONTH_FMT = () => (RA.lang === 'te' ? 'te-IN' : 'en-IN');
  RA.fmtDate = (d, opts = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat(MONTH_FMT(), opts).format(typeof d === 'number' || typeof d === 'string' ? new Date(d) : d);
  RA.fmtDay = (iso) => new Intl.DateTimeFormat(MONTH_FMT(), { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso + 'T12:00:00'));
  RA.fmtTime = (iso) => new Intl.DateTimeFormat(MONTH_FMT(), { hour: 'numeric', hour12: true }).format(new Date(iso));
  RA.ago = (ts) => {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 60) return RA.t('ago.min', { n: Math.max(1, m) });
    const h = Math.round(m / 60);
    if (h < 48) return RA.t('ago.hr', { n: h });
    return RA.t('ago.day', { n: Math.round(h / 24) });
  };

  /* ---------------------------------------------------------- device + API */
  RA.device = () => {
    let id = RA.store.get('device', null);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2, 12));
      RA.store.set('device', id);
    }
    return id;
  };

  // If the server's weather source refuses it, fetch the same forecast from this browser and pass it on.
  RA.seedWeather = async (lat, lng) => {
    const u = new URL('https://api.open-meteo.com/v1/forecast');
    u.searchParams.set('latitude', Number(lat).toFixed(4));
    u.searchParams.set('longitude', Number(lng).toFixed(4));
    u.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m');
    u.searchParams.set('hourly', 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m');
    u.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max');
    u.searchParams.set('timezone', 'auto');
    u.searchParams.set('forecast_days', '7');
    const r = await fetch(u);
    if (!r.ok) return false;
    const forecast = await r.json();
    const res = await RA.rawApi('/weather/seed', { method: 'POST', body: { lat: Number(lat), lng: Number(lng), forecast } });
    return !!res.accepted;
  };

  RA.api = async (path, opts = {}) => {
    try {
      const out = await RA.rawApi(path, opts);
      // notifications answer 200 even when weather failed; use the same fallback once
      const m = /^\/notifications\?lat=(-?[\d.]+)&lng=(-?[\d.]+)/.exec(path);
      if (m && out && out.weatherOk === false && !opts._retried) {
        try { if (await RA.seedWeather(m[1], m[2])) return RA.api(path, { ...opts, _retried: true }); } catch { /* keep the original answer */ }
      }
      return out;
    } catch (e) {
      const m = /^\/(weather|spray)\?lat=(-?[\d.]+)&lng=(-?[\d.]+)/.exec(path);
      if (m && e && e.code === 'weather_unavailable' && !opts._retried) {
        let ok = false;
        try { ok = await RA.seedWeather(m[2], m[3]); } catch { /* fall through to the original error */ }
        if (ok) return RA.api(path, { ...opts, _retried: true });
      }
      throw e;
    }
  };

  RA.rawApi = async (path, { method = 'GET', body, form } = {}) => {
    const headers = { 'X-Device-Id': RA.device() };
    let payload;
    if (form) payload = form;
    else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
    let res;
    try {
      res = await fetch('/api' + path, { method, headers, body: payload });
    } catch {
      throw { code: 'network', message: RA.t('err.network') };
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const code = data.error || 'error';
      const translated = RA.t('err.' + code);
      throw { code, status: res.status, message: translated !== 'err.' + code ? translated : (data.message || RA.t('err.generic')) };
    }
    return data;
  };

  /* ---------------------------------------------------------- knowledge base */
  RA.kb = null;
  RA.loadKB = async () => {
    if (RA.kb) return RA.kb;
    RA.kb = await fetch('/api/knowledge').then((r) => r.json());
    return RA.kb;
  };
  RA.cropName = (k) => (RA.kb ? RA.tx(RA.kb.crops.find((c) => c.key === k).name) : k);
  RA.probName = (k) => (RA.kb && RA.kb.problems[k] ? RA.tx(RA.kb.problems[k].name) : k);
  RA.cropImg = (k) => `/img/crops/${k}.jpg`;

  /* ---------------------------------------------------------- toast + modal */
  RA.toast = (msg, kind = '') => {
    let box = RA.$('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  };

  RA.modal = ({ title, html, wide }) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${RA.esc(title)}" ${wide ? 'style="max-width:720px"' : ''}>
      <h2><span>${RA.esc(title)}</span><button class="x" aria-label="${RA.esc(RA.t('close'))}">${RA.icon('x')}</button></h2>
      <div class="modal-body">${html || ''}</div></div>`;
    document.body.appendChild(wrap);
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
    RA.$('.x', wrap).addEventListener('click', close);
    return { el: wrap, body: RA.$('.modal-body', wrap), close };
  };

  /* ---------------------------------------------------------- location */
  const PLACES = [
    ['Guntur', 16.3067, 80.4365], ['Vijayawada', 16.5062, 80.648], ['Visakhapatnam', 17.6868, 83.2185],
    ['Rajahmundry', 17.0005, 81.804], ['Nellore', 14.4426, 79.9865], ['Kurnool', 15.8281, 78.0373],
    ['Anantapur', 14.6819, 77.6006], ['Tirupati', 13.6288, 79.4192], ['Warangal', 17.9689, 79.5941],
    ['Khammam', 17.2473, 80.1514], ['Karimnagar', 18.4386, 79.1288], ['Nizamabad', 18.6725, 78.0941],
    ['Hyderabad', 17.385, 78.4867], ['Mahabubnagar', 16.7488, 77.9855],
  ];
  RA.getLoc = () => RA.store.get('loc', null);
  RA.setLoc = (loc) => { RA.store.set('loc', loc); RA.layoutText(); RA.emit('loc', loc); };

  RA.locationModal = () => new Promise((resolve) => {
    const m = RA.modal({
      title: RA.t('loc.title'),
      html: `
        <p class="muted small">${RA.esc(RA.t('loc.why'))}</p>
        <button class="btn big" id="gpsBtn" style="width:100%">${RA.icon('pin')} ${RA.esc(RA.t('loc.gps'))}</button>
        <p id="gpsMsg" class="small muted" style="min-height:1.4em;margin:8px 0 0"></p>
        <div class="field" style="margin-top:14px"><label class="lbl" for="locQ">${RA.esc(RA.t('loc.search'))}</label>
          <form id="locForm" class="row" style="flex-wrap:nowrap"><input id="locQ" type="search" placeholder="${RA.esc(RA.t('loc.search.ph'))}" autocomplete="off"><button class="btn" style="flex:0 0 auto">${RA.esc(RA.t('loc.find'))}</button></form></div>
        <div id="locRes" class="stack"></div>
        <p class="lbl" style="margin-top:16px">${RA.esc(RA.t('loc.quick'))}</p>
        <div id="quick" style="display:flex;flex-wrap:wrap;gap:8px"></div>`,
    });
    let done = false;
    const pick = (loc) => { done = true; RA.setLoc(loc); m.close(); resolve(loc); };
    // if the farmer closes the dialog without choosing, resolve with null
    new MutationObserver(() => { if (!document.body.contains(m.el) && !done) { done = true; resolve(null); } }).observe(document.body, { childList: true });

    const quick = RA.$('#quick', m.body);
    PLACES.forEach(([n, lat, lng]) => {
      const b = document.createElement('button');
      b.className = 'chip-btn'; b.textContent = n;
      b.onclick = () => pick({ name: n, lat, lng });
      quick.appendChild(b);
    });

    RA.$('#gpsBtn', m.body).onclick = () => {
      const msg = RA.$('#gpsMsg', m.body);
      if (!navigator.geolocation) { msg.textContent = RA.t('loc.nogps'); return; }
      msg.textContent = RA.t('loc.finding');
      navigator.geolocation.getCurrentPosition(
        (p) => pick({ name: RA.t('loc.mine'), lat: p.coords.latitude, lng: p.coords.longitude, gps: true }),
        () => { msg.textContent = RA.t('loc.denied'); },
        { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
      );
    };
    RA.$('#locForm', m.body).onsubmit = async (e) => {
      e.preventDefault();
      const q = RA.$('#locQ', m.body).value.trim();
      const out = RA.$('#locRes', m.body);
      if (q.length < 2) return;
      out.innerHTML = `<div class="loading small">${RA.esc(RA.t('loading'))}</div>`;
      try {
        const d = await RA.api('/geocode?q=' + encodeURIComponent(q));
        if (!d.items.length) { out.innerHTML = `<p class="muted">${RA.esc(RA.t('loc.none'))}</p>`; return; }
        out.innerHTML = '';
        d.items.forEach((it) => {
          const b = document.createElement('button');
          b.className = 'btn ghost small'; b.style.justifyContent = 'flex-start'; b.style.width = '100%';
          b.innerHTML = `${RA.icon('pin')} <span>${RA.esc(it.name)}<span class="muted"> – ${RA.esc(it.admin)}</span></span>`;
          b.onclick = () => pick({ name: it.name, lat: it.lat, lng: it.lng });
          out.appendChild(b);
        });
      } catch (err) { out.innerHTML = `<div class="notice err">${RA.esc(err.message)}</div>`; }
    };
  });

  // Make sure a location exists; ask for it if not. Resolves with the location or null.
  RA.needLoc = async () => RA.getLoc() || RA.locationModal();

  /* ---------------------------------------------------------- translate tool (available on every page) */
  RA.translateModal = () => {
    const m = RA.modal({
      title: RA.t('tr.title'),
      html: `<p class="muted small">${RA.esc(RA.t('tr.help'))}</p>
        <div class="field"><textarea id="trIn" placeholder="${RA.esc(RA.t('tr.ph'))}"></textarea></div>
        <div class="row" style="align-items:center">
          <button class="btn" id="trTe">${RA.esc(RA.t('tr.toTe'))}</button>
          <button class="btn ghost" id="trEn">${RA.esc(RA.t('tr.toEn'))}</button></div>
        <div id="trOut" style="margin-top:14px"></div>`,
    });
    const run = async (to) => {
      const text = RA.$('#trIn', m.body).value.trim();
      const out = RA.$('#trOut', m.body);
      if (!text) return;
      out.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
      try {
        const d = await RA.api('/translate', { method: 'POST', body: { text, to } });
        out.innerHTML = `<div class="card soft" lang="${to}" style="white-space:pre-wrap">${RA.esc(d.text)}</div>
          <button class="btn ghost small" id="trCopy" style="margin-top:8px">${RA.icon('copy')} ${RA.esc(RA.t('copy'))}</button>`;
        RA.$('#trCopy', out).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(d.text); RA.toast(RA.t('copied')); };
      } catch (e) { out.innerHTML = `<div class="notice err">${RA.esc(e.message)}</div>`; }
    };
    RA.$('#trTe', m.body).onclick = () => run('te');
    RA.$('#trEn', m.body).onclick = () => run('en');
  };

  /* ---------------------------------------------------------- weather code -> icon + label */
  RA.wx = (code) => {
    if (code === 0) return { icon: 'sun', key: 'wx.clear' };
    if (code <= 2) return { icon: 'partly', key: 'wx.partly' };
    if (code === 3) return { icon: 'cloud', key: 'wx.cloudy' };
    if (code === 45 || code === 48) return { icon: 'fog', key: 'wx.fog' };
    if (code >= 51 && code <= 57) return { icon: 'rain', key: 'wx.drizzle' };
    if (code >= 61 && code <= 67) return { icon: 'rain', key: 'wx.rain' };
    if (code >= 80 && code <= 82) return { icon: 'rain', key: 'wx.showers' };
    if (code >= 95) return { icon: 'storm', key: 'wx.storm' };
    return { icon: 'cloud', key: 'wx.cloudy' };
  };

  /* ---------------------------------------------------------- layout (header, footer, nav) */
  const NAV = [
    ['home', '/', 'nav.home', 'home'],
    ['crops', '/crops', 'nav.crops', 'sprout'],
    ['scan', '/scan', 'nav.scan', 'camera'],
    ['weather', '/weather', 'nav.weather', 'cloud'],
    ['map', '/map', 'nav.map', 'map'],
    ['assistant', '/assistant', 'nav.assistant', 'mic'],
    ['diary', '/diary', 'nav.diary', 'book'],
    ['notifications', '/notifications', 'nav.alerts', 'bell'],
  ];
  const BOTTOM = ['home', 'weather', 'scan', 'map', 'assistant'];

  const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#ebdfc6" stroke="#7b5a3b" stroke-width="1.6"/><path d="M20 28V16" stroke="#36561f" stroke-width="2.2" stroke-linecap="round"/><path d="M20 17c0-4-3-6.5-8.5-6.5 0 4.2 3 6.5 8.5 6.5z" fill="#4f7a35"/><path d="M20 20c0-3.4 2.4-5.8 8.5-5.8 0 3.6-2.6 5.8-8.5 5.8z" fill="#8fae6c"/><path d="M8 26c2 7 7 10 12 10s10-3 12-10c-4 3-8 4-12 4s-8-1-12-4z" fill="#7b5a3b"/></svg>`;

  RA.layoutText = () => {
    const loc = RA.getLoc();
    const lc = RA.$('#locBtn span');
    if (lc) lc.textContent = loc ? loc.name : RA.t('loc.set');
    RA.$$('[data-nav]').forEach((a) => { a.querySelector('.lbl-t') && (a.querySelector('.lbl-t').textContent = RA.t(a.dataset.i18nNav)); });
  };

  function mountLayout() {
    const page = document.body.dataset.page;
    const navLink = (n, cls = '') => `<a href="${n[1]}" data-nav="${n[0]}" data-i18n-nav="${n[2]}" ${page === n[0] ? 'aria-current="page"' : ''} class="${cls}">${RA.icon(n[3])}<span class="lbl-t">${RA.esc(RA.t(n[2]))}</span></a>`;

    const header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML = `<div class="wrap bar">
      <a class="brand" href="/" aria-label="RythuAasara">${LOGO}<span><b>RythuAasara</b><small data-i18n="tagline"></small></span></a>
      <nav class="main-nav" aria-label="Main">${NAV.filter((n) => n[0] !== 'notifications').map((n) => `<a href="${n[1]}" ${page === n[0] ? 'aria-current="page"' : ''} data-i18n="${n[2]}"></a>`).join('')}</nav>
      <div class="tools">
        <button class="loc-chip" id="locBtn" data-i18n-label="loc.change">${RA.icon('pin')}<span></span></button>
        <button class="icon-btn" id="trBtn" data-i18n-label="tr.title">${RA.icon('languages')}</button>
        <div class="lang-toggle" role="group" aria-label="Language"><button data-lang="en" aria-pressed="false">EN</button><button data-lang="te" aria-pressed="false" lang="te">తెలుగు</button></div>
        <a class="icon-btn" href="/notifications" id="bell" data-i18n-label="nav.alerts" ${page === 'notifications' ? 'aria-current="page"' : ''}>${RA.icon('bell')}</a>
        <button class="icon-btn burger" id="burger" data-i18n-label="menu">${RA.icon('menu')}</button>
      </div></div>`;
    document.body.prepend(header);

    const drawer = document.createElement('aside');
    drawer.className = 'drawer'; drawer.id = 'drawer'; drawer.setAttribute('aria-label', 'Menu');
    drawer.innerHTML = NAV.map((n) => navLink(n)).join('') +
      `<a href="#" id="drTr">${RA.icon('languages')}<span data-i18n="tr.title"></span></a>`;
    document.body.appendChild(drawer);

    const bottom = document.createElement('nav');
    bottom.className = 'bottom-nav'; bottom.setAttribute('aria-label', 'Quick');
    bottom.innerHTML = BOTTOM.map((k) => {
      const n = NAV.find((x) => x[0] === k);
      return `<a href="${n[1]}" ${page === k ? 'aria-current="page"' : ''} class="${k === 'scan' ? 'scan-tab' : ''}">${RA.icon(n[3])}<span data-i18n="${n[2]}"></span></a>`;
    }).join('');
    document.body.appendChild(bottom);

    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `<div class="wrap"><div class="cols">
      <div><h4>RythuAasara</h4><p data-i18n="foot.about"></p>
        <p>${RA.icon('phone')} <span data-i18n="foot.kisan"></span> <b>1800-180-1551</b></p></div>
      <div><h4 data-i18n="foot.data"></h4><ul>
        <li><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> – <span data-i18n="foot.weather"></span></li>
        <li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> – <span data-i18n="foot.maps"></span></li>
        <li>Google Gemini – <span data-i18n="foot.ai"></span></li></ul></div>
      <div><h4 data-i18n="foot.photos"></h4><p><a href="/credits" data-i18n="foot.credits"></a></p></div>
      </div><p class="fine" data-i18n="foot.disclaimer"></p></div>`;
    document.body.appendChild(footer);

    // events
    RA.$('#locBtn').onclick = () => RA.locationModal();
    RA.$('#trBtn').onclick = RA.translateModal;
    RA.$('#drTr').onclick = (e) => { e.preventDefault(); closeDrawer(); RA.translateModal(); };
    RA.$$('.lang-toggle button').forEach((b) => { b.onclick = () => RA.setLang(b.dataset.lang); });
    let scrim;
    const closeDrawer = () => { drawer.classList.remove('open'); scrim && scrim.remove(); scrim = null; };
    RA.$('#burger').onclick = () => {
      drawer.classList.add('open');
      scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.onclick = closeDrawer;
      document.body.appendChild(scrim);
    };
  }

  /* ---------------------------------------------------------- unread alert badge */
  RA.seen = () => new Set(RA.store.get('seen', []));
  RA.markSeen = (ids) => { const s = RA.seen(); ids.forEach((i) => s.add(i)); RA.store.set('seen', Array.from(s).slice(-300)); };
  RA.refreshBadge = async () => {
    const loc = RA.getLoc();
    const bell = RA.$('#bell');
    if (!bell) return;
    let n = 0;
    try {
      const q = loc ? `?lat=${loc.lat}&lng=${loc.lng}&crops=${(RA.store.get('crops', []) || []).join(',')}` : '';
      const d = await RA.api('/notifications' + q);
      const seen = RA.seen();
      n = d.items.filter((i) => i.severity !== 'low' && !seen.has(i.id)).length;
    } catch { /* badge is optional */ }
    const old = RA.$('.badge-dot', bell);
    if (old) old.remove();
    if (n > 0) bell.insertAdjacentHTML('beforeend', `<span class="badge-dot">${n > 9 ? '9+' : n}</span>`);
  };

  /* ---------------------------------------------------------- start-up */
  // Each page calls RA.start(async () => { ... }) once.
  RA.start = (fn) => {
    const go = async () => {
      mountLayout();
      document.documentElement.lang = RA.lang;
      RA.$$('.lang-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === RA.lang)));
      RA.applyI18n();
      RA.layoutText();
      try { await RA.loadKB(); } catch { RA.toast(RA.t('err.network'), 'err'); }
      if (fn) await fn();
      RA.refreshBadge();
      RA.on('loc', () => RA.refreshBadge());
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  };
})();
