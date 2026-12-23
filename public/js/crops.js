// Crop selection page: pick a crop, see its problems, jump to scan, mark it as "my crop".
RA.start(async () => {
  let selected = new URLSearchParams(location.search).get('crop');
  if (!RA.kb.crops.some((c) => c.key === selected)) selected = null;

  const mine = () => RA.store.get('crops', []);

  function renderGrid() {
    document.getElementById('cropGrid').innerHTML = RA.kb.crops.map((c) => `
      <button class="card crop-card ${c.key === selected ? 'selected' : ''}" data-crop="${c.key}" style="text-align:left;font:inherit;cursor:pointer;padding:0" aria-pressed="${c.key === selected}">
        <div class="photo" style="background-image:url(${RA.cropImg(c.key)})"></div>
        <div class="body">
          <h3>${RA.esc(RA.tx(c.name))}</h3>
          <div class="te-name" lang="${RA.lang === 'te' ? 'en' : 'te'}">${RA.esc(RA.lang === 'te' ? c.name.en : c.name.te)}</div>
          ${mine().includes(c.key) ? `<span class="badge healthy" style="align-self:flex-start">${RA.esc(RA.t('crops.mine'))}</span>` : ''}
        </div>
      </button>`).join('');
    document.querySelectorAll('[data-crop]').forEach((b) => {
      b.onclick = () => { selected = b.dataset.crop; history.replaceState(null, '', '?crop=' + selected); renderGrid(); renderDetail(); document.getElementById('detail').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    });
  }

  function renderDetail() {
    const box = document.getElementById('detail');
    if (!selected) { box.innerHTML = `<div class="empty">${RA.icon('sprout')}<p>${RA.esc(RA.t('crops.pick'))}</p></div>`; return; }
    const c = RA.kb.crops.find((x) => x.key === selected);
    const isMine = mine().includes(selected);
    box.innerHTML = `
      <div class="card">
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between;align-items:flex-start">
          <div><h2 style="margin-bottom:6px">${RA.esc(RA.tx(c.name))}</h2><p class="muted" style="max-width:600px">${RA.esc(RA.tx(c.blurb))}</p></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <a class="btn" href="/scan?crop=${c.key}">${RA.icon('camera')} ${RA.esc(RA.t('scan.this'))}</a>
            <button class="btn ghost" id="mineBtn" aria-pressed="${isMine}">${RA.icon(isMine ? 'check' : 'plus')} ${RA.esc(RA.t(isMine ? 'crops.mine' : 'crops.addmine'))}</button>
          </div>
        </div>
        <p class="muted small" style="margin:0">${RA.esc(RA.t('crops.minehelp'))}</p>
      </div>
      <h3 style="margin-top:26px">${RA.esc(RA.t('crops.problems'))}</h3>
      <div class="grid g2">
        ${c.problems.map((k) => {
          const p = RA.kb.problems[k];
          return `<button class="card" data-prob="${k}" style="text-align:left;font:inherit;cursor:pointer">
            <span class="badge info">${RA.esc(RA.typeLabel(k))}</span>
            <h3 style="margin:8px 0 4px">${RA.esc(RA.probName(k))}</h3>
            <p class="muted" style="margin:0">${RA.esc(RA.tx(p.short))}</p>
            <span style="color:var(--leaf-dark);font-weight:600;display:inline-block;margin-top:10px">${RA.esc(RA.t('crops.learn'))} ${RA.icon('arrow')}</span>
          </button>`;
        }).join('')}
      </div>`;
    document.getElementById('mineBtn').onclick = () => {
      const list = mine();
      const next = isMine ? list.filter((k) => k !== selected) : [...list, selected];
      RA.store.set('crops', next);
      RA.toast(RA.t(isMine ? 'crops.removed' : 'crops.added', { crop: RA.cropName(selected) }));
      renderGrid(); renderDetail(); RA.refreshBadge();
    };
    box.querySelectorAll('[data-prob]').forEach((b) => { b.onclick = () => RA.showProblem(b.dataset.prob); });
  }

  renderGrid(); renderDetail();
  RA.on('lang', () => { renderGrid(); renderDetail(); });
});
