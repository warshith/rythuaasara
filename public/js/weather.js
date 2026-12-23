// Weather page: live forecast, weather-based crop warnings and the spray timing advisor.
RA.start(async () => {
  const root = document.getElementById('content');
  let data = null, spray = null, cropFilter = 'all';

  async function load() {
    const loc = RA.getLoc();
    if (!loc) {
      root.innerHTML = `<div class="card empty">${RA.icon('pin')}<p>${RA.esc(RA.t('wx.needloc'))}</p><button class="btn" id="setLoc">${RA.esc(RA.t('loc.set'))}</button></div>`;
      document.getElementById('setLoc').onclick = () => RA.locationModal();
      return;
    }
    root.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    try {
      [data, spray] = await Promise.all([RA.api(`/weather?lat=${loc.lat}&lng=${loc.lng}`), RA.api(`/spray?lat=${loc.lat}&lng=${loc.lng}`)]);
      render();
    } catch (e) {
      root.innerHTML = `<div class="notice err"><b>${RA.esc(e.message)}</b></div><p><button class="btn" id="retry">${RA.esc(RA.t('retry'))}</button></p>`;
      document.getElementById('retry').onclick = load;
    }
  }

  const sevOrder = { high: 0, moderate: 1, low: 2 };

  function renderAlerts() {
    if (!data.alerts.length) return `<div class="notice ok">${RA.icon('check')} ${RA.esc(RA.t('wx.noalerts'))}</div>`;
    return data.alerts.map((a) => {
      const t = RA.notifText({ kind: 'weather', code: a.code, params: { day: a.day, value: a.value } });
      return `<div class="note ${a.severity}">${RA.icon(t.icon, 'big')}<div><h3>${RA.esc(t.title)}</h3><p>${RA.esc(t.body)}</p></div></div>`;
    }).join('');
  }

  function renderNow() {
    const c = data.current, w = RA.wx(c.weather_code), s = data.stats;
    return `<div class="card"><div class="now">
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        ${RA.icon(w.icon, 'wx-ic')}
        <div><div class="temp">${Math.round(c.temperature_2m)}°C</div><div class="muted">${RA.esc(RA.t(w.key))} · ${RA.esc(RA.t('wx.feels', { t: Math.round(c.apparent_temperature) }))}</div></div>
      </div>
      <div class="facts">
        <div class="fact"><small>${RA.icon('drop')} ${RA.esc(RA.t('wx.humidity'))}</small><b>${Math.round(c.relative_humidity_2m)}%</b></div>
        <div class="fact"><small>${RA.icon('wind')} ${RA.esc(RA.t('wx.wind'))}</small><b>${Math.round(c.wind_speed_10m)} km/h</b></div>
        <div class="fact"><small>${RA.icon('rain')} ${RA.esc(RA.t('wx.rain3'))}</small><b>${s ? Math.round(s.rainMM) : '–'} mm</b></div>
        <div class="fact"><small>${RA.icon('thermo')} ${RA.esc(RA.t('wx.range3'))}</small><b>${s ? Math.round(s.minT) + '–' + Math.round(s.maxT) : '–'}°C</b></div>
      </div></div></div>`;
  }

  function renderDays() {
    const d = data.daily;
    return `<div class="days">${d.time.map((day, i) => {
      const w = RA.wx(d.weather_code[i]);
      const rain = d.precipitation_sum[i] || 0;
      return `<div class="day ${rain >= 5 ? 'wet' : ''}"><b>${RA.esc(RA.fmtDay(day))}</b><div>${RA.icon(w.icon)}</div>
        <div><b>${Math.round(d.temperature_2m_max[i])}°</b> <span class="muted">${Math.round(d.temperature_2m_min[i])}°</span></div>
        <div class="small muted">${RA.icon('drop')} ${rain.toFixed(rain >= 10 ? 0 : 1)} mm</div></div>`;
    }).join('')}</div>`;
  }

  function renderRisks() {
    const mine = RA.store.get('crops', []);
    const chips = [['all', RA.t('wx.all')], ...(mine.length ? [['mine', RA.t('crops.mine')]] : []), ...RA.kb.crops.map((c) => [c.key, RA.tx(c.name)])]
      .map(([k, label]) => `<button class="chip-btn" data-f="${k}" aria-pressed="${cropFilter === k}">${RA.esc(label)}</button>`).join('');
    let rows = data.risks.filter((r) => cropFilter === 'all' || (cropFilter === 'mine' ? mine.includes(r.crop) : r.crop === cropFilter));
    rows = rows.sort((a, b) => sevOrder[a.level] - sevOrder[b.level]);
    const s = data.stats;
    const facts = s ? RA.t('wx.facts', { t: Math.round(s.avgT), h: Math.round(s.avgRH), r: Math.round(s.rainMM) }) : '';
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${chips}</div>
      <p class="muted small">${RA.esc(facts)}</p>
      ${rows.map((r) => `<div class="risk-row">
        <div><a href="#" data-prob="${r.problem}">${RA.esc(RA.probName(r.problem))}</a> <span class="muted small">· ${RA.esc(RA.cropName(r.crop))}</span></div>
        <span class="badge ${r.level}">${RA.esc(RA.t('level.' + r.level))}</span>
        <p class="why">${r.level !== 'low' && r.met.length ? RA.esc(r.met.map((c) => RA.t('cond.' + c)).join(' · ')) : RA.esc(RA.t('wx.nocond'))}</p></div>`).join('')}
      <p class="muted small" style="margin-top:12px">${RA.icon('info')} ${RA.esc(RA.t('wx.risknote'))}</p>`;
  }

  function renderSpray() {
    const map = new Map(spray.hours.map((h) => [h.time, h]));
    const startDay = spray.hours[0].time.slice(0, 10);
    const days = [startDay, new Date(Date.parse(startDay + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10)];
    const bars = days.map((day) => {
      let cells = '';
      for (let h = 0; h < 24; h++) {
        const key = `${day}T${String(h).padStart(2, '0')}:00`;
        const x = map.get(key);
        const label = x ? `${h}:00 – ${RA.t('spray.' + x.verdict)}` : '';
        cells += `<i class="${x ? x.verdict : 'past'}" title="${RA.esc(label)}"></i>`;
      }
      return `<div class="spray-day">${RA.esc(RA.fmtDay(day))}</div><div class="spray-bar" role="img" aria-label="${RA.esc(RA.t('spray.title'))}">${cells}</div>
        <div class="spray-ticks"><span>0:00</span><span>3:00</span><span>6:00</span><span>9:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div>`;
    }).join('');
    const best = spray.windows.length
      ? `<ul class="sec-list treat">${spray.windows.map((w) => `<li><b>${RA.esc(RA.fmtDay(w.from.slice(0, 10)))}, ${RA.esc(w.from.slice(11, 16))} – ${RA.esc(String(Number(w.to.slice(11, 13)) + 1).padStart(2, '0'))}:00</b> (${RA.esc(RA.t('spray.hrs', { n: w.hours }))})</li>`).join('')}</ul>`
      : `<div class="notice">${RA.esc(RA.t('spray.none'))}</div>`;
    return `<p class="muted">${RA.esc(RA.t('spray.sub'))}</p>
      <h3>${RA.esc(RA.t('spray.best'))}</h3>${best}${bars}
      <div class="legend" style="margin-top:10px"><span><i style="background:var(--leaf)"></i>${RA.esc(RA.t('spray.good'))}</span><span><i style="background:var(--amber)"></i>${RA.esc(RA.t('spray.ok'))}</span><span><i style="background:var(--brick)"></i>${RA.esc(RA.t('spray.avoid'))}</span><span><i style="background:#cdbf9f"></i>${RA.esc(RA.t('spray.night'))}</span></div>
      <p class="muted small" style="margin-top:10px">${RA.esc(RA.t('spray.rule'))}</p>`;
  }

  function render() {
    if (!data) return load();
    const loc = RA.getLoc();
    root.innerHTML = `
      <p class="muted small" style="margin:0 0 14px">${RA.icon('pin')} ${RA.esc(loc.name)} · ${RA.esc(RA.t('wx.updated', { t: RA.fmtDate(data.fetchedAt, { hour: 'numeric', minute: '2-digit' }) }))} · <a href="#" id="chg">${RA.esc(RA.t('loc.change'))}</a></p>
      <h2 style="font-size:1.3rem">${RA.esc(RA.t('wx.alerts'))}</h2>${renderAlerts()}
      <div class="section" style="padding:18px 0 6px">${renderNow()}</div>
      <h2 style="font-size:1.3rem;margin-top:18px">${RA.esc(RA.t('wx.week'))}</h2>${renderDays()}
      <div class="grid g2" style="margin-top:26px;align-items:start">
        <div class="card"><h2 style="font-size:1.3rem">${RA.icon('leaf')} ${RA.esc(RA.t('wx.risks'))}</h2><div id="risks">${renderRisks()}</div></div>
        <div class="card green"><h2 style="font-size:1.3rem">${RA.icon('spray')} ${RA.esc(RA.t('spray.title'))}</h2>${renderSpray()}</div>
      </div>
      <p class="muted small" style="margin-top:22px">${RA.esc(RA.t('wx.source'))}</p>`;
    document.getElementById('chg').onclick = (e) => { e.preventDefault(); RA.locationModal(); };
    root.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { cropFilter = b.dataset.f; document.getElementById('risks').innerHTML = renderRisks(); bindRisks(); }; });
    bindRisks();
  }
  function bindRisks() {
    root.querySelectorAll('[data-prob]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); RA.showProblem(a.dataset.prob); }; });
    root.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { cropFilter = b.dataset.f; document.getElementById('risks').innerHTML = renderRisks(); bindRisks(); }; });
  }

  load();
  RA.on('loc', () => { data = null; load(); });
  RA.on('lang', () => { if (data) render(); });
});
