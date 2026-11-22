/* Jazz natalizio generato dal browser (Web Audio): nessun file audio, nessun diritto d'autore.
   Melodia: "Jingle Bells" (brano di pubblico dominio) in versione swing con piano elettrico, contrabbasso e spazzole. */
(() => {
  const B = 60 / 94, SW = B * 2 / 3, mtof = m => 440 * 2 ** ((m - 69) / 12);
  const CH = {
    C: { v: [52, 55, 59, 64], b: 36, s: [67, 71, 72, 74, 76, 79] }, Am: { v: [55, 60, 64, 67], b: 33, s: [69, 72, 74, 76, 79, 81] },
    D7: { v: [54, 60, 64, 69], b: 38, s: [69, 72, 74, 78, 81] }, Dm: { v: [53, 57, 60, 64], b: 38, s: [69, 72, 74, 76, 77, 81] },
    G7: { v: [53, 59, 62, 65], b: 43, s: [67, 71, 74, 77, 79, 83] }, F: { v: [52, 57, 60, 64], b: 41, s: [69, 72, 76, 77, 79, 81] },
    Em: { v: [55, 59, 62, 67], b: 40, s: [67, 71, 74, 76, 79, 83] }, A7: { v: [55, 61, 64, 67], b: 33, s: [69, 73, 76, 79, 81] } };
  const SEQ = ['C', 'C', 'Am', 'D7', 'Dm', 'G7', 'C', 'A7', 'F', 'F', 'F', 'Em', 'Dm', 'G7', 'Dm', 'G7'];
  const MEL = [[[64, 0, 1], [64, 1, 1], [64, 2, 2]], [[64, 0, 1], [64, 1, 1], [64, 2, 2]], [[64, 0, 1], [67, 1, 1], [60, 2, 1.5], [62, 3.5, .5]], [[64, 0, 4]],
    [[65, 0, 1], [65, 1, 1], [65, 2, 1.5], [65, 3.5, .5]], [[65, 0, 1], [64, 1, 1], [64, 2, 1], [64, 3, .5], [64, 3.5, .5]], [[64, 0, 1], [62, 1, 1], [62, 2, 1], [64, 3, 1]], [[62, 0, 2], [67, 2, 2]]];
  let ac, bus, master, noise, crack, timer, nextT, beat = 0, si = 2, playing = false, btn = null;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(), dry = ac.createGain(), wet = ac.createGain(), rv = ac.createConvolver();
    master = ac.createGain(); master.gain.value = 0; bus = ac.createGain(); dry.gain.value = .85; wet.gain.value = .3;
    const len = ac.sampleRate * 2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
    rv.buffer = ir; bus.connect(dry); bus.connect(rv); rv.connect(wet); dry.connect(comp); wet.connect(comp); comp.connect(master); master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    crack = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const cd = crack.getChannelData(0); for (let i = 0; i < 28; i++) cd[Math.random() * cd.length | 0] = (Math.random() - .5) * 1.6;
  }
  function tone(f, t, a, d, pk, type, lp) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    let n = o; if (lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; o.connect(l); n = l; }
    n.connect(g); g.connect(bus); o.start(t); o.stop(t + a + d + .05);
  }
  function nz(t, d, type, f, pk) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(pk, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .8); s.stop(t + d + .02);
  }
  const ep = (m, t, d, v) => { const f = mtof(m); tone(f, t, .006, d, .05 * v, 'sine'); tone(f * 2, t, .004, d * .5, .018 * v, 'sine'); tone(f * 4.01, t, .002, .12, .006 * v, 'sine'); };
  const vib = (m, t, d) => { const f = mtof(m + 12); tone(f, t, .004, Math.max(d * 1.5, .5), .075, 'sine'); tone(f * 4, t, .002, .25, .012, 'sine'); };
  const chord = (c, t, d, v) => c.v.forEach((m, i) => ep(m, t + i * .012 + Math.random() * .008, d, v));

  function play(n, t) {
    const bi = n % 4, bar = Math.floor(n / 4) % 8, idx = bar * 2 + (bi >> 1), c = CH[SEQ[idx]], nx = CH[SEQ[(idx + 1) % 16]], lp = Math.floor(n / 32);
    nz(t, .09, 'highpass', 7000, .022);
    if (bi % 2) { nz(t + SW, .09, 'highpass', 7000, .016); nz(t, .11, 'bandpass', 3200, .02); }
    tone(mtof(bi % 2 ? nx.b + (Math.random() < .5 ? -1 : 1) : c.b), t, .012, .5, .2, 'triangle', 520);
    if (bi === 0) chord(c, t, 1.4, 1); else if (bi === 1) chord(c, t + SW, .7, .7); else if (bi === 2) chord(c, t, 1, .8); else if (Math.random() < .4) chord(c, t + SW, .6, .6);
    if (bi === 0 && bar % 4 === 0) for (let i = 0; i < 4; i++) nz(t + i * .06, .22, 'highpass', 6500, .035);
    if (bi) return;
    if (lp % 2 === 0) MEL[bar].forEach(([m, s, d]) => vib(m, t + (s % 1 ? Math.floor(s) + 2 / 3 : s) * B + Math.random() * .01, d * B * .9));
    else for (let k = 0; k < 8; k++) { const pos = k % 2 ? (k >> 1) + 2 / 3 : k / 2, sc = CH[SEQ[bar * 2 + (pos < 2 ? 0 : 1)]].s;
      if (Math.random() < .62) { si = Math.max(0, Math.min(sc.length - 1, si + ((Math.random() * 5 | 0) - 2))); vib(sc[si] - 12, t + pos * B, B * .45); } }
  }
  function tick() { if (nextT < ac.currentTime) nextT = ac.currentTime + .05; while (nextT < ac.currentTime + .35) { play(beat++, nextT); nextT += B; } }

  function sStart() {
    if (!ac) init(); ac.resume(); const t = ac.currentTime;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(.5, t + 2);
    const cs = ac.createBufferSource(), hp = ac.createBiquadFilter(), cg = ac.createGain(); cs.buffer = crack; cs.loop = true; hp.type = 'highpass'; hp.frequency.value = 900; cg.gain.value = .05;
    cs.connect(hp); hp.connect(cg); cg.connect(master); cs.start(); sStart.cs = cs;
    nextT = t + .15; timer = setInterval(tick, 90); playing = true; ui();
  }
  function sStop() {
    if (!playing) return; playing = false; clearInterval(timer); const t = ac.currentTime, cs = sStart.cs;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + .8);
    setTimeout(() => { try { cs.stop(); } catch {} if (!playing) ac.suspend(); }, 900); ui();
  }
  /* ---------- Musica vera da YouTube (lettore incorporato, non visibile), con ripiego sul jazz sintetico ---------- */
  const YT_ID = '5Cd5-S4zUBk'; // <-- per cambiare brano incolla qui l'ID del video YouTube (la parte dopo "v=" o dopo "youtu.be/")
  let yt = null, ytReady = false, ytFailed = false, ytPlaying = false, silent = false, box = null, want = false, tries = 0, resume = false;
  const audible = () => playing || (ytPlaying && !silent), EV = ['pointerdown', 'touchend', 'keydown', 'click'];
  function ui() {
    if (!btn) return;
    btn.classList.toggle('on', audible()); btn.setAttribute('aria-pressed', audible());
    btn.setAttribute('aria-label', audible() ? 'Metti in pausa la musica' : 'Ascolta jazz natalizio');
  }
  function loadYT() { return new Promise((ok, no) => { if (window.YT && YT.Player) return ok(); const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no; window.onYouTubeIframeAPIReady = ok; document.head.append(s); setTimeout(() => no(new Error('timeout')), 9000); }); }
  function fail() {
    if (ytFailed) return; ytFailed = true; box?.remove(); box = null; try { yt?.destroy(); } catch {} yt = null; ytPlaying = false; silent = false;
    if (want && store.get('cl-music') !== '0') sStart(); ui();
  }
  function ytInit() {
    if (yt || ytFailed) return; if (!YT_ID) return fail();
    box = Object.assign(document.createElement('div'), { className: 'xyt', innerHTML: '<div id="xyp"></div>' }); box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    const off = () => store.get('cl-music') === '0';
    loadYT().then(() => { yt = new YT.Player('xyp', { width: 200, height: 200, videoId: YT_ID, host: 'https://www.youtube-nocookie.com',
      playerVars: { autoplay: off() ? 0 : 1, playsinline: 1, rel: 0, loop: 1, playlist: YT_ID, controls: 0, disablekb: 1, origin: location.protocol.startsWith('http') ? location.origin : undefined },
      events: { onReady: () => { ytReady = true; yt.setVolume(55); if (want) return request(); if (off()) return; yt.playVideo();
          /* se il browser blocca l'audio, parte comunque muto e si attiva al primo tocco */
          setTimeout(() => { if (yt && !ytPlaying && !ytFailed && !off()) { silent = true; yt.mute(); yt.playVideo(); } }, 1800); },
        onStateChange: e => { ytPlaying = e.data === 1; ui(); }, onError: fail } }); }).catch(fail);
    ui();
  }
  function request() {
    want = true;
    if (ytFailed || !YT_ID) sStart(); else if (yt && ytReady) { silent = false; yt.unMute(); yt.setVolume(55); yt.playVideo(); }
    ui();
  }
  function pauseAll() { want = false; try { yt?.pauseVideo(); } catch {} sStop(); ui(); }
  /* Il browser vieta l'audio prima di un gesto dell'utente: il primo tocco, clic o tasto in qualsiasi punto della pagina lo attiva */
  const gesture = e => { if (e.target.closest?.('.xm') || store.get('cl-music') === '0' || audible()) return; request(); if (++tries >= 3) EV.forEach(t => removeEventListener(t, gesture, true)); };
  const vis = () => { if (document.hidden) { if (ytPlaying) { try { yt.pauseVideo(); resume = true; } catch {} } if (ac && playing) ac.suspend(); }
    else { if (resume) { resume = false; try { yt.playVideo(); } catch {} } if (ac && playing) ac.resume(); } };

  window.XM = {
    mount() {
      if (btn) return;
      btn = Object.assign(document.createElement('button'), { className: 'xm', innerHTML: '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ico" aria-hidden="true">🎷</span><span class="lbl">Jazz natalizio</span>' });
      btn.addEventListener('click', () => { if (audible()) { pauseAll(); store.set('cl-music', '0'); } else { store.set('cl-music', '1'); request(); } });
      document.body.append(btn); ui(); btn.classList.add('hint'); setTimeout(() => btn && btn.classList.remove('hint'), 7000);
      document.addEventListener('visibilitychange', vis); tries = 0; EV.forEach(t => addEventListener(t, gesture, { capture: true, passive: true })); ytInit();
    },
    unmount() { pauseAll(); EV.forEach(t => removeEventListener(t, gesture, true)); document.removeEventListener('visibilitychange', vis);
      btn?.remove(); btn = null; box?.remove(); box = null; try { yt?.destroy(); } catch {} yt = null; ytReady = false; ytPlaying = false; silent = false; },
    _test: { play, tick, start: sStart, stop: sStop } };
})();
