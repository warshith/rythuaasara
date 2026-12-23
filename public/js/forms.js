// Two small forms used on several pages:
//   RA.reportModal  - report an outbreak to nearby farmers (map page and scan result)
//   RA.diaryModal   - save something to the field diary (scan result and diary page)
(function () {
  const today = () => new Date().toISOString().slice(0, 10);
  const plusDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

  const cropOptions = (sel) => RA.kb.crops.map((c) => `<option value="${c.key}" ${c.key === sel ? 'selected' : ''}>${RA.esc(RA.cropName(c.key))}</option>`).join('');
  const problemOptions = (crop, sel) => RA.kb.crops.find((c) => c.key === crop).problems
    .map((k) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${RA.esc(RA.probName(k))}</option>`).join('');

  RA.reportModal = async ({ crop, problem, scanId, onDone } = {}) => {
    const loc = await RA.needLoc();
    if (!loc) return;
    crop = crop || RA.kb.crops[0].key;
    const m = RA.modal({
      title: RA.t('rep.title'),
      html: `<p class="muted small">${RA.esc(RA.t('rep.privacy'))}</p>
        <form id="repForm">
          <div class="field"><label class="lbl" for="rCrop">${RA.esc(RA.t('label.crop'))}</label><select id="rCrop" ${scanId ? 'disabled' : ''}>${cropOptions(crop)}</select></div>
          <div class="field"><label class="lbl" for="rProb">${RA.esc(RA.t('label.problem'))}</label><select id="rProb" ${scanId ? 'disabled' : ''}>${problemOptions(crop, problem)}</select></div>
          <div class="field"><label class="lbl" for="rNote">${RA.esc(RA.t('rep.note'))}</label><input id="rNote" type="text" maxlength="200" placeholder="${RA.esc(RA.t('rep.note.ph'))}"></div>
          <p class="small muted">${RA.icon('pin')} ${RA.esc(RA.t('rep.loc', { place: loc.name }))}</p>
          <div id="repErr"></div>
          <button class="btn big" style="width:100%">${RA.esc(RA.t('rep.submit'))}</button>
        </form>`,
    });
    const cropSel = RA.$('#rCrop', m.body), probSel = RA.$('#rProb', m.body);
    cropSel.onchange = () => { probSel.innerHTML = problemOptions(cropSel.value); };
    RA.$('#repForm', m.body).onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.submitter || RA.$('button', e.target);
      btn.disabled = true;
      try {
        await RA.api('/outbreaks', { method: 'POST', body: { crop: cropSel.value, problem: probSel.value, note: RA.$('#rNote', m.body).value.trim(), lat: loc.lat, lng: loc.lng, scanId } });
        m.close();
        RA.toast(RA.t('rep.done'));
        onDone && onDone();
      } catch (err) {
        RA.$('#repErr', m.body).innerHTML = `<div class="notice err" style="margin-bottom:12px">${RA.esc(err.message)}</div>`;
        btn.disabled = false;
      }
    };
  };

  RA.diaryModal = async ({ crop, problem, scanId, kind = 'scan', onDone } = {}) => {
    let plots = [];
    try { plots = [...new Set((await RA.api('/diary')).items.map((i) => i.plot))]; } catch { /* first time */ }
    crop = crop || RA.kb.crops[0].key;
    const m = RA.modal({
      title: RA.t('dia.add'),
      html: `<form id="diaForm">
        <div class="row">
          <div class="field"><label class="lbl" for="dPlot">${RA.esc(RA.t('dia.plot'))}</label><input id="dPlot" type="text" maxlength="40" list="plotList" required placeholder="${RA.esc(RA.t('dia.plot.ph'))}" value="${RA.esc(plots[0] || '')}"><datalist id="plotList">${plots.map((p) => `<option value="${RA.esc(p)}">`).join('')}</datalist></div>
          <div class="field"><label class="lbl" for="dKind">${RA.esc(RA.t('dia.kind'))}</label><select id="dKind"><option value="scan">${RA.esc(RA.t('dia.k.scan'))}</option><option value="spray">${RA.esc(RA.t('dia.k.spray'))}</option><option value="note">${RA.esc(RA.t('dia.k.note'))}</option></select></div>
        </div>
        <div class="row">
          <div class="field"><label class="lbl" for="dCrop">${RA.esc(RA.t('label.crop'))}</label><select id="dCrop" ${scanId ? 'disabled' : ''}>${cropOptions(crop)}</select></div>
          <div class="field"><label class="lbl" for="dProb">${RA.esc(RA.t('label.problem'))}</label><select id="dProb" ${scanId ? 'disabled' : ''}><option value="">${RA.esc(RA.t('dia.noprob'))}</option>${problemOptions(crop, problem)}</select></div>
        </div>
        <div class="row">
          <div class="field"><label class="lbl" for="dDate">${RA.esc(RA.t('dia.date'))}</label><input id="dDate" type="date" required value="${today()}"></div>
          <div class="field"><label class="lbl" for="dFollow">${RA.esc(RA.t('dia.follow'))}</label><input id="dFollow" type="date" value="${kind === 'scan' && problem ? plusDays(7) : ''}"></div>
        </div>
        <div class="field"><label class="lbl" for="dProd">${RA.esc(RA.t('dia.product'))}</label><input id="dProd" type="text" maxlength="80" placeholder="${RA.esc(RA.t('dia.product.ph'))}"></div>
        <div class="field"><label class="lbl" for="dNote">${RA.esc(RA.t('dia.note'))}</label><input id="dNote" type="text" maxlength="300"></div>
        <div id="diaErr"></div>
        <button class="btn big" style="width:100%">${RA.esc(RA.t('save'))}</button></form>`,
    });
    RA.$('#dKind', m.body).value = kind;
    const cropSel = RA.$('#dCrop', m.body), probSel = RA.$('#dProb', m.body);
    cropSel.onchange = () => { probSel.innerHTML = `<option value="">${RA.esc(RA.t('dia.noprob'))}</option>` + problemOptions(cropSel.value); };
    RA.$('#diaForm', m.body).onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.submitter || RA.$('button', e.target);
      btn.disabled = true;
      try {
        await RA.api('/diary', { method: 'POST', body: {
          plot: RA.$('#dPlot', m.body).value.trim(), kind: RA.$('#dKind', m.body).value, crop: cropSel.value, problem: probSel.value || undefined,
          date: RA.$('#dDate', m.body).value, followup: RA.$('#dFollow', m.body).value || undefined,
          product: RA.$('#dProd', m.body).value.trim(), note: RA.$('#dNote', m.body).value.trim(), scanId } });
        m.close();
        RA.toast(RA.t('dia.saved'));
        onDone && onDone();
      } catch (err) {
        RA.$('#diaErr', m.body).innerHTML = `<div class="notice err" style="margin-bottom:12px">${RA.esc(err.message)}</div>`;
        btn.disabled = false;
      }
    };
  };
})();
