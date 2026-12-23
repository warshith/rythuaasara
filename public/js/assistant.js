// Farmer assistant: speak or type a problem (Telugu or English), get a short answer in the same language.
// Speech-to-text and read-aloud use the browser's own speech features (best in Chrome on Android/desktop).
RA.start(async () => {
  const $ = (s) => document.getElementById(s);
  const history = [];
  let crop = null;
  let ai = null;
  let busy = false;

  const health = await fetch('/api/health').then((r) => r.json()).catch(() => ({}));
  ai = !!health.ai;

  function banner() {
    $('modeBanner').innerHTML = ai ? '' : `<div class="notice" style="margin-bottom:16px"><b>${RA.esc(RA.t('as.basic.t'))}</b><br>${RA.t('as.basic.d')}</div>`;
  }

  /* ---------- chat ---------- */
  function addBubble(role, text, extra = '') {
    const b = document.createElement('div');
    b.className = 'bubble ' + (role === 'user' ? 'me' : 'bot');
    b.innerHTML = `${RA.esc(text)}${extra}`;
    $('chat').appendChild(b);
    $('chat').scrollTop = $('chat').scrollHeight;
    return b;
  }

  function welcome() {
    $('chat').innerHTML = '';
    addBubble('bot', RA.t('as.welcome'));
    $('sugg').innerHTML = ['s1', 's2', 's3'].map((k) => `<button class="chip-btn" type="button" data-q="${RA.esc(RA.t('as.' + k))}">${RA.esc(RA.t('as.' + k))}</button>`).join('');
    $('sugg').querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { $('msg').value = b.dataset.q; send(); }; });
  }

  function chips() {
    $('cropChips').innerHTML = `<span class="muted small" style="align-self:center">${RA.esc(RA.t('as.about'))}</span>` +
      RA.kb.crops.map((c) => `<button type="button" class="chip-btn" data-c="${c.key}" aria-pressed="${crop === c.key}">${RA.esc(RA.tx(c.name))}</button>`).join('');
    $('cropChips').querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { crop = crop === b.dataset.c ? null : b.dataset.c; chips(); }; });
  }

  async function send() {
    const text = $('msg').value.trim();
    if (!text || busy) return;
    busy = true;
    stopListening();
    $('msg').value = '';
    $('sugg').innerHTML = '';
    addBubble('user', text);
    const wait = addBubble('bot', '…');
    try {
      const d = await RA.api('/assistant', { method: 'POST', body: { message: text, lang: RA.lang, crop, history } });
      history.push({ role: 'user', text });
      let reply = d.reply;
      if (d.mode === 'basic') {
        reply = d.problems.length
          ? RA.t('as.basic.reply') + '\n' + d.problems.map((k) => `• ${RA.probName(k)} – ${RA.tx(RA.kb.problems[k].short)}`).join('\n')
          : RA.t('as.basic.none');
      }
      history.push({ role: 'assistant', text: reply });
      const links = `<div class="links">${d.problems.map((k) => `<button type="button" class="chip-btn" data-prob="${k}">${RA.icon('leaf')} ${RA.esc(RA.probName(k))}</button>`).join('')}
        ${d.needsPhoto || !d.problems.length ? `<a class="chip-btn" href="/scan${crop ? '?crop=' + crop : ''}" style="text-decoration:none">${RA.icon('camera')} ${RA.esc(RA.t('as.scan'))}</a>` : ''}
        ${canSpeak() ? `<button type="button" class="chip-btn" data-say>${RA.icon('volume')} ${RA.esc(RA.t('as.listen'))}</button>` : ''}</div>`;
      wait.innerHTML = RA.esc(reply) + links;
      wait.querySelectorAll('[data-prob]').forEach((b) => { b.onclick = () => RA.showProblem(b.dataset.prob); });
      const say = wait.querySelector('[data-say]'); if (say) say.onclick = () => speak(reply);
      if (voiceUsed) speak(reply);
    } catch (e) {
      wait.className = 'bubble bot';
      wait.innerHTML = `<span style="color:var(--brick)">${RA.esc(e.message)}</span>`;
    } finally { busy = false; voiceUsed = false; $('chat').scrollTop = $('chat').scrollHeight; }
  }
  $('form').onsubmit = (e) => { e.preventDefault(); send(); };
  $('msg').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  /* ---------- speech to text ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false, voiceUsed = false;
  function stopListening() { if (rec && listening) { try { rec.stop(); } catch { /* already stopped */ } } }

  $('micBtn').onclick = () => {
    if (!SR) { $('micMsg').textContent = RA.t('as.nomic'); return; }
    if (listening) { stopListening(); return; }
    rec = new SR();
    rec.lang = RA.lang === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = '';
    rec.onstart = () => { listening = true; $('micBtn').classList.add('on'); $('micMsg').textContent = RA.t('as.listening'); };
    rec.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) finalText += ev.results[i][0].transcript; else interim += ev.results[i][0].transcript;
      }
      $('msg').value = (finalText + interim).trim();
    };
    rec.onerror = (ev) => {
      const key = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'as.micdenied' : ev.error === 'no-speech' ? 'as.nospeech' : ev.error === 'network' ? 'as.micnet' : 'as.micfail';
      $('micMsg').textContent = RA.t(key);
    };
    rec.onend = () => {
      listening = false; $('micBtn').classList.remove('on');
      if (finalText.trim()) { $('micMsg').textContent = ''; voiceUsed = true; send(); }
    };
    try { rec.start(); } catch { /* start called twice */ }
  };

  /* ---------- read aloud ---------- */
  let voices = [];
  const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const wantLang = () => (RA.lang === 'te' ? 'te' : 'en');
  const pickVoice = () => voices.find((v) => v.lang.toLowerCase().startsWith(wantLang()));
  function canSpeak() { return !!window.speechSynthesis && (RA.lang !== 'te' || !!pickVoice()); }
  function speak(text) {
    if (!window.speechSynthesis) return;
    const v = pickVoice();
    if (!v && RA.lang === 'te') { RA.toast(RA.t('as.novoice'), 'err'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[•\n]+/g, '. '));
    u.lang = RA.lang === 'te' ? 'te-IN' : 'en-IN';
    if (v) u.voice = v;
    u.rate = 0.92;
    speechSynthesis.speak(u);
  }

  /* ---------- faq ---------- */
  function faq() {
    $('faq').innerHTML = [1, 2, 3, 4, 5, 6].map((i) => `<details class="faq"><summary>${RA.esc(RA.t(`faq${i}.q`))}</summary><p>${RA.esc(RA.t(`faq${i}.a`))}</p></details>`).join('');
  }

  $('trOpen').innerHTML = `${RA.icon('languages')} ${RA.esc(RA.t('tr.title'))}`;
  $('trOpen').onclick = RA.translateModal;

  banner(); chips(); welcome(); faq();
  RA.on('lang', () => { banner(); chips(); welcome(); faq(); history.length = 0; $('trOpen').innerHTML = `${RA.icon('languages')} ${RA.esc(RA.t('tr.title'))}`; });
});
