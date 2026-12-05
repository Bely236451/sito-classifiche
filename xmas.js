(() => {
  const root = document.documentElement, $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let snow = null, deco = [];

  /* ---------- Neve (canvas leggero, in pausa se la scheda è nascosta) ---------- */
  function startSnow() {
    if (snow) return;
    const cv = Object.assign(document.createElement('canvas'), { id: 'xsnow' }), ctx = cv.getContext('2d');
    cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
    const spr = document.createElement('canvas'); spr.width = spr.height = 32;
    const g = spr.getContext('2d').createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    const sc = spr.getContext('2d'); sc.fillStyle = g; sc.fillRect(0, 0, 32, 32);
    let W, H, dpr, flakes = [], bursts = [], wind = 0, raf = 0, last = 0, lastY = scrollY;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(Math.max(W / 14, 28), 90) * ((navigator.hardwareConcurrency || 4) <= 2 ? .6 : 1));
      flakes = Array.from({ length: n }, () => { const z = Math.random(); return { x: Math.random() * W, y: Math.random() * H, z, r: 2 + z * 5, vy: 18 + z * 42, ph: Math.random() * 6.28, a: .35 + z * .5 }; }); };
    const draw = () => { ctx.clearRect(0, 0, W, H);
      for (const f of flakes) { ctx.globalAlpha = f.a; ctx.drawImage(spr, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); }
      for (const b of bursts) { ctx.globalAlpha = Math.max(b.l, 0); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.28); ctx.fill(); } ctx.globalAlpha = 1; };
    const tick = t => { const dt = Math.min((t - last) / 1000 || .016, .05); last = t; wind *= .94;
      for (const f of flakes) { f.ph += dt * (.6 + f.z); f.x += (Math.sin(f.ph) * 14 + wind * 40) * dt * (.4 + f.z); f.y += f.vy * dt;
        if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; } if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10; }
      bursts = bursts.filter(b => (b.l -= dt * .9) > 0); for (const b of bursts) { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      draw(); raf = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(raf); last = performance.now(); if (!reduce) raf = requestAnimationFrame(tick); else draw(); };
    const onVis = () => document.hidden ? cancelAnimationFrame(raf) : run();
    const onScroll = () => { wind = Math.max(-6, Math.min(6, wind + (scrollY - lastY) * .03)); lastY = scrollY; };
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { size(); run(); }, 150); };
    size(); run();
    addEventListener('resize', onResize); addEventListener('scroll', onScroll, { passive: true }); document.addEventListener('visibilitychange', onVis);
    snow = { burst(x, y) { const cols = ['#fff', '#f0c24b', '#ff6b7d', '#7ee0b0'];
        for (let i = 0; i < 36; i++) { const a = Math.random() * 6.28, s = 80 + Math.random() * 220; bursts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, r: 1.5 + Math.random() * 2.5, l: 1, c: cols[i % 4] }); } if (reduce) draw(); },
      stop() { cancelAnimationFrame(raf); removeEventListener('resize', onResize); removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVis); cv.remove(); } };
  }

  /* ---------- Luci, cappello, neve sul bordo, countdown ---------- */
  function lights() {
    const hero = $('.hero'); if (!hero) return; hero.querySelector('.xlights')?.remove();
    const W = hero.clientWidth, seg = Math.max(90, Math.min(150, W / 4)), cols = ['#ff4d5e', '#f0c24b', '#34d399', '#fff', '#60a5fa'];
    const y = x => 6 + 15 * Math.sin(Math.PI * ((x % seg) / seg));
    let d = `M0 ${y(0).toFixed(1)}`; for (let x = 4; x <= W + 4; x += 4) d += `L${x} ${y(x).toFixed(1)}`;
    let b = ''; for (let x = 18, i = 0; x < W; x += 30, i++) { const yy = y(x), c = cols[i % 5];
      b += `<rect x="${x - 2}" y="${yy}" width="4" height="4" fill="#0b0816"/><circle cx="${x}" cy="${yy + 9}" r="5.5" fill="${c}"/>
        <circle class="h" cx="${x}" cy="${yy + 9}" r="11" fill="${c}" style="animation-delay:${((i * .37) % 2.6).toFixed(2)}s"/>`; }
    const el = Object.assign(document.createElement('div'), { className: 'xlights', innerHTML: `<svg viewBox="0 0 ${W} 54" aria-hidden="true"><path class="w" d="${d}"/>${b}</svg>` });
    hero.append(el);
  }
  const days = d => Math.ceil((d - new Date().setHours(0, 0, 0, 0)) / 864e5);
  function decorate() {
    const hero = $('.hero'), now = new Date(), y = now.getFullYear() - (now.getMonth() === 0 ? 1 : 0); if (!hero) return;
    lights(); addEventListener('resize', onR); deco.push(() => removeEventListener('resize', onR));
    const hat = Object.assign(document.createElement('div'), { className: 'xhat', innerHTML: '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M6 50C8 22 32 4 60 10 56 22 60 38 74 50Z" fill="#d7263d"/><path d="M14 40C20 24 36 12 58 12" fill="none" stroke="#f26a7a" stroke-width="3" stroke-linecap="round" opacity=".6"/><rect x="2" y="44" width="76" height="15" rx="7.5" fill="#fff"/><circle cx="62" cy="10" r="8" fill="#fff"/></svg>' });
    const edge = document.createElement('div'); edge.innerHTML = '<svg class="xedge" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26V14Q40 2 90 12T200 11 310 15 420 8 540 14 660 7 780 13 900 8 1020 14 1120 9 1200 13V26Z" fill="#eaf0ff" fill-opacity=".92"/></svg>';
    const nat = new Date(y, 11, 25), n = days(nat);
    const msg = n > 0 ? `🎄 Mancano <b>${n}</b> ${n === 1 ? 'giorno' : 'giorni'} a Natale` : n === 0 ? '🎅 Buon Natale!' : now.getMonth() === 11 || now.getDate() <= 1 && now.getMonth() === 0 ? '🥂 Buone Feste e buon anno!' : '✨ Buon anno dalla Campetto League';
    const cnt = Object.assign(document.createElement('div'), { className: 'xcount', innerHTML: msg });
    hero.append(hat, edge.firstChild); hero.querySelector('.stats')?.after(cnt);
    const logo = hero.querySelector('img'); logo?.addEventListener('click', burst); deco.push(() => logo?.removeEventListener('click', burst));
    const ft = $('footer'); if (ft) { const g = Object.assign(document.createElement('p'), { className: 'xgreet', textContent: '🎄 Buone Feste da tutta la Campetto League 🎁' }); ft.prepend(g); }
    pause(); scene(); baubles(); advent(); window.XM?.mount();
    deco.push(() => { if ($('.xadvtab')?.getAttribute('aria-selected') === 'true') $('.tab[data-tab=classifica]')?.click();
      document.querySelectorAll('.xlights,.xhat,.xedge,.xcount,.xgreet,.xpause,.xscene,.xb,.xadvtab,#panel-avvento,#xdoor,.xtoast').forEach(e => e.remove()); window.XM?.unmount(); });
  }
  let rt; const onR = () => { clearTimeout(rt); rt = setTimeout(lights, 200); };
  function burst(e) { if (!snow) return; const r = e.currentTarget.getBoundingClientRect(); snow.burst(r.left + r.width / 2, r.top + r.height / 2); }

  /* ---------- Pausa natalizia nel calendario (calcolata dalle date in data.json) ---------- */
  function pause() {
    data().then(d => {
      const ms = (d.calendario || []).flatMap(g => g.partite.map(m => ({ ...m, g: g.giornata }))).concat((d.playoff || []).map(m => ({ ...m, titolo: m.titolo }))).sort((a, b) => a.data.localeCompare(b.data));
      const P = iso => { const [y, m, dd] = iso.split('-').map(Number); return new Date(y, m - 1, dd); };
      for (let i = 0; i < ms.length - 1; i++) { const a = P(ms[i].data), b = P(ms[i + 1].data), nat = new Date(a.getFullYear(), 11, 25);
        if (a < nat && nat < b && (b - a) / 864e5 > 10 && days(b) > 0) {
          const f = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
          const el = Object.assign(document.createElement('div'), { className: 'xpause fade', innerHTML: `<b>🎄 Pausa natalizia</b><small>Ultima partita ${f.format(a)} · si riparte ${f.format(b)}${ms[i + 1].g ? ' con la Giornata ' + ms[i + 1].g : ''}</small>` });
          $('#panel-calendario')?.prepend(el); break; } }
    }).catch(() => {});
  }


  /* ---------- Scena notturna con slitta di Babbo Natale + palline appese ---------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  function scene() {
    const hero = $('.hero'); if (!hero) return;
    let st = ''; for (let i = 0; i < 46; i++) st += `<circle class="st" cx="${rnd(2, 398).toFixed(0)}" cy="${rnd(4, 170).toFixed(0)}" r="${rnd(.4, 1.3).toFixed(1)}" style="animation-delay:${rnd(0, 4).toFixed(1)}s"/>`;
    const pines = (y, n, h, c) => { let o = ''; for (let i = 0; i < n; i++) { const x = rnd(0, 400), hh = rnd(h * .7, h * 1.2), w = hh * .3; o += `<path d="M${x.toFixed(0)} ${(y - hh).toFixed(0)}L${(x + w).toFixed(0)} ${y}L${(x - w).toFixed(0)} ${y}Z" fill="${c}"/>`; } return o; };
    const rd = '<g id="rd" fill="#ffe9a8"><ellipse cx="22" cy="34" rx="13" ry="6"/><path d="M32 30L40 20L46 22L44 28L36 34Z"/><path d="M12 38v14M18 39v14M28 39v14M33 38v12" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/><path d="M40 20L38 10M38 10l-4-3M38 10l3-4M43 21L46 11M46 11l-3-3M46 11l4-3" stroke="#ffe9a8" fill="none" stroke-width="1.6" stroke-linecap="round"/><circle class="nose" cx="46" cy="24" r="2.4" fill="#ff3b4e"/></g>';
    const sl = `<div class="xsleigh"><svg viewBox="0 0 140 58"><defs>${rd}</defs><use href="#rd" x="38"/><use href="#rd" x="-2" y="2"/><path d="M44 26Q60 32 78 34M6 28Q24 31 44 27" stroke="#f0c24b" fill="none" stroke-width=".8"/>
      <path d="M78 36Q80 46 92 46H128Q136 46 138 36L132 34Q130 40 124 40H94Q88 40 84 34Z" fill="#ffe9a8"/><path d="M74 50Q80 52 136 50" stroke="#ffe9a8" fill="none" stroke-width="2" stroke-linecap="round"/>
      <circle cx="94" cy="28" r="8" fill="#ffe9a8"/><circle cx="110" cy="24" r="5" fill="#f3c9a8"/><path d="M104 21Q110 7 118 18L116 22Z" fill="#d7263d"/><path d="M102 36Q106 24 116 26L120 36Z" fill="#d7263d"/></svg></div>`;
    const el = Object.assign(document.createElement('div'), { className: 'xscene', innerHTML: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">${st}
      <circle cx="330" cy="64" r="32" fill="#fff6d6" opacity=".1"/><circle cx="330" cy="64" r="14" fill="#fff6d6"/>
      <g class="l l1"><path d="M0 235Q90 205 200 228T400 215V300H0Z" fill="#2b1a5c"/>${pines(232, 16, 24, '#221550')}</g>
      <g class="l l2"><path d="M0 262Q120 232 240 252T400 245V300H0Z" fill="#1f1248"/>${pines(256, 14, 32, '#170d38')}
        <g transform="translate(290 232)"><rect y="8" width="24" height="15" fill="#3a2150"/><path d="M-3 9L12 -3 27 9Z" fill="#f4f0ff"/><rect class="win" x="9" y="13" width="7" height="7" fill="#ffd36b"/></g></g>
      <g class="l l3"><path d="M0 286Q100 262 220 280T400 270V300H0Z" fill="#150a30"/><path d="M0 286Q100 262 220 280T400 270" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></g></svg>${sl}` });
    hero.prepend(el);
    if (!reduce) { let q = 0; const onS = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; el.style.setProperty('--sy', scrollY); }); };
      addEventListener('scroll', onS, { passive: true }); deco.push(() => removeEventListener('scroll', onS)); }
  }
  function baubles() {
    const hero = $('.hero'); if (!hero) return;
    [[7, 22, '#d7263d'], [21, 32, '#f0c24b'], [34, 20, '#2aa66a'], [67, 24, '#60a5fa'], [80, 34, '#d7263d'], [93, 20, '#f0c24b']].forEach(([x, len, c], i) => {
      hero.append(Object.assign(document.createElement('div'), { className: 'xb', innerHTML: '<i></i>', style: `left:${x}%;--c:${c};--len:${len}px;animation-delay:-${(i * .7).toFixed(1)}s` })); });
  }

  /* ---------- Calendario dell'Avvento: 24 caselle con curiosità calcolate dai dati della lega ---------- */
  const data = () => (data.p ||= fetch('data.json', { cache: 'no-cache' }).then(r => r.json()));
  const P = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const dl = iso => new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }).format(P(iso));
  const E = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function facts(d) {
    const T = d.squadre.map(s => ({ ...s, pt: s.v * 3 + s.p, dr: (s.gf ?? 0) - (s.gs ?? 0) })), sc = [...d.marcatori].sort((a, b) => b.gol - a.gol || tpos(a.squadra) - tpos(b.squadra)), tpos = n => { const i = teams.findIndex(t => t.nome === n); return i < 0 ? 99 : i; };
    const all = (d.calendario || []).flatMap(g => g.partite.map(m => ({ ...m, g: g.giornata }))).sort((a, b) => a.data.localeCompare(b.data));
    const pl = all.filter(m => m.gc != null && m.go != null), nx = all.find(m => m.gc == null), R = T.flatMap(t => (t.rosa || []).map(p => ({ ...p, t: t.nome })));
    const top = (f, mx = 1) => { const v = Math[mx ? 'max' : 'min'](...T.map(f)); return T.filter(t => f(t) === v); }, nm = a => a.map(t => t.nome).join(' e ');
    const gl = m => m.gc + m.go, tot = pl.reduce((a, m) => a + gl(m), 0), fmt = n => n.toFixed(1).replace('.', ','), mx = [...pl].sort((a, b) => gl(b) - gl(a))[0];
    const big = [...pl].sort((a, b) => Math.abs(b.gc - b.go) - Math.abs(a.gc - a.go))[0], gi = {}; pl.forEach(m => gi[m.g] = (gi[m.g] || 0) + gl(m));
    const bestG = Object.entries(gi).sort((a, b) => b[1] - a[1])[0], cnt = {}; R.forEach(p => p.num != null && (cnt[p.num] = (cnt[p.num] || 0) + 1));
    const bn = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0], lead = [...T].sort((a, b) => b.pt - a.pt || b.dr - a.dr)[0], rich = [...T].sort((a, b) => (b.rosa || []).length - (a.rosa || []).length)[0];
    const done = (d.calendario || []).filter(g => g.partite.every(m => m.gc != null)).length, rip = all.find(m => m.data > new Date().getFullYear() + '-12-25');
    const sg = n => (n > 0 ? '+' : '') + n, dr = top(t => t.dr)[0], dd = pl.filter(m => m.gc === m.go).length;
    return [
      ['🥇', 'Capocannoniere', `${sc[0].giocatore} (${sc[0].squadra}) guida i marcatori con ${sc[0].gol} gol.`],
      ['🎯', "All'inseguimento", `${sc[1].giocatore} (${sc[1].squadra}) è secondo con ${sc[1].gol} gol, a ${sc[0].gol - sc[1].gol} dalla vetta.`],
      ['⚔️', 'Miglior attacco', `${nm(top(t => t.gf))}: ${top(t => t.gf)[0].gf} gol fatti.`],
      ['🧤', 'Miglior difesa', `${nm(top(t => t.gs, 0))}: solo ${top(t => t.gs, 0)[0].gs} gol subiti.`],
      ['⚽', 'Media gol', `${fmt(tot / pl.length)} gol a partita: qui si segna tanto!`],
      ['🎆', 'Partita più ricca di gol', `${mx.casa} ${mx.gc}-${mx.go} ${mx.ospite}: ${gl(mx)} gol alla giornata ${mx.g}.`],
      ['💥', 'Vittoria più larga', `${big.casa} ${big.gc}-${big.go} ${big.ospite}: ${Math.abs(big.gc - big.go)} gol di scarto.`],
      ['🏆', 'Più vittorie', `${nm(top(t => t.v))} con ${top(t => t.v)[0].v} vittorie.`],
      ['🥅', 'Gol totali', `${tot} gol in ${pl.length} partite giocate.`],
      ['👕', 'La maglia più diffusa', `Il numero ${bn[0]} compare in ${bn[1]} rose.`],
      ['©️', 'I capitani', R.filter(p => p.capitano).map(p => `${p.nome} (${p.t})`).join(', ') + '.'],
      ['🧤', 'I portieri', R.filter(p => p.portiere).map(p => `${p.nome} (${p.t})`).join(', ') + '.'],
      ['👥', 'La rosa più numerosa', `${rich.nome} con ${(rich.rosa || []).length} giocatori.`],
      ['🧑‍🤝‍🧑', 'Giocatori in lega', `${R.length} giocatori in ${T.length} squadre.`],
      ['👑', 'Il capolista', `${lead.nome} comanda con ${lead.pt} punti.`],
      ['🎅', 'Serve un regalo', `${nm(top(t => t.gs))} ha subito più gol (${top(t => t.gs)[0].gs}): sotto l'albero servono dei guanti!`],
      ['📅', 'Giornate completate', `${done} giornate su ${(d.calendario || []).length} sono già in archivio.`],
      ['⏳', 'Stagione in corso', `Il ${Math.round(pl.length / all.length * 100)}% delle partite di campionato è stato giocato.`],
      ['🔜', 'Prossima partita', nx ? `${nx.casa} – ${nx.ospite}, ${dl(nx.data)}.` : 'Il campionato regolare è concluso!'],
      ['🤝', 'Pareggi', dd ? `${dd} pareggi finora.` : 'Nessun pareggio finora: qui si gioca per vincere!'],
      ['📈', 'Miglior differenza reti', `${dr.nome}: ${sg(dr.dr)}.`],
      ['🧑‍🎤', 'Marcatori', `${sc.length} giocatori in classifica marcatori, di ${new Set(sc.map(p => p.squadra)).size} squadre diverse.`],
      ['🔥', 'Giornata più prolifica', `La giornata ${bestG[0]} con ${bestG[1]} gol.`],
      ['🎄', 'Buon Natale!', `Auguri da tutta la Campetto League!${rip ? ' Si riparte ' + dl(rip.data) + '.' : ''}`]];
  }
  function toast(t) { document.querySelector('.xtoast')?.remove(); const e = Object.assign(document.createElement('div'), { className: 'xtoast', textContent: t }); document.body.append(e); setTimeout(() => e.remove(), 2400); }
  function advent() {
    const nav = $('nav'), main = $('main'); if (!nav || !main) return;
    const tab = document.createElement('button'); tab.className = 'tab xadvtab'; tab.textContent = '🎁 Avvento';
    tab.setAttribute('role', 'tab'); tab.dataset.tab = 'avvento'; tab.setAttribute('aria-selected', 'false'); nav.insertBefore(tab, $('#sbtn'));
    const q = +new URLSearchParams(location.search).get('day'), now = new Date(), mo = q ? 11 : now.getMonth(), dd = q || now.getDate(), open = n => mo === 11 ? dd >= n : mo === 0;
    let seen = []; try { seen = JSON.parse(store.get('cl-adv') || '[]'); } catch {}
    const sub = mo === 11 && dd <= 24 ? `Oggi si apre la casella ${dd}` : mo === 11 || mo === 0 ? 'Tutte le caselle sono aperte' : 'Si comincia il 1° dicembre';
    const pn = Object.assign(document.createElement('section'), { id: 'panel-avvento', className: 'xadv' }); pn.setAttribute('role', 'tabpanel'); pn.hidden = true;
    pn.innerHTML = `<div class="xahead"><svg viewBox="0 0 80 96" class="xtree" aria-hidden="true"><path d="M40 14L62 46H18Z M40 30L68 68H12Z M40 48L74 88H6Z" fill="#1f8a5b"/><rect x="35" y="86" width="10" height="8" fill="#7a4a2a"/>
      <path d="M40 0l3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1z" fill="#f0c24b"/><circle class="tw" cx="36" cy="44" r="3" fill="#ff4d5e"/><circle class="tw" cx="46" cy="60" r="3" fill="#f0c24b" style="animation-delay:.5s"/><circle class="tw" cx="28" cy="72" r="3" fill="#60a5fa" style="animation-delay:1s"/><circle class="tw" cx="52" cy="78" r="3" fill="#ff4d5e" style="animation-delay:1.5s"/></svg>
      <div><h2 class="display">Calendario dell'Avvento</h2><p>Ogni giorno una curiosità sulla lega. ${sub}.</p></div></div><div class="xgrid" id="xgrid"></div>`;
    main.append(pn);
    data().then(d => { let F; try { F = facts(d); } catch { F = []; }
      $('#xgrid').innerHTML = Array.from({ length: 24 }, (_, i) => { const n = i + 1, o = seen.includes(n) && F[i];
        return `<button class="door c${i % 3} ${o ? 'op' : ''} ${open(n) ? '' : 'lk'}" data-n="${n}" aria-label="Casella ${n}"><span class="n">${n}</span><span class="g">${o ? F[i][0] : open(n) ? '' : '🔒'}</span></button>`; }).join('');
      pn.addEventListener('click', e => { const b = e.target.closest('.door'); if (!b) return; const n = +b.dataset.n;
        if (!open(n)) { toast(`Si apre il ${n} dicembre 🎄`); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
        const G = window.CL && window.CL.gag() && window.AVVENTO_GAG && window.AVVENTO_GAG[n], f = G ? ['🎁'] : (F[n - 1] || ['🎁', 'Sorpresa', 'Buone Feste dalla Campetto League!']);
        let dg = $('#xdoor'); if (!dg) { dg = document.createElement('dialog'); dg.id = 'xdoor'; document.body.append(dg); }
        dg.className = G ? 'gag' : '';
        dg.innerHTML = G ? `<small>Giorno ${n}</small><img class="xgimg" src="${E(G.immagine)}" alt="Casella ${n}">${G.testo ? `<p>${E(G.testo)}</p>` : ''}<button class="close">Chiudi</button>`
          : `<div class="xem">${f[0]}</div><small>Giorno ${n}</small><h2 class="display">${E(f[1])}</h2><p>${E(f[2])}</p><button class="close">Chiudi</button>`;
        dg.querySelector('.xgimg')?.addEventListener('error', e => e.target.replaceWith(Object.assign(document.createElement('div'), { className: 'xph', textContent: '🎁 ' + n })));
        dg.showModal();
        if (!seen.includes(n)) { seen.push(n); store.set('cl-adv', JSON.stringify(seen)); b.classList.add('op'); b.querySelector('.g').textContent = f[0]; const r = b.getBoundingClientRect(); snow?.burst(r.left + r.width / 2, r.top + r.height / 2); } }); });
  }

  /* ---------- Attivazione: automatica dal 15 nov al 10 gen, con interruttore nel footer ---------- */
  function on() { root.classList.add('xmas'); startSnow(); decorate(); }
  function off() { root.classList.remove('xmas'); snow?.stop(); snow = null; deco.forEach(f => f()); deco = []; }
  if (root.classList.contains('xmas')) { startSnow(); decorate(); }
})();
