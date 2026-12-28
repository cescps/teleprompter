(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const cos = document.body, llegir = $('llegir'), pantalla = $('pantalla'), text = $('text'), guio = $('guio'), ajustos = $('ajustos');

const EXEMPLE = `Hola. Això és el teu teleprompter.

Llegeix en veu alta. El text puja tot sol, a poc a poc, mentre parles.

Les marques vermelles et diuen on has de mirar. Posa el telèfon tan a prop de la càmera com puguis.

Si t'encalles, toca la pantalla i s'atura. Arrossega el text fins on vulguis i torna-hi.

Va massa de pressa? Toca «Més lent».

Quan ho tinguis, buida aquest guió i enganxa-hi el teu. No surt mai del teu navegador.`;

/* Desat: només en aquest navegador. */
const desa = (k, v) => { try { localStorage.setItem('teleprompter.' + k, v); } catch {} };
const treu = (k) => { try { return localStorage.getItem('teleprompter.' + k); } catch { return null; } };
// mida: tant per cent del costat curt de la pantalla, perquè en girar el telèfon la lletra no canviï.
const A = { mode: 'constant', ppm: 130, mida: 13, marge: 0, alinea: 'esquerra', color: 'blanc', mirall: false, completa: true };
const LIMITS = { ppm: [60, 260], mida: [6, 30], marge: [0, 30] };
try {
  const d = JSON.parse(treu('ajustos')) || {};
  for (const k in A) if (typeof d[k] === typeof A[k]) A[k] = LIMITS[k] ? Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], d[k])) : d[k];
} catch {}

/* El seguiment de la veu encara no s'ha provat amb prou navegadors: només surt amb ?veu=1. */
const Reconeix = window.SpeechRecognition || window.webkitSpeechRecognition;
const hiHaVeu = !!Reconeix && new URLSearchParams(location.search).get('veu') === '1';
if (!hiHaVeu || !['constant', 'veu'].includes(A.mode)) A.mode = 'constant';

const compta = (t) => t.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p));
const rellotge = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let relAvis;
function avisa(t) { $('avis').textContent = t; clearTimeout(relAvis); relAvis = setTimeout(() => { $('avis').textContent = ''; }, 5000); }

/* ---------- Escriure ---------- */
let guardat = null; // el que hi havia abans de buidar
guio.value = treu('guio') ?? EXEMPLE;
function resum() {
  const n = compta(guio.value).length;
  $('temps').textContent = rellotge(n / A.ppm * 60);
  $('paraules').innerHTML = `${n} ${n === 1 ? 'paraula' : 'paraules'}<br>a ${A.ppm} per minut`;
  $('comenca').disabled = !n;
  $('buida').textContent = guio.value ? 'Buida' : guardat ? 'Desfés' : 'Exemple';
}
guio.addEventListener('input', () => { if (guio.value) guardat = null; desa('guio', guio.value); resum(); });
$('buida').onclick = () => {
  if (guio.value) { guardat = guio.value; guio.value = ''; guio.focus(); }
  else { guio.value = guardat || EXEMPLE; guardat = null; guio.scrollTop = 0; }
  desa('guio', guio.value); resum();
};
$('comenca').onclick = entra;
// Amb el teclat del telèfon obert, el botó de començar queda a sobre del teclat.
if (window.visualViewport) visualViewport.addEventListener('resize', () => {
  const v = visualViewport;
  if (v.scale > 1.01) return;
  $('escriure').style.setProperty('--alt', innerHeight - v.height > 80 ? v.height + 'px' : '100%');
});

/* ---------- Text i mides ---------- */
let paraules = [], cims = [], frases = [];   // spans, alçada de cada paraula, índex on comença cada frase
let alt = 1, pos = 0, fila = 1;              // alçada total, píxels ja llegits i alçada d'una fila
let muntat = null;

function munta() {
  if (muntat === guio.value) return;
  muntat = guio.value; paraules = []; frases = [];
  const tros = document.createDocumentFragment();
  let aire = false, nova = true;
  for (const l of muntat.split(/\r?\n/)) {
    if (!l.trim()) { aire = true; continue; }
    const p = document.createElement('p');
    if (aire && paraules.length) p.className = 'aire';
    aire = false; nova = true;
    for (const w of l.trim().split(/\s+/)) {
      const s = document.createElement('span'); s.textContent = w;
      if (p.firstChild) p.append(' ');
      p.append(s);
      if (nova) frases.push(paraules.length);
      paraules.push(s); nova = /[.!?…]["»”’)]*$/.test(w);
    }
    tros.append(p);
  }
  text.replaceChildren(tros);
}
const indexA = (y) => { let a = 0, b = cims.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (cims[m] <= y + 1) a = m; else b = m - 1; } return a; };

