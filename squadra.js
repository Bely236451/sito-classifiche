/* Scelta della squadra del cuore all'apertura + password per i Merli FN (gag del calendario dell'Avvento) */
(() => {
  /* ============ IMPOSTAZIONI (puoi modificarle) ============ */
  const SQUADRA_GAG = 'Merli FN';      // la squadra che deve inserire la password (nome identico a quello in data.json)
  const PASSWORD_HASH = 365519847149705; // password "nascosta": non è scritta in chiaro. Per cambiarla: README, sezione "Cambiare la password"
  const TENTATIVI = 3;                 // tentativi totali; finiti, il popup si chiude senza dire nulla
  const TESTI = { scelta: 'Per chi tifi?', sceltaSub: 'Scegli la tua squadra: la ritroverai evidenziata in classifica e nel calendario.', salta: 'Non tifo nessuna',
    pw: "Parola d'ordine", pwSub: 'Solo per i Merli.', entra: 'Entra', annulla: 'Annulla' };
  /* ======================================================== */
  const $ = s => document.querySelector(s), E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const cyrb53 = (str, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); };
  const norm = s => String(s).trim().toLowerCase(), hash = s => cyrb53(norm(s));     // maiuscole e minuscole sono uguali
  const gag = () => store.get('cl-gag') === '1' && fav === SQUADRA_GAG;                 // true = versione gag dell'Avvento
  function mk(id, html) {
    document.getElementById(id)?.remove();
    const dg = Object.assign(document.createElement('dialog'), { id, innerHTML: html }); document.body.append(dg);
    dg.addEventListener('click', e => { if (e.target === dg) e.stopPropagation(); });      // un tocco fuori non chiude il popup
    return dg;
  }
  function pick() {
    const list = [...teams].sort((a, b) => a.nome.localeCompare(b.nome));
    const dg = mk('xpick', `<img class="lg" src="img/logo-lega.png" alt=""><h2 class="display">${TESTI.scelta}</h2><p>${TESTI.sceltaSub}</p>
      <div class="pk">${list.map(t => `<button data-t="${E(t.nome)}"><img src="${t.logo}" alt=""><span>${E(t.nome)}</span></button>`).join('')}</div><button class="skip">${TESTI.salta}</button>`);
    dg.addEventListener('click', e => { const b = e.target.closest('[data-t]'), s = e.target.closest('.skip');
      if (b) { store.set('cl-picked', '1'); dg.close(); setFav(b.dataset.t); } else if (s) dg.close(); });
    dg.addEventListener('close', () => store.set('cl-picked', '1')); dg.showModal();
  }
  function askPassword() {
    if (store.get('cl-gag') === '1') return;
    const t = teams.find(x => x.nome === SQUADRA_GAG); let left = TENTATIVI;
    const dg = mk('xpw', `<img class="big" src="${t ? t.logo : 'img/logo-lega.png'}" alt=""><h2 class="display">${TESTI.pw}</h2><p>${TESTI.pwSub}</p>
      <input id="xpwi" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${E(TESTI.pw)}">
      <div class="pkb"><button class="xgo">${TESTI.entra}</button><button class="skip">${TESTI.annulla}</button></div>`);
    const fin = ok => { store.set('cl-gag', ok ? '1' : 'x'); dg.classList.toggle('ok', ok); setTimeout(() => dg.close(), ok ? 700 : 0); };
    const go = () => { if (hash($('#xpwi').value) === PASSWORD_HASH) return fin(true);
      $('#xpwi').value = ''; dg.classList.remove('xshake'); void dg.offsetWidth; dg.classList.add('xshake'); if (--left <= 0) setTimeout(() => fin(false), 450); };
    dg.addEventListener('click', e => { if (e.target.closest('.xgo')) go(); else if (e.target.closest('.skip')) fin(false); });
    dg.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    dg.addEventListener('close', () => { if (store.get('cl-gag') !== '1') store.set('cl-gag', 'x'); });
    dg.showModal(); $('#xpwi').focus();
  }
  /* quando qualcuno imposta Merli FN come squadra del cuore (anche dopo, dalla scheda squadra) parte la richiesta della password */
  const baseSetFav = setFav;
  setFav = n => { baseSetFav(n); if (fav === SQUADRA_GAG && store.get('cl-gag') !== '1') { store.set('cl-gag', ''); setTimeout(askPassword, 250); } };
  function init() {
    if (!store.get('cl-picked') && !fav) setTimeout(pick, 700);
    else if (fav === SQUADRA_GAG && !store.get('cl-gag')) setTimeout(askPassword, 700);
  }
  const wait = n => teams.length ? init() : n > 0 && setTimeout(() => wait(n - 1), 150); wait(40);
  window.CL = { gag, hash };
})();
