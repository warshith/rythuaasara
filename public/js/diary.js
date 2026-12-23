// My Field: a diary of scans and sprays per plot, with follow-up reminders,
// plus today's spray timing advice from the live forecast.
RA.start(async () => {
  const $ = (s) => document.getElementById(s);
  let items = [], plot = 'all';

  async function loadSpray() {
    const loc = RA.getLoc();
    const box = $('sprayBox');
    if (!loc) {
      box.innerHTML = `<p>${RA.esc(RA.t('dia.spray.needloc'))}</p><button class="btn" id="setLoc">${RA.esc(RA.t('loc.set'))}</button>`;
      $('setLoc').onclick = () => RA.locationModal();
      return;
    }
    box.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    try {
      const s = await RA.api(`/spray?lat=${loc.lat}&lng=${loc.lng}`);
      const nowHour = s.hours[0];
      const verdict = nowHour.verdict;
      // is spraying fine right now?
      const nowText = verdict === 'good' ? 'dia.spray.now.good' : verdict === 'ok' ? 'dia.spray.now.ok' : verdict === 'night' ? 'dia.spray.now.night' : 'dia.spray.now.avoid';
      const cls = verdict === 'good' ? 'ok' : verdict === 'avoid' ? 'err' : '';
      const next = s.windows[0];
      box.innerHTML = `<div class="notice ${cls}" style="margin-bottom:12px"><b>${RA.esc(RA.t(nowText))}</b></div>
        ${next ? `<p style="margin:0 0 6px">${RA.esc(RA.t('dia.spray.next'))}</p><p style="font-size:1.15rem;margin:0 0 10px"><b>${RA.esc(RA.fmtDay(next.from.slice(0, 10)))}, ${RA.esc(next.from.slice(11, 16))} – ${String(Number(next.to.slice(11, 13)) + 1).padStart(2, '0')}:00</b></p>` : `<p>${RA.esc(RA.t('spray.none'))}</p>`}
        <p class="small muted" style="margin:0 0 10px">${RA.esc(RA.t('spray.rule'))}</p>
        <a href="/weather" class="btn ghost small">${RA.esc(RA.t('dia.spray.more'))} ${RA.icon('arrow')}</a>`;
    } catch (e) { box.innerHTML = `<div class="notice err">${RA.esc(e.message)}</div>`; }
  }

  async function load() {
    try { items = (await RA.api('/diary')).items; } catch (e) { RA.toast(e.message, 'err'); }
    render();
  }

  function render() {
    const plots = [...new Set(items.map((i) => i.plot))];
    if (plot !== 'all' && !plots.includes(plot)) plot = 'all';
    $('plotChips').innerHTML = plots.length > 1
      ? [['all', RA.t('dia.allplots')], ...plots.map((p) => [p, p])].map(([k, l]) => `<button class="chip-btn" data-p="${RA.esc(k)}" aria-pressed="${plot === k}">${RA.esc(l)}</button>`).join('') : '';
    $('plotChips').querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { plot = b.dataset.p; render(); }; });

    const list = items.filter((i) => plot === 'all' || i.plot === plot);
    if (!list.length) {
      $('list').innerHTML = `<div class="empty">${RA.icon('book')}<p>${RA.esc(RA.t('dia.empty'))}</p></div>`;
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    $('list').innerHTML = list.map((i) => {
      const d = new Date(i.date + 'T12:00:00');
      const due = i.followup && !i.done;
      const overdue = due && i.followup < today;
      return `<div class="entry ${i.done ? 'done' : ''}">
        <div class="when"><b>${d.getDate()}</b><small>${RA.esc(RA.fmtDate(d, { month: 'short' }))}</small></div>
        <div>
          <b>${RA.esc(i.plot)}</b> <span class="chip" style="padding:1px 9px">${RA.esc(RA.cropName(i.crop))}</span> <span class="badge info">${RA.esc(RA.t('dia.k.' + i.kind))}</span><br>
          ${i.problem ? `<a href="#" data-prob="${i.problem}">${RA.esc(RA.probName(i.problem))}</a>` : ''}
          ${i.product ? `<div class="small">${RA.icon('spray')} ${RA.esc(i.product)}</div>` : ''}
          ${i.note ? `<div class="small muted">${RA.esc(i.note)}</div>` : ''}
          ${i.followup ? `<div class="small" style="margin-top:4px;${overdue ? 'color:var(--brick);font-weight:600' : ''}">${RA.icon('calendar')} ${RA.esc(RA.t('dia.followup', { date: RA.fmtDate(i.followup) }))}${i.done ? ' ✓' : ''}</div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${i.followup ? `<button class="btn small ${i.done ? 'ghost' : ''}" data-done="${i.id}" data-val="${i.done ? 0 : 1}">${RA.esc(RA.t(i.done ? 'dia.undo' : 'dia.done'))}</button>` : ''}
          <button class="btn small danger" data-del="${i.id}" aria-label="${RA.esc(RA.t('delete'))}">${RA.icon('trash')}</button>
        </div></div>`;
    }).join('');
    $('list').querySelectorAll('[data-prob]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); RA.showProblem(a.dataset.prob); }; });
    $('list').querySelectorAll('[data-done]').forEach((b) => {
      b.onclick = async () => { try { await RA.api('/diary/' + b.dataset.done, { method: 'PATCH', body: { done: b.dataset.val === '1' } }); load(); RA.refreshBadge(); } catch (e) { RA.toast(e.message, 'err'); } };
    });
    $('list').querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm(RA.t('dia.confirmdel'))) return;
        try { await RA.api('/diary/' + b.dataset.del, { method: 'DELETE' }); load(); RA.refreshBadge(); } catch (e) { RA.toast(e.message, 'err'); }
      };
    });
  }

  $('addBtn').innerHTML = `${RA.icon('plus')} ${RA.esc(RA.t('dia.add'))}`;
  $('addBtn').onclick = () => RA.diaryModal({ kind: 'spray', onDone: () => { load(); RA.refreshBadge(); } });

  loadSpray(); await load();
  RA.on('lang', () => { $('addBtn').innerHTML = `${RA.icon('plus')} ${RA.esc(RA.t('dia.add'))}`; loadSpray(); render(); });
  RA.on('loc', loadSpray);
});
