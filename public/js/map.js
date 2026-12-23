// Outbreak map: real reports from farmers only. Pins are shown a little off their true spot.
RA.start(async () => {
  const $ = (s) => document.getElementById(s);
  const DEFAULT = { lat: 16.5, lng: 79.6, zoom: 7 };
  let data = { items: [], nearby: [], radiusKm: 3 };
  let mineList = [];

  const loc0 = RA.getLoc();
  const map = L.map('map', { scrollWheelZoom: true }).setView(loc0 ? [loc0.lat, loc0.lng] : [DEFAULT.lat, DEFAULT.lng], loc0 ? 12 : DEFAULT.zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  let youLayer = L.layerGroup().addTo(map);

  const pinIcon = (status) => L.divIcon({ className: '', html: `<div class="pin ${status}"></div>`, iconSize: [22, 22], iconAnchor: [11, 22], popupAnchor: [0, -20] });

  function fillFilters() {
    const c = $('fCrop'), s = $('fStatus');
    const cv = c.value, sv = s.value;
    c.innerHTML = `<option value="">${RA.esc(RA.t('map.allcrops'))}</option>` + RA.kb.crops.map((x) => `<option value="${x.key}">${RA.esc(RA.tx(x.name))}</option>`).join('');
    s.innerHTML = `<option value="">${RA.esc(RA.t('map.allstatus'))}</option>` + ['reported', 'confirmed', 'resolved'].map((x) => `<option value="${x}">${RA.esc(RA.t('status.' + x))}</option>`).join('');
    c.value = cv; s.value = sv;
    $('reportBtn').innerHTML = `${RA.icon('plus')} ${RA.esc(RA.t('map.report'))}`;
  }

  const filtered = (list) => list.filter((i) => (!$('fCrop').value || i.crop === $('fCrop').value) && (!$('fStatus').value || i.status === $('fStatus').value));

  function popup(i) {
    return `<div style="min-width:180px"><b>${RA.esc(RA.probName(i.problem))}</b><br>${RA.esc(RA.cropName(i.crop))}<br>
      <span class="badge ${i.status}">${RA.esc(RA.t('status.' + i.status))}</span><br>
      <span class="small">${RA.esc(RA.ago(i.reportedAt))} · ${RA.esc(RA.t(i.source === 'scan' ? 'map.src.scan' : 'map.src.manual'))}${i.distanceKm != null ? ' · ' + RA.esc(RA.t('map.away', { km: i.distanceKm })) : ''}</span><br>
      <a href="#" data-info="${i.problem}">${RA.esc(RA.t('map.treat'))}</a></div>`;
  }

  function drawMap() {
    layer.clearLayers();
    filtered(data.items).forEach((i) => {
      L.marker([i.lat, i.lng], { icon: pinIcon(i.status), title: RA.probName(i.problem) }).bindPopup(popup(i)).addTo(layer);
    });
    youLayer.clearLayers();
    const loc = RA.getLoc();
    if (loc) {
      L.circle([loc.lat, loc.lng], { radius: data.radiusKm * 1000, color: '#3b78b8', weight: 2, fillColor: '#3b78b8', fillOpacity: .06, dashArray: '6 6' }).addTo(youLayer);
      L.circleMarker([loc.lat, loc.lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#3b78b8', fillOpacity: 1 }).bindTooltip(RA.t('map.you')).addTo(youLayer);
    }
  }

  function drawNearby() {
    const box = $('nearby');
    const loc = RA.getLoc();
    if (!loc) {
      box.innerHTML = `<p class="muted">${RA.esc(RA.t('map.noloc'))}</p><button class="btn small" id="setLoc">${RA.esc(RA.t('loc.set'))}</button>`;
      $('setLoc').onclick = () => RA.locationModal();
      return;
    }
    const list = filtered(data.nearby);
    box.innerHTML = list.length
      ? list.map((i) => `<div class="case"><span class="dot ${i.status}"></span><div><b>${RA.esc(RA.probName(i.problem))}</b> <span class="muted">· ${RA.esc(RA.cropName(i.crop))}</span><br>
          <span class="small muted">${RA.esc(RA.t('map.away', { km: i.distanceKm }))} · ${RA.esc(RA.ago(i.reportedAt))}</span><br>
          <a href="#" data-info="${i.problem}" class="small">${RA.esc(RA.t('map.treat'))}</a></div></div>`).join('')
      : `<div class="notice ok">${RA.icon('check')} ${RA.esc(RA.t('map.nonearby', { km: data.radiusKm }))}</div>`;
  }

  function drawMine() {
    const active = mineList;
    $('mineCard').hidden = !active.length;
    $('mine').innerHTML = active.map((m) => `<div class="case"><span class="dot ${m.status === 'resolved' ? 'resolved' : 'reported'}"></span><div style="flex:1"><b>${RA.esc(RA.probName(m.problem))}</b><br><span class="small muted">${RA.esc(RA.ago(m.reportedAt))}</span></div>
      ${m.status === 'active' ? `<button class="btn small ghost" data-resolve="${m.id}">${RA.esc(RA.t('map.resolve'))}</button>` : `<span class="badge resolved">${RA.esc(RA.t('status.resolved'))}</span>`}</div>`).join('');
    document.querySelectorAll('[data-resolve]').forEach((b) => {
      b.onclick = async () => { try { await RA.api(`/outbreaks/${b.dataset.resolve}/resolve`, { method: 'POST' }); RA.toast(RA.t('map.resolved')); load(); } catch (e) { RA.toast(e.message, 'err'); } };
    });
  }

  function bindInfo(root) {
    root.querySelectorAll('[data-info]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); RA.showProblem(a.dataset.info); }; });
  }

  function summary() {
    const n = filtered(data.items).length;
    return n;
  }

  function drawAll() {
    drawMap(); drawNearby(); drawMine(); bindInfo(document);
    if (!data.items.length) {
      let el = document.getElementById('emptyNote');
      if (!el) { el = document.createElement('div'); el.id = 'emptyNote'; el.className = 'notice'; el.style.marginBottom = '16px'; document.querySelector('.map-layout').before(el); }
      el.innerHTML = `<b>${RA.esc(RA.t('map.empty.t'))}</b><br>${RA.esc(RA.t('map.empty.d'))}`;
    } else { const el = document.getElementById('emptyNote'); el && el.remove(); }
  }

  async function load() {
    const loc = RA.getLoc();
    try {
      data = await RA.api('/outbreaks' + (loc ? `?lat=${loc.lat}&lng=${loc.lng}` : ''));
      mineList = (await RA.api('/outbreaks/mine')).items;
    } catch (e) { RA.toast(e.message, 'err'); }
    drawAll();
  }

  map.on('popupopen', (e) => bindInfo(e.popup.getElement()));
  $('fCrop').onchange = $('fStatus').onchange = () => drawAll();
  $('reportBtn').onclick = () => RA.reportModal({ onDone: load });

  fillFilters();
  await load();
  RA.on('lang', () => { fillFilters(); drawAll(); });
  RA.on('loc', () => { const l = RA.getLoc(); if (l) map.setView([l.lat, l.lng], 12); load(); });
  setTimeout(() => map.invalidateSize(), 300);
});
