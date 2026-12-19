// Supermarket Tycoon – ljuden och butiksmusiken, gjorda med WebAudio direkt i spelet (inga ljudfiler i 1.0).
// Effekterna är korta toner: scannerns pip, kassaapparatens pling, dörrklockan, mynt som rasslar, en låda som landar.
// Musiken är en lätt jazzig slinga (walking bass, ackord på piano-liknande toner och en melodi) som spelas i takt
// och byter tonart när en ny avdelning öppnas. Finns AI-ljud i audio/sfx/<namn>.m4a används det i stället.
import { S, spara } from './spar.js';

const AC = window.AudioContext || window.webkitAudioContext;
let ac = null, ut = null, musikBuss = null;
const filer = {}, sist = {};
const EFFEKTER = {
  tap: [[0, 'triangle', 720, 900, 0.045, 0.5]],
  papper: [[0, 'square', 2400, 2200, 0.02, 0.15], [0.03, 'square', 2600, 2300, 0.02, 0.15], [0.06, 'square', 2400, 2200, 0.02, 0.15], [0.09, 'square', 2600, 2300, 0.02, 0.15]],
  stang: [[0, 'triangle', 600, 420, 0.07, 0.4]],
  pip: [[0, 'square', 1975, 1975, 0.07, 0.35]],
  kassa: [[0, 'square', 1318, 1318, 0.05, 0.4], [0.06, 'triangle', 2637, 2637, 0.28, 0.5], [0.06, 'sine', 1975, 1975, 0.25, 0.3]],
  mynt: [[0, 'triangle', 1568, 2093, 0.05, 0.5], [0.05, 'triangle', 1760, 2349, 0.05, 0.45], [0.1, 'triangle', 2093, 2637, 0.08, 0.4]],
  dorr: [[0, 'sine', 1175, 1175, 0.35, 0.35], [0.18, 'sine', 880, 880, 0.45, 0.35]],
  fyll: [[0, 'triangle', 180, 90, 0.08, 0.6], [0.05, 'square', 220, 160, 0.04, 0.2]],
  bygg: [[0, 'square', 160, 110, 0.06, 0.4], [0.12, 'square', 170, 115, 0.06, 0.4], [0.24, 'square', 180, 120, 0.06, 0.4]],
  niva: [[0, 'square', 523, 523, 0.08, 0.35], [0.09, 'square', 659, 659, 0.08, 0.35], [0.18, 'square', 784, 784, 0.08, 0.35], [0.27, 'triangle', 1046, 1046, 0.3, 0.45]],
  gava: [[0, 'triangle', 660, 990, 0.12, 0.45], [0.12, 'triangle', 880, 1320, 0.2, 0.45]],
  hurra: [[0, 'triangle', 784, 784, 0.1, 0.4], [0.1, 'triangle', 988, 988, 0.1, 0.4], [0.2, 'triangle', 1175, 1175, 0.25, 0.45]],
  arg: [[0, 'sawtooth', 220, 150, 0.18, 0.3]],
  tom: [[0, 'square', 330, 330, 0.08, 0.3], [0.1, 'square', 262, 262, 0.12, 0.3]],
  varning: [[0, 'square', 300, 300, 0.06, 0.3], [0.08, 'square', 300, 300, 0.06, 0.3]],
};
const SPARR = { pip: 0.05, mynt: 0.12, kassa: 0.15, dorr: 0.6, tom: 0.5, arg: 0.4, fyll: 0.08 };