function mesura() {
  // Es queda a la mateixa paraula encara que canviï la mida o es giri el telèfon.
  const i = cims.length === paraules.length && cims.length ? indexA(pos) : -1;
  const resta = i < 0 ? 0 : (pos - cims[i]) / fila;
  const w = llegir.clientWidth, h = llegir.clientHeight, px = Math.round(Math.min(w, h) * A.mida / 100);
  fila = px * 1.25;
  const st = cos.style;
  st.setProperty('--mida', px + 'px'); st.setProperty('--fila', fila + 'px');
  st.setProperty('--marge', A.marge + '%');
  st.setProperty('--linia', Math.round(Math.min(h * .5, Math.max(h * (w > h ? .3 : .22), fila * 1.35))) + 'px');
  cos.dataset.alinea = A.alinea; cos.dataset.color = A.color;
  cos.toggleAttribute('data-mirall', A.mirall);
  // Una paraula més ampla que la pantalla s'encongeix; si és una adreça llarguíssima, es parteix.
  const cs = getComputedStyle(text), ample = text.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  for (const s of paraules) if (s.style.fontSize || s.className) { s.style.fontSize = ''; s.className = ''; }
  const amples = paraules.map((s) => s.offsetWidth);
  amples.forEach((a, n) => { if (a > ample) { const k = ample / a * .99; if (k > .5) paraules[n].style.fontSize = k + 'em'; else paraules[n].className = 'parteix'; } });
  cims = paraules.map((s) => s.offsetTop);
  alt = text.offsetHeight || 1;
  pos = i < 0 ? 0 : Math.min(alt, Math.max(0, cims[i] + resta * fila));
  pinta();
}
const segons = () => paraules.length ? comptades / A.ppm * 60 : 0;
let comptades = 0, ultimS = -1;
function pinta() {
  text.style.transform = `translate3d(0,${-pos}px,0)`;
  if (!llegir.classList.contains('mostra')) { ultimS = -1; return; }
  const s = Math.round(pos / alt * segons());
  if (s !== ultimS) { ultimS = s; $('fet').textContent = rellotge(s); $('total').textContent = rellotge(segons()); }
  if (document.activeElement !== $('posicio') || !arrossegaBarra) $('posicio').value = pos / alt * 1000;
  $('posicio').setAttribute('aria-valuetext', rellotge(s) + ' de ' + rellotge(segons()));
}

/* ---------- Llegir ---------- */
let corre = false, comptant = 0, quadre = 0, abans = 0, relAmaga, tween = null;
const vista = () => cos.dataset.vista;

function mostra(estona) {
  clearTimeout(relAmaga); llegir.classList.add('mostra'); ultimS = -1; pinta();
  if (estona) relAmaga = setTimeout(amaga, estona);
}
function amaga() {
  if (!corre || ajustos.open) return;
  llegir.classList.remove('mostra');
  if ($('comandaments').contains(document.activeElement)) llegir.focus({ preventScroll: true });
}
function etiqueta() {
  $('marxa').textContent = corre || comptant ? 'Atura' : pos >= alt ? 'Torna-hi' : pos > 0 ? 'Continua' : 'Comença';
  llegir.classList.toggle('veu', A.mode === 'veu');
  $('ara').innerHTML = A.mode === 'veu' ? 'Segueix la teva veu' : `<b>${A.ppm}</b> paraules per minut`;
}
function pas(t) {
  if (tween) {
    const k = Math.min(1, (t - tween.t) / 220); pos = tween.de + (tween.a - tween.de) * (1 - (1 - k) ** 3);
    if (k === 1) tween = null;
    pinta();
  } else if (corre && abans) {
    const dt = (t - abans) / 1000;
    if (A.mode === 'veu') pos += (Math.max(pos, fitaVeu) - pos) * (1 - Math.exp(-dt * 2.2));
    else pos += dt * alt / segons();
    if (pos >= alt - .5) { pos = alt; pinta(); atura(); return; }
    pinta();
  }
  abans = t;
  quadre = corre || tween ? requestAnimationFrame(pas) : 0;
}
const roda = () => { if (!quadre) { abans = 0; quadre = requestAnimationFrame(pas); } };
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
function ves(a) {
  a = Math.min(alt, Math.max(0, a));
  if (A.mode === 'veu') { cursor = indexA(a); fitaVeu = a; }
  if (quiet.matches) { pos = a; pinta(); } else { tween = { de: pos, a, t: performance.now() }; roda(); }
}
function engega() {
  if (pos >= alt) { desDelPrincipi(); return; }
  corre = true; etiqueta(); roda(); mostra(2500); desperta();
  if (A.mode === 'veu') escolta();
}
function atura() {
  clearInterval(comptant); comptant = 0; $('compte').hidden = true;
  corre = false; tween = null; calla(); etiqueta(); mostra();
}
function commuta() { corre || comptant ? atura() : engega(); }
function desDelPrincipi() {
  atura(); pos = 0; pinta(); desperta();
  let n = 3; const b = $('compte').firstElementChild;
  b.textContent = n; $('compte').hidden = false; llegir.classList.remove('mostra');
  comptant = setInterval(() => {
    if (--n) { b.textContent = n; return; }
    clearInterval(comptant); comptant = 0; $('compte').hidden = true;
    corre = true; etiqueta(); roda(); if (A.mode === 'veu') escolta();
  }, 1000);
  etiqueta();
}
function fraseEnrere() {
  const i = indexA(pos); let f = 0;
  for (const n of frases) if (cims[n] < pos - fila * .6 && n <= i) f = n;
  ves(cims[f]);
}
function velocitat(d) {
  if (A.mode === 'veu') return;
  A.ppm = Math.min(260, Math.max(60, A.ppm + d)); desaAjustos(); etiqueta(); ultimS = -1;
  mostra(corre ? 2500 : 0);
}

