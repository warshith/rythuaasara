// Crop scan page. The photo is shrunk in the browser (saves mobile data, strips GPS from the photo),
// sent to our server, and the server asks Gemini to pick from the known problems for the chosen crop.
RA.start(async () => {
  const $ = (s) => document.querySelector(s);
  let crop = new URLSearchParams(location.search).get('crop');
  if (!RA.kb.crops.some((c) => c.key === crop)) crop = null;
  let blob = null;        // the shrunken photo
  let busy = false;
  let lastResult = null;

  /* ---- AI connection banner ---- */
  const health = await fetch('/api/health').then((r) => r.json()).catch(() => ({}));
  function renderBanner() {
    $('#aiBanner').innerHTML = health.ai ? '' :
      `<div class="notice err" style="margin-bottom:18px"><b>${RA.esc(RA.t('scan.noai.t'))}</b><br>${RA.t('scan.noai.d')}</div>`;
  }

  /* ---- step 1: crop ---- */
  function renderCrops() {
    $('#cropPick').innerHTML = RA.kb.crops.map((c) => `
      <button type="button" data-crop="${c.key}" aria-pressed="${c.key === crop}">
        <div class="im" style="background-image:url(${RA.cropImg(c.key)})"></div><span>${RA.esc(RA.tx(c.name))}</span></button>`).join('');
    document.querySelectorAll('#cropPick button').forEach((b) => { b.onclick = () => { crop = b.dataset.crop; renderCrops(); updateBtn(); }; });
  }

  function updateBtn() {
    const ok = crop && blob && !busy;
    $('#analyseBtn').disabled = !ok;
    $('#analyseHint').textContent = !crop ? RA.t('scan.hint.crop') : !blob ? RA.t('scan.hint.photo') : '';
  }

  /* ---- step 2: photo ---- */
  async function shrink(file, max = 1280) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { return file; }
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob((b) => res(b || file), 'image/jpeg', 0.86));
  }

  async function takeFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
      RA.toast(RA.t('err.bad_image'), 'err'); return;
    }
    blob = await shrink(file);
    const url = URL.createObjectURL(blob);
    $('#preview').classList.remove('hidden');
    $('#preview').innerHTML = `<div class="preview"><img src="${url}" alt="${RA.esc(RA.t('scan.preview'))}"></div>
      <button class="btn ghost small" id="clearImg" style="margin-top:8px">${RA.icon('trash')} ${RA.esc(RA.t('scan.remove'))}</button>`;
    $('#clearImg').onclick = () => { blob = null; $('#preview').classList.add('hidden'); $('#preview').innerHTML = ''; updateBtn(); };
    $('#dropZone').classList.add('hidden');
    updateBtn();
  }

  const dz = $('#dropZone');
  dz.onclick = () => $('#fileInput').click();
  dz.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#fileInput').click(); } };
  dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
  dz.ondragleave = () => dz.classList.remove('over');
  dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('over'); takeFile(e.dataTransfer.files[0]); };
  $('#pickBtn').onclick = () => $('#fileInput').click();
  $('#camBtn').onclick = () => $('#camInput').click();
  $('#fileInput').onchange = (e) => { takeFile(e.target.files[0]); e.target.value = ''; };
  $('#camInput').onchange = (e) => { takeFile(e.target.files[0]); e.target.value = ''; };

  /* ---- analyse ---- */
  $('#analyseBtn').onclick = async () => {
    if (!crop || !blob || busy) return;
    busy = true; updateBtn();
    $('#result').innerHTML = `<div class="card loading"><div class="spinner"></div><p style="margin:12px 0 0">${RA.esc(RA.t('scan.working'))}</p></div>`;
    $('#result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const form = new FormData();
    form.append('crop', crop);
    form.append('lang', RA.lang);
    form.append('image', blob, 'crop.jpg');
    try {
      lastResult = await RA.api('/scan', { method: 'POST', form });
      renderResult();
      loadRecent();
    } catch (e) {
      lastResult = null;
      const help = e.code === 'ai_not_configured' ? `<br>${RA.t('scan.noai.d')}` : '';
      $('#result').innerHTML = `<div class="notice err"><b>${RA.esc(e.message)}</b>${help}</div>`;
    } finally { busy = false; updateBtn(); }
  };

  /* ---- result ---- */
  function confidenceBlock(conf) {
    const pct = Math.round(conf * 100);
    const lvl = conf >= 0.8 ? 'high' : conf >= 0.6 ? 'medium' : 'low';
    const cls = lvl === 'high' ? '' : lvl === 'medium' ? 'mid' : 'lowc';
    return `<div style="max-width:340px"><div style="display:flex;justify-content:space-between;font-weight:600"><span>${RA.esc(RA.t('scan.conf'))}</span><span>${RA.esc(RA.t('conf.' + lvl))} · ${pct}%</span></div>
      <div class="meter ${cls}" role="img" aria-label="${pct}%"><i style="width:${pct}%"></i></div>
      <p class="muted small" style="margin:4px 0 0">${RA.esc(RA.t('scan.conf.note'))}</p></div>`;
  }

  function renderResult() {
    const r = lastResult;
    if (!r) return;
    const box = $('#result');
    const proto = `<div class="proto" style="margin-top:14px">${RA.esc(RA.t('scan.ai.label'))}</div>`;
    const img = `<img src="${r.image}" alt="${RA.esc(RA.t('scan.preview'))}">`;
    const retake = `<button class="btn ghost" id="again">${RA.icon('camera')} ${RA.esc(RA.t('scan.again'))}</button>`;
    const signs = r.signs.length ? `<h3 style="margin-top:16px">${RA.esc(RA.t('scan.signs'))}</h3>${'<ul class="sec-list">' + r.signs.map((s) => `<li>${RA.esc(s)}</li>`).join('') + '</ul>'}` : '';

    if (r.status === 'detected') {
      const p = RA.kb.problems[r.problem];
      const alt = r.alternatives.length ? `<p class="muted small">${RA.esc(RA.t('scan.alt'))} ${r.alternatives.map((a) => `<a href="#" data-prob="${a.key}">${RA.esc(RA.probName(a.key))}</a>`).join(', ')}</p>` : '';
      box.innerHTML = `<div class="card">
        <div class="result-head">${img}<div style="flex:1;min-width:230px">
          <span class="badge info">${RA.esc(RA.typeLabel(r.problem))}</span> <span class="chip">${RA.esc(RA.cropName(r.crop))}</span>
          <h2 style="margin:8px 0 4px">${RA.esc(RA.probName(r.problem))}</h2>
          <p class="muted" style="margin-bottom:10px">${RA.esc(RA.tx(p.short))}</p>
          ${confidenceBlock(r.confidence)}</div></div>
        ${signs}${alt}
        ${RA.problemInfo(r.problem)}
        ${proto}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
          <button class="btn" id="reportBtn">${RA.icon('users')} ${RA.esc(RA.t('scan.report'))}</button>
          <button class="btn brown" id="diaryBtn">${RA.icon('book')} ${RA.esc(RA.t('scan.save'))}</button>
          ${retake}</div>
        <p class="muted small" style="margin-top:10px">${RA.esc(RA.t('scan.report.help'))}</p></div>`;
      $('#reportBtn').onclick = () => RA.reportModal({ crop: r.crop, problem: r.problem, scanId: r.scanId });
      $('#diaryBtn').onclick = () => RA.diaryModal({ crop: r.crop, problem: r.problem, scanId: r.scanId, kind: 'scan' });
    } else if (r.status === 'healthy') {
      box.innerHTML = `<div class="card"><div class="result-head">${img}<div style="flex:1;min-width:230px">
        <span class="badge healthy">${RA.esc(RA.t('scan.healthy.badge'))}</span>
        <h2 style="margin:8px 0">${RA.esc(RA.t('scan.healthy.t'))}</h2><p>${RA.esc(RA.t('scan.healthy.d'))}</p>${confidenceBlock(r.confidence)}</div></div>${signs}${proto}
        <div style="margin-top:16px">${retake}</div></div>`;
    } else {
      // uncertain, other_problem, not_plant, wrong_crop: say clearly that we could not identify it
      const key = { uncertain: 'unclear', other_problem: 'other', not_plant: 'notplant', wrong_crop: 'wrongcrop' }[r.status] || 'unclear';
      const near = r.status === 'uncertain' && (r.problem || r.alternatives.length)
        ? `<h3 style="margin-top:16px">${RA.esc(RA.t('scan.closest'))}</h3><p class="muted small">${RA.esc(RA.t('scan.closest.note'))}</p>
           <div style="display:flex;gap:8px;flex-wrap:wrap">${[r.problem && { key: r.problem, confidence: r.confidence }, ...r.alternatives].filter(Boolean).map((a) => `<button class="chip-btn" data-prob="${a.key}">${RA.esc(RA.probName(a.key))} · ${Math.round(a.confidence * 100)}%</button>`).join('')}</div>` : '';
      box.innerHTML = `<div class="card"><div class="result-head">${img}<div style="flex:1;min-width:230px">
        <span class="badge moderate">${RA.esc(RA.t('scan.unsure.badge'))}</span>
        <h2 style="margin:8px 0">${RA.esc(RA.t(`scan.${key}.t`))}</h2><p>${RA.esc(RA.t(`scan.${key}.d`))}</p>
        ${r.photoTip ? `<div class="notice">${RA.icon('info')} ${RA.esc(r.photoTip)}</div>` : ''}</div></div>
        ${signs}${near}
        <h3 style="margin-top:16px">${RA.esc(RA.t('scan.tips.t'))}</h3>
        <ul class="tips"><li>${RA.esc(RA.t('scan.tip1'))}</li><li>${RA.esc(RA.t('scan.tip2'))}</li><li>${RA.esc(RA.t('scan.tip3'))}</li><li>${RA.esc(RA.t('scan.tip4'))}</li></ul>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${retake}<a class="btn ghost" href="/assistant">${RA.icon('mic')} ${RA.esc(RA.t('scan.askinstead'))}</a></div>
        <p class="muted small" style="margin-top:10px">${RA.esc(RA.t('scan.officer'))}</p></div>`;
    }
    $('#again') && ($('#again').onclick = () => {
      blob = null; lastResult = null; box.innerHTML = '';
      $('#preview').classList.add('hidden'); $('#preview').innerHTML = ''; $('#dropZone').classList.remove('hidden');
      updateBtn(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    box.querySelectorAll('[data-prob]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); RA.showProblem(a.dataset.prob); }; });
  }

  /* ---- recent scans on this device ---- */
  async function loadRecent() {
    try {
      const d = await RA.api('/scans');
      $('#recent').innerHTML = d.items.length ? d.items.slice(0, 8).map((s) => `
        <button class="card" data-scan="${s.scanId}" style="padding:0;overflow:hidden;text-align:left;font:inherit;cursor:pointer">
          <div style="height:110px;background:var(--straw) center/cover url(${s.image})"></div>
          <div style="padding:10px 12px"><b>${RA.esc(s.problem ? RA.probName(s.problem) : RA.t('scan.st.' + s.status))}</b><br><span class="muted small">${RA.esc(RA.cropName(s.crop))} · ${RA.esc(RA.fmtDate(s.createdAt))}</span></div></button>`).join('')
        : `<p class="muted">${RA.esc(RA.t('scan.recent.none'))}</p>`;
      const byId = Object.fromEntries(d.items.map((s) => [s.scanId, s]));
      document.querySelectorAll('[data-scan]').forEach((b) => { b.onclick = () => { lastResult = byId[b.dataset.scan]; renderResult(); $('#result').scrollIntoView({ behavior: 'smooth' }); }; });
    } catch { /* optional */ }
  }

  renderBanner(); renderCrops(); updateBtn(); loadRecent();
  RA.on('lang', () => { renderBanner(); renderCrops(); updateBtn(); renderResult(); loadRecent(); });
});