export function vacka() {
  if (!AC) return;
  if (!ac) {
    ac = new AC(); ut = ac.createGain(); ut.gain.value = 0.8; ut.connect(ac.destination);
    musikBuss = ac.createGain(); musikBuss.gain.value = 0; musikBuss.connect(ut);
    for (const n of Object.keys(EFFEKTER)) hamta(n);
    if (onskas) starta();
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
async function hamta(n) {
  try {
    const r = await fetch(`audio/sfx/${n}.m4a`);
    if (!r.ok && r.status !== 0) return;
    const ab = await r.arrayBuffer();
    if (ab.byteLength) filer[n] = await new Promise((ja, nej) => ac.decodeAudioData(ab, ja, nej));
  } catch { /* syntesen räcker */ }
}
function ton(t0, typ, f0, f1, d, v, buss = ut) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + d);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(buss); o.start(t0); o.stop(t0 + d + 0.03);
}
export function spela(n, o = {}) {
  if (!ac || S.ljud.ljud <= 0 || !EFFEKTER[n]) return;
  const nu = ac.currentTime;
  if (nu - (sist[n] || -9) < (SPARR[n] ?? 0.03)) return;
  sist[n] = nu;
  const v = (o.vol ?? 1) * S.ljud.ljud * 0.22;
  if (filer[n]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = filer[n]; g.gain.value = v * 4; s.connect(g).connect(ut); s.start(); return; }
  const hojd = o.hojd || 1;
  for (const [st, typ, f0, f1, d, vol] of EFFEKTER[n]) ton(nu + st, typ, f0 * hojd, f1 * hojd, d, vol * v);
}

// ---------- butiksmusiken ----------
// ackordföljd i C: Cmaj7 – Am7 – Dm7 – G7, swing på åttondelarna, tempo 112
const ACK = [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]];
const BAS = [[36, 40, 43, 45], [33, 36, 40, 43], [38, 41, 45, 47], [31, 35, 38, 41]];
const MELODI = [76, -1, 79, 77, 76, -1, 72, -1, 74, 76, -1, 72, 69, -1, 71, -1, 72, -1, 74, 77, 76, -1, 74, -1, 71, -1, 72, 74, 67, -1, -1, -1];
let onskas = false, schemaTid = 0, steg = 0, timer = 0, tonart = 0;
const hz = (m) => 440 * Math.pow(2, (m - 69 + tonart) / 12);
function schemalagg() {
  const slag = 60 / 112 / 2;
  while (schemaTid < ac.currentTime + 0.25) {
    const takt = Math.floor(steg / 8) % 4, i = steg % 8, swing = i % 2 ? slag * 0.18 : 0, t = schemaTid + swing;
    if (i % 2 === 0) ton(t, 'triangle', hz(BAS[takt][i / 2]), hz(BAS[takt][i / 2]), slag * 1.6, 0.16, musikBuss);
    if (i === 0 || i === 3 || i === 6) for (const m of ACK[takt]) ton(t, 'sine', hz(m), hz(m), slag * 1.2, 0.035, musikBuss);
    const mel = MELODI[steg % 32];
    if (mel > 0 && Math.floor(steg / 32) % 2 === 0) ton(t, 'square', hz(mel), hz(mel), slag * 0.9, 0.025, musikBuss);
    if (i % 2 === 1) ton(t, 'square', 6000, 5000, 0.015, 0.012, musikBuss);
    schemaTid += slag; steg++;
  }
}
function starta() {
  if (!ac || timer) return;
  schemaTid = ac.currentTime + 0.1;
  timer = setInterval(schemalagg, 90);
  tona();
}
function tona() { if (musikBuss) musikBuss.gain.setTargetAtTime(S.ljud.musik > 0 ? 0.5 * S.ljud.musik : 0, ac.currentTime, 0.4); }
export function musik(nyTonart = 0) { onskas = true; tonart = [0, 2, 5, 7, -3, 3][nyTonart % 6]; if (ac) starta(); }
export function vaxlaMusik() { S.ljud.musik = S.ljud.musik > 0 ? 0 : 0.7; spara(); if (ac) tona(); }
export function vaxlaLjud() { S.ljud.ljud = S.ljud.ljud > 0 ? 0 : 1; spara(); spela('tap'); }
export function tyst(av) {
  if (!ac) return;
  if (av) { ac.suspend().catch(() => {}); clearInterval(timer); timer = 0; }
  else { ac.resume().catch(() => {}); if (onskas) starta(); }
}
