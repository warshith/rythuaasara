// Home page: hero photo, "today in your area" strip, crop cards.
RA.start(async () => {
  document.getElementById('hero').style.setProperty('--hero-img', 'url(/img/hero.jpg)');
  document.getElementById('picField').style.backgroundImage = 'url(/img/field.jpg)';

  function renderCrops() {
    const grid = document.getElementById('cropGrid');
    grid.innerHTML = RA.kb.crops.map((c) => `
      <a class="card crop-card" href="/scan?crop=${c.key}">
        <div class="photo" style="background-image:url(${RA.cropImg(c.key)})"></div>
        <div class="body">
          <h3>${RA.esc(RA.tx(c.name))}</h3>
          <div class="te-name" lang="${RA.lang === 'te' ? 'en' : 'te'}">${RA.esc(RA.lang === 'te' ? c.name.en : c.name.te)}</div>
          <ul>${c.problems.map((p) => `<li>${RA.esc(RA.probName(p))}</li>`).join('')}</ul>
        </div>
      </a>`).join('');
  }

  async function renderStrip() {
    const strip = document.getElementById('strip');
    const loc = RA.getLoc();
    if (!loc) {
      strip.innerHTML = `<div class="item"><span>${RA.icon('pin')}</span><div><b>${RA.esc(RA.t('home.noloc.t'))}</b><span class="muted">${RA.esc(RA.t('home.noloc.d'))}</span><br><button class="btn small" id="setLoc" style="margin-top:8px">${RA.esc(RA.t('loc.set'))}</button></div></div>`;
      document.getElementById('setLoc').onclick = () => RA.locationModal();
      return;
    }
    strip.innerHTML = `<div class="loading" style="width:100%"><div class="spinner"></div></div>`;
    try {
      const crops = RA.store.get('crops', []).join(',');
      const d = await RA.api(`/notifications?lat=${loc.lat}&lng=${loc.lng}&crops=${crops}`);
      const top = d.items.filter((i) => i.severity !== 'low' && i.kind !== 'reminder').slice(0, 3);
      const cards = top.map((n) => {
        const txt = RA.notifText(n);
        return `<a class="item ${n.severity}" href="${n.kind === 'outbreak' ? '/map' : '/notifications'}"><span>${RA.icon(txt.icon)}</span><div><b>${RA.esc(txt.title)}</b><span class="muted small">${RA.esc(txt.body)}</span></div></a>`;
      });
      if (!top.length) {
        cards.push(`<a class="item ok" href="/weather"><span>${RA.icon('check')}</span><div><b>${RA.esc(RA.t('home.calm.t'))}</b><span class="muted small">${RA.esc(RA.t('home.calm.d', { place: loc.name }))}</span></div></a>`);
      }
      if (d.weatherOk === false) {
        cards.push(`<div class="item moderate"><span>${RA.icon('alert')}</span><div><b>${RA.esc(RA.t('err.weather_unavailable'))}</b></div></div>`);
      }
      strip.innerHTML = cards.join('');
    } catch (e) {
      strip.innerHTML = `<div class="item moderate"><span>${RA.icon('alert')}</span><div><b>${RA.esc(e.message)}</b></div></div>`;
    }
  }

  renderCrops();
  renderStrip();
  RA.on('lang', () => { renderCrops(); renderStrip(); });
  RA.on('loc', renderStrip);
});
