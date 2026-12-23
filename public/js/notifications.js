// Alerts page. Everything here is built from real data: the live forecast, real outbreak
// reports within 3 km, and the farmer's own diary reminders. The tips at the bottom are
// general advice and are clearly kept apart from alerts.
RA.start(async () => {
  const $ = (s) => document.getElementById(s);
  let items = [];

  const TIPS = ['tip1', 'tip2', 'tip3', 'tip4', 'tip5', 'tip6'];

  function pushState() {
    const b = $('pushBtn');
    if (!('Notification' in window)) { b.hidden = true; return; }
    const on = Notification.permission === 'granted' && RA.store.get('push', false);
    b.innerHTML = `${RA.icon('bell')} ${RA.esc(RA.t(on ? 'al.push.on' : 'al.push.off'))}`;
    b.setAttribute('aria-pressed', String(on));
  }
  $('pushBtn').onclick = async () => {
    const on = Notification.permission === 'granted' && RA.store.get('push', false);
    if (on) { RA.store.set('push', false); pushState(); return; }
    const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (p === 'granted') { RA.store.set('push', true); RA.toast(RA.t('al.push.ok')); } else RA.toast(RA.t('al.push.denied'), 'err');
    pushState();
  };

  // Browser notification for new high-priority items (works while the site is open in a tab)
  function maybePush(list) {
    if (!('Notification' in window) || Notification.permission !== 'granted' || !RA.store.get('push', false)) return;
    const seen = RA.seen();
    list.filter((n) => n.severity === 'high' && !seen.has(n.id)).slice(0, 3).forEach((n) => {
      const t = RA.notifText(n);
      try { new Notification(t.title, { body: t.body, icon: '/img/favicon.svg', tag: n.id }); } catch { /* some browsers need a service worker */ }
    });
  }

  async function load() {
    const loc = RA.getLoc();
    const mine = RA.store.get('crops', []);
    $('filterInfo').innerHTML = loc
      ? `${RA.icon('pin')} <b>${RA.esc(loc.name)}</b> · ${RA.esc(mine.length ? RA.t('al.crops', { list: mine.map((k) => RA.cropName(k)).join(', ') }) : RA.t('al.allcrops'))} · <a href="/crops">${RA.esc(RA.t('al.choosecrops'))}</a>`
      : `${RA.icon('pin')} ${RA.esc(RA.t('al.noloc'))} <a href="#" id="setLoc">${RA.esc(RA.t('loc.set'))}</a>`;
    const sl = $('setLoc'); if (sl) sl.onclick = (e) => { e.preventDefault(); RA.locationModal(); };

    $('feed').innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    try {
      const d = await RA.api(`/notifications${loc ? `?lat=${loc.lat}&lng=${loc.lng}&crops=${mine.join(',')}` : ''}`);
      items = d.items;
      render(d);
      maybePush(items);
    } catch (e) { $('feed').innerHTML = `<div class="notice err">${RA.esc(e.message)}</div>`; }
  }

  function render(d) {
    const seen = RA.seen();
    let html = '';
    if (d && d.located && d.weatherOk === false) html += `<div class="notice" style="margin-bottom:12px">${RA.icon('alert')} ${RA.esc(RA.t('err.weather_unavailable'))}</div>`;
    if (!items.length) {
      html += `<div class="card empty">${RA.icon('bell')}<p><b>${RA.esc(RA.t(d && d.located ? 'al.none.t' : 'al.needloc.t'))}</b></p><p>${RA.esc(RA.t(d && d.located ? 'al.none.d' : 'al.needloc.d'))}</p></div>`;
    }
    html += items.map((n) => {
      const t = RA.notifText(n);
      const unread = !seen.has(n.id) && n.severity !== 'low';
      const sev = n.kind === 'reminder' ? 'info' : n.severity;
      return `<article class="note ${n.severity} ${unread ? 'unread' : ''}">${RA.icon(t.icon, 'big')}<div style="flex:1">
        <h3>${RA.esc(t.title)}</h3><p>${RA.esc(t.body)}</p>
        <div class="meta"><span class="badge ${sev}">${RA.esc(RA.t(n.kind === 'reminder' ? 'al.kind.reminder' : n.kind === 'outbreak' ? 'al.kind.outbreak' : 'al.kind.weather'))}</span>
        ${t.problem ? `<a href="#" data-prob="${t.problem}" style="margin-left:10px">${RA.esc(RA.t('al.prevent'))}</a>` : ''}
        ${n.kind === 'reminder' ? `<a href="/diary" style="margin-left:10px">${RA.esc(RA.t('nav.diary'))}</a>` : ''}
        ${n.kind === 'outbreak' ? `<a href="/map" style="margin-left:10px">${RA.esc(RA.t('nav.map'))}</a>` : ''}</div></div></article>`;
    }).join('');
    $('feed').innerHTML = html;
    $('feed').querySelectorAll('[data-prob]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); RA.showProblem(a.dataset.prob); }; });
  }

  function renderTips() {
    $('tips').innerHTML = TIPS.map((k) => `<div class="card flat"><span class="tag-stamp">${RA.esc(RA.t('al.tip'))}</span><h3 style="margin-top:10px">${RA.esc(RA.t(k + '.t'))}</h3><p class="muted" style="margin:0">${RA.esc(RA.t(k + '.d'))}</p></div>`).join('');
  }

  $('readBtn').onclick = () => { RA.markSeen(items.map((n) => n.id)); render(); RA.refreshBadge(); };

  renderTips(); pushState(); await load();
  // viewing the page counts as reading what is shown
  setTimeout(() => { RA.markSeen(items.map((n) => n.id)); RA.refreshBadge(); }, 2500);
  RA.on('lang', () => { render(); renderTips(); pushState(); load(); });
  RA.on('loc', load);
});