function entra() {
  if (!compta(guio.value).length) return;
  guio.blur(); comptades = compta(guio.value).length;
  munta(); cos.dataset.vista = 'llegir'; cims = []; pos = 0; mesura();
  history.pushState({ llegir: 1 }, '');
  if (A.completa) aPantalla();
  llegir.focus({ preventScroll: true });
  desDelPrincipi();
}
function surt() { if (history.state && history.state.llegir) history.back(); else plega(); }
function plega() {
  if (vista() === 'escriure') return;
  if (ajustos.open) ajustos.close();
  atura(); cos.dataset.vista = 'escriure'; adorm();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  resum(); $('comenca').focus({ preventScroll: true });
}
if (history.state && history.state.llegir) history.replaceState(null, '');
addEventListener('popstate', plega);

/* Pantalla completa i pantalla encesa */
const potCompleta = !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
let volSortir = false;
const aPantalla = () => { if (potCompleta && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
document.addEventListener('fullscreenchange', () => {
  // Amb Esc el navegador es queda la tecla: sortir de la pantalla completa és tornar al guió.
  if (!document.fullscreenElement && vista() === 'llegir' && !volSortir) surt();
  volSortir = false;
});
let pany = null;
async function desperta() {
  if (!navigator.wakeLock || pany || document.hidden) return;
  try { pany = await navigator.wakeLock.request('screen'); pany.addEventListener('release', () => { pany = null; }); if (vista() !== 'llegir') adorm(); } catch { pany = null; }
}
function adorm() { if (pany) { pany.release().catch(() => {}); pany = null; } }
document.addEventListener('visibilitychange', () => {
  if (vista() !== 'llegir') return;
  if (document.hidden) atura(); else desperta();
});

/* Dit i ratolí */
let dit = null;
pantalla.addEventListener('pointerdown', (e) => {
  if (e.button || dit) return;
  dit = { id: e.pointerId, y: e.clientY, pos: tween ? tween.a : pos, mou: false }; pantalla.setPointerCapture(e.pointerId);
});
pantalla.addEventListener('pointermove', (e) => {
  if (!dit) { if (e.pointerType === 'mouse' && corre && vista() === 'llegir' && (e.movementX || e.movementY)) mostra(2500); return; }
  if (e.pointerId !== dit.id) return;
  const d = e.clientY - dit.y;
  if (!dit.mou && Math.abs(d) > 8) { dit.mou = true; if (corre || comptant) atura(); }
  if (dit.mou) { pos = Math.min(alt, Math.max(0, dit.pos - d)); pinta(); }
});
const deixa = (e) => {
  if (!dit || e.pointerId !== dit.id) return;
  const mogut = dit.mou; dit = null;
  if (mogut) { if (A.mode === 'veu') cursor = indexA(pos); atura(); } else if (e.type === 'pointerup' && vista() === 'llegir') commuta();
};
pantalla.addEventListener('pointerup', deixa); pantalla.addEventListener('pointercancel', deixa);
pantalla.addEventListener('wheel', (e) => {
  e.preventDefault(); if (corre || comptant) atura();
  tween = null; pos = Math.min(alt, Math.max(0, pos + e.deltaY * (e.deltaMode ? 24 : 1))); cursor = indexA(pos); etiqueta(); pinta();
}, { passive: false });

let arrossegaBarra = false;
$('posicio').addEventListener('input', (e) => {
  arrossegaBarra = true; if (corre || comptant) atura();
  tween = null; pos = e.target.value / 1000 * alt; cursor = indexA(pos); etiqueta(); pinta(); arrossegaBarra = false;
});
$('marxa').onclick = commuta; $('surt').onclick = surt; $('principi').onclick = desDelPrincipi;
$('lent').onclick = () => velocitat(-10); $('rapid').onclick = () => velocitat(10);

/* Teclat i comandaments de presentació */
addEventListener('keydown', (e) => {
  if (ajustos.open || e.altKey) return;
  if (vista() === 'escriure') {
    if ((e.key === 'Enter' && (e.ctrlKey || e.metaKey)) || (e.key === 'PageDown' && e.target !== guio)) { e.preventDefault(); entra(); }
    return;
  }
  if (e.ctrlKey || e.metaKey) return;
  const boto = e.target.closest && e.target.closest('button'), barra = e.target === $('posicio');
  if (e.key === 'Tab') { mostra(corre ? 4000 : 0); return; }
  if ((e.key === ' ' || e.key === 'Enter') && boto) return;
  if (barra && /^(Arrow|Page|Home|End)/.test(e.key)) return;
  const fes = {
    ' ': commuta, Enter: commuta, PageDown: commuta, ArrowRight: commuta, '.': commuta, b: commuta, B: commuta, MediaPlayPause: commuta,
    PageUp: fraseEnrere, ArrowLeft: fraseEnrere, r: desDelPrincipi, R: desDelPrincipi, Home: desDelPrincipi, Escape: surt,
    ArrowUp: () => velocitat(5), ArrowDown: () => velocitat(-5), '+': () => lletra(1), '-': () => lletra(-1),
  }[e.key];
  if (!fes) return;
  e.preventDefault();
  if (e.repeat && !/^(Arrow(Up|Down)|[+-])$/.test(e.key)) return;
  fes();
});
// Un botó clicat amb el ratolí o el dit no es queda el focus: així l'espai i el comandament sempre aturen i continuen.
$('comandaments').addEventListener('click', (e) => { if (e.detail && vista() === 'llegir' && !ajustos.open) llegir.focus({ preventScroll: true }); });
function lletra(d) { A.mida = Math.min(30, Math.max(6, A.mida + d)); desaAjustos(); mesura(); }
let relMida; addEventListener('resize', () => { clearTimeout(relMida); relMida = setTimeout(() => { if (vista() !== 'escriure') mesura(); }, 60); });
if (document.fonts) document.fonts.ready.then(() => { if (vista() !== 'escriure') mesura(); });

/* ---------- Ajustos ---------- */
const f = ajustos.querySelector('form').elements;
const desaAjustos = () => desa('ajustos', JSON.stringify(A));
function mostraAjustos() {
  for (const k in A) { const c = f[k]; if (c.type === 'checkbox') c.checked = A[k]; else c.value = A[k]; }
  xifres();
}
function xifres() {
  const o = (n, t) => { f[n].parentElement.querySelector('output').textContent = t; f[n].setAttribute('aria-valuetext', t); };
  o('ppm', A.ppm + ' paraules per minut'); o('mida', Math.round(Math.min(llegir.clientWidth, llegir.clientHeight) * A.mida / 100) + ' px'); o('marge', A.marge + ' %');
  $('filaVelocitat').hidden = A.mode === 'veu'; $('avisVeu').hidden = A.mode !== 'veu';
}
for (const b of document.querySelectorAll('[data-ajustos]')) b.onclick = () => {
  if (vista() === 'escriure') {
    // Els canvis es veuen a l'instant al darrere, amb el teu text.
    comptades = compta(guio.value).length; munta(); cos.dataset.vista = 'prova'; cims = []; pos = 0;
    llegir.classList.remove('mostra'); mesura();
  } else atura();
  mostraAjustos(); ajustos.showModal(); ajustos.scrollTop = 0;
};
ajustos.addEventListener('close', () => {
  if (vista() === 'prova') { cos.dataset.vista = 'escriure'; resum(); }
  else if (vista() === 'llegir') { etiqueta(); mostra(); llegir.focus({ preventScroll: true }); }
});
ajustos.addEventListener('click', (e) => {
  if (e.target !== ajustos) return;
  const r = ajustos.getBoundingClientRect();
  if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) ajustos.close();
});
ajustos.addEventListener('input', async (e) => {
  const k = e.target.name; if (!(k in A)) return;
  A[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value;
  desaAjustos(); xifres(); mesura();
  if (k === 'completa' && vista() === 'llegir') { if (A.completa) aPantalla(); else if (document.fullscreenElement) { volSortir = true; document.exitFullscreen().catch(() => { volSortir = false; }); } }
  if (k === 'mode' && A.mode === 'veu') {
    try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop()); }
    catch { senseVeu('Sense micròfon no es pot seguir la veu. Va a velocitat constant.'); mostraAjustos(); }
  }
});
$('modes').hidden = !hiHaVeu;
$('filaCompleta').hidden = !potCompleta;
$('notaCompleta').hidden = potCompleta || !!navigator.standalone;
$('notaDesperta').hidden = !!navigator.wakeLock;

