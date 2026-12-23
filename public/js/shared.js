// Pieces used by more than one page: alert wording and the disease/pest information block.
(function () {
  // Turns a notification from the server into an icon, title and body in the chosen language.
  RA.notifText = (n) => {
    const p = n.params || {};
    const day = p.day ? RA.fmtDay(p.day) : '';
    if (n.kind === 'weather') {
      const icons = { heavy_rain: 'rain', rain: 'rain', heat: 'thermo', wind: 'wind', humid_spell: 'drop', dry_spell: 'sun' };
      return {
        icon: icons[n.code] || 'cloud',
        title: RA.t(`al.${n.code}.t`, { day, v: p.value }),
        body: RA.t(`al.${n.code}.d`, { day, v: p.value }),
      };
    }
    if (n.kind === 'risk') {
      return {
        icon: 'alert',
        title: RA.t('al.risk.t', { problem: RA.probName(p.problem), crop: RA.cropName(p.crop), level: RA.t('level.' + p.level) }),
        body: RA.t('al.risk.d'),
        problem: p.problem,
      };
    }
    if (n.kind === 'outbreak') {
      return {
        icon: 'users',
        title: RA.t('al.out.t', { problem: RA.probName(p.problem), crop: RA.cropName(p.crop), km: p.km }),
        body: RA.t(p.confirmed ? 'al.out.d.c' : 'al.out.d', { n: p.count, km: p.km }),
        problem: p.problem,
      };
    }
    if (n.kind === 'reminder') {
      return {
        icon: 'calendar',
        title: RA.t('al.fu.t', { plot: p.plot }),
        body: RA.t('al.fu.d', { crop: RA.cropName(p.crop), date: RA.fmtDate(p.date) }) + (p.problem ? ' – ' + RA.probName(p.problem) : ''),
      };
    }
    return { icon: 'info', title: n.code, body: '' };
  };

  const list = (items, cls) => `<ul class="sec-list ${cls || ''}">${items.map((i) => `<li>${RA.esc(i)}</li>`).join('')}</ul>`;

  // Full information block for one disease or pest, straight from the knowledge base.
  RA.problemInfo = (key, { headings = true } = {}) => {
    const p = RA.kb.problems[key];
    if (!p) return '';
    const sec = (icon, titleKey, body) => `<div class="card flat" style="margin-top:14px"><h3>${RA.icon(icon)} ${RA.esc(RA.t(titleKey))}</h3>${body}</div>`;
    return `
      ${sec('leaf', 'info.symptoms', list(RA.txList(p.symptoms)))}
      ${sec('info', 'info.causes', list(RA.txList(p.causes)))}
      ${sec('spray', 'info.treatment', list(RA.txList(p.treatment), 'treat') + `<p class="muted small" style="margin:8px 0 0">${RA.esc(RA.t('info.label'))}</p>`)}
      ${sec('shield', 'info.prevention', list(RA.txList(p.prevention), 'prevent'))}`;
  };

  RA.typeLabel = (key) => RA.t(RA.kb.problems[key].type === 'pest' ? 'type.pest' : 'type.disease');

  // A modal showing one problem (used from the weather, map, crops and assistant pages)
  RA.showProblem = (key) => {
    const p = RA.kb.problems[key];
    RA.modal({
      title: RA.probName(key),
      wide: true,
      html: `<p><span class="badge info">${RA.esc(RA.typeLabel(key))}</span> <span class="chip">${RA.esc(RA.cropName(p.crop))}</span></p>
        <p>${RA.esc(RA.tx(p.short))}</p>
        ${RA.problemInfo(key)}
        <p style="margin-top:16px"><a class="btn" href="/scan?crop=${p.crop}">${RA.icon('camera')} ${RA.esc(RA.t('scan.this'))}</a></p>`,
    });
  };
})();