/* ---------- Seguir la veu ---------- */
let rec = null, cursor = 0, fitaVeu = 0, claus = [], clausDe = null, arrencades = 0;
const clau = (p) => p.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
const semblen = (a, b) => {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 2) return false;
  let n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++;
  let m = 0; while (m < a.length - n && m < b.length - n && a[a.length - 1 - m] === b[b.length - 1 - m]) m++;
  return Math.max(a.length, b.length) - n - m <= (Math.max(a.length, b.length) > 6 ? 2 : 1);
};
// Busca les últimes paraules sentides al tros de guió que ve ara. Mai enrere, i un salt llarg demana més coincidències.
function localitza(guioClaus, des, sentides) {
  const s = sentides.slice(-5); let millor = -1, punts = 0;
  for (let j = des; j < Math.min(guioClaus.length, des + 30); j++) {
    if (!s.length || !semblen(guioClaus[j], s[s.length - 1])) continue;
    let n = 1, a = j - 1, b = s.length - 2;
    while (b >= 0 && a >= 0) { if (semblen(guioClaus[a], s[b])) { n++; a--; b--; } else if (a > 0 && semblen(guioClaus[a - 1], s[b])) a--; else b--; }
    const cal = j - des < 4 ? 2 : j - des < 12 ? 3 : 4;
    const p = n - (j - des) * .05;
    if (n >= cal && p > punts) { punts = p; millor = j; }
  }
  return millor;
}
function sent(frase) {
  const j = localitza(claus, cursor, frase.split(/\s+/).map(clau).filter(Boolean));
  if (j < 0) return;
  cursor = j + 1;
  if (cursor >= paraules.length) { fitaVeu = alt + fila; return; }
  let a = cursor, b = cursor; // on és la paraula dins de la seva fila
  while (a && Math.abs(cims[a - 1] - cims[cursor]) < fila * .5) a--;
  while (b < cims.length - 1 && Math.abs(cims[b + 1] - cims[cursor]) < fila * .5) b++;
  fitaVeu = cims[cursor] + fila * (cursor - a) / (b - a + 1);
}
function senseVeu(motiu) { A.mode = 'constant'; desaAjustos(); calla(); avisa(motiu); etiqueta(); }
function escolta() {
  if (rec) return;
  if (clausDe !== muntat) { clausDe = muntat; claus = paraules.map((p) => clau(p.textContent)); }
  cursor = pos ? indexA(pos) : 0; fitaVeu = pos; arrencades = 0;
  rec = new Reconeix(); rec.lang = 'ca-ES'; rec.continuous = true; rec.interimResults = true;
  const jo = rec;
  rec.onresult = (e) => { if (rec !== jo) return; arrencades = 0; let t = ''; for (let i = Math.max(0, e.results.length - 3); i < e.results.length; i++) t += ' ' + e.results[i][0].transcript; sent(t); };
  rec.onerror = (e) => {
    if (rec !== jo || e.error === 'no-speech' || e.error === 'aborted') return;
    senseVeu(e.error === 'not-allowed' ? 'Sense micròfon no es pot seguir la veu. Va a velocitat constant.' : 'La veu no respon. Va a velocitat constant.');
  };
  rec.onend = () => {
    if (rec !== jo || !corre) return;
    if (++arrencades > 6) return senseVeu('La veu no respon. Va a velocitat constant.');
    setTimeout(() => { if (rec === jo && corre) try { rec.start(); } catch {} }, 150);
  };
  try { rec.start(); } catch { senseVeu('La veu no respon. Va a velocitat constant.'); }
}
function calla() { const r = rec; rec = null; if (r) try { r.stop(); } catch {} }

resum();
})();
