// Supermarket Tycoon – de korta firandena ovanpå butiken: ny nivå (a6) med stjärnan som flyger, konfetti och «Nivå 4!»
// i stora bokstäver, och dagens leverans (a7) där lådan landar, locket flyger av och mynten sprutar upp.
// Allt ritas i Drömgården-stilen: 1 bildpunkt = 2 × 2 punkter, stora bokstäver är ritade dubbelt så stora (inte
// uppförstorade) med ljus överkant, mörk underkant och sel-out-kontur.
import { F, Y, c, fyll, prick1, rita, genom, skriv, markskugga } from './yta.js';
import { skrivText, bredden } from './typsnitt.js';
import * as R from './ritverk.js';
import { Pix, OUT } from './pix.js';

// ---------- stora bokstäver ----------
const storMinne = new Map();
const hex = (s) => parseInt(s.slice(1), 16);
// texten i kvittotypsnittet, men varje punkt i bokstaven blir 2 × 2 bildpunkter: översta raden ljus där inget står
// ovanför, nedersta raden mörk där inget står under, och en kontur runt allt
export function storText(s, ramp = [F.gul0, F.gul, F.gul3]) {
  const nyckel = s + ramp.join();
  let b = storMinne.get(nyckel);
  if (b) return b;
  const w = bredden(s) + 2, h = 11, tmp = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = tmp.getContext('2d');
  skrivText(g, s, 1, 1, { f: '#000000' });
  const d = g.getImageData(0, 0, w, h).data, pa = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 128;
  const [l, m, mm] = ramp.map(hex), P = new Pix(w * 2 + 2, h * 2 + 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!pa(x, y)) continue;
    const X = x * 2 + 1, Yy = y * 2 + 1;
    P.rect(X, Yy, 2, 2, m);
    if (!pa(x, y - 1)) P.rect(X, Yy, 2, 1, l);
    if (!pa(x, y + 1)) P.rect(X, Yy + 1, 2, 1, mm);
  }
  P.outline(OUT, 1);
  b = P.flush(); storMinne.set(nyckel, b);
  return b;
}

// ---------- konfetti ----------
const KONF = [F.rod, F.gul, F.gron, F.bla, F.rosa, F.lila, F.gul0, F.bla2];
// n bitar som skjuts ut från (x, y) vid tiden 0 och faller; a = sekunder sedan start. Bitarna är 3 × 2 eller 2 × 3
// och vänder sig medan de faller (fladdrar).
export function konfetti(x, y, a, n = 36, bredd = 1) {
  if (a < 0 || a > 1.8) return;
  for (let i = 0; i < n; i++) {
    const vink = (i / n) * Math.PI * 2 + (i % 3) * 0.3, fart = (38 + ((i * 47) % 40)) * bredd;
    const vx = Math.cos(vink) * fart * 0.9, vy = Math.sin(vink) * fart * 0.6 - 46;
    const px = x + vx * a, py = y + vy * a + 70 * a * a, liggande = (Math.floor(a * 10) + i) % 2;
    if (a > 1.5 && (i + Math.floor(a * 20)) % 2) continue;   // de sista blinkar bort
    fyll(px, py, liggande ? 3 : 2, liggande ? 2 : 3, KONF[i % KONF.length]);
  }
}

// ---------- a6: ny nivå ----------
// f = { t0, niva, gem, x0, y0 (där kunden betalade), mx, my (stjärnan i HUD:en), text }, t = sekunder.
// Stjärnan når nivåräknaren efter NIVA_FLYG (main spelar ljudet då). → 'slut' när allt är över
export const NIVA_FLYG = 0.45, NIVA_SEK = 1.7;
export function ritaNivaFest(f, t) {
  const a = t - f.t0;
  if (a >= NIVA_SEK) return 'slut';
  const ik = R.ikon('stjarna');
  if (a < NIVA_FLYG) {
    // stjärnan flyger i en båge från kassan upp till nivån, med ett glitterspår efter sig
    const e = a / NIVA_FLYG, s = e * e * (3 - 2 * e), cx = (f.x0 + f.mx) / 2 + 30, cy = Math.min(f.y0, f.my) - 30;
    const pos = (q) => [(1 - q) ** 2 * f.x0 + 2 * (1 - q) * q * cx + q * q * f.mx, (1 - q) ** 2 * f.y0 + 2 * (1 - q) * q * cy + q * q * f.my];
    for (let k = 1; k <= 3; k++) { const [sx, sy] = pos(Math.max(0, s - k * 0.06)); prick1(sx + 5, sy + 5, k === 1 ? F.vit : F.gul0); }
    const [x, y] = pos(s);
    rita(ik, x - 1, y - 1);
    return null;
  }
  const b = a - NIVA_FLYG, stor = storText(f.text), tx = stor.width <= Y.b - 8 ? stor : null, y = Math.round(Y.ovan + 70);
  konfetti(Y.b / 2, y + 8, b, 48);
  const synlig = b < 1.1 || Math.floor(b * 12) % 2 === 0;
  if (synlig) {
    // texten hoppar upp när den kommer och sjunker tillbaka, gemen står under
    const hopp = b < 0.08 ? -4 : b < 0.16 ? -2 : 0, th = tx ? tx.height : 11;
    if (tx) { band(Math.round((Y.b - tx.width) / 2) - 8, y + hopp - 3, tx.width + 16, tx.height + 6); rita(tx, Math.round((Y.b - tx.width) / 2), y + hopp); }
    else skriv(f.text, Y.b / 2, y + 2 + hopp, { mitt: true, f: F.gul0, ram: F.kant });   // får inte plats stort
    if (f.gem) { const gi = R.ikon('gem'), s = '+' + f.gem, w = gi.width + 2 + bredden(s); rita(gi, Math.round((Y.b - w) / 2), y + th + 3); skriv(s, Math.round((Y.b - w) / 2) + gi.width + 2, y + th + 5, { f: F.vit, ram: F.kant }); }
  }
  return null;
}

// ett rött band bakom de stora bokstäverna, med kluvna ändar, så att texten syns mot hyllorna
function band(x, y, w, h) {
  // svansarna sitter lite lägre än bandet och har ett V-snitt i ytteränden
  for (let r = 0; r < h; r++) {
    const cut = Math.max(0, Math.round(3 - Math.abs(r - (h - 1) / 2))), yy = y + 3 + r, kant = r === 0 || r === h - 1;
    fyll(x - 8 + cut, yy, 8 - cut, 1, F.kant); fyll(x + w, yy, 8 - cut, 1, F.kant);
    if (!kant) { fyll(x - 7 + cut, yy, 7 - cut, 1, F.rod2); fyll(x + w, yy, 7 - cut, 1, F.rod2); }
  }
  fyll(x, y, w, h, F.kant); fyll(x + 1, y + 1, w - 2, h - 2, F.rod); fyll(x + 1, y + 1, w - 2, 1, F.rod0); fyll(x + 1, y + h - 2, w - 2, 1, F.rod3);
}

// ---------- a7: leveranslådan ----------
// l = { t0, x, y (lådans mitt), titel, dimTop (nedtoningen börjar under prislapparna) }. Lådan faller ner och studsar (0–0,3 s), skakar (0,3–0,6), locket flyger av
// (LADA_OPPNA, main skickar mynten och gemen då) och lådan står kvar öppen med glitter. → 'slut' efteråt.
export const LADA_OPPNA = 0.6, LADA_SEK = 1.6;
export function ritaLada(l, t) {
  const a = t - l.t0;
  if (a >= LADA_SEK) return 'slut';
  // butiken tonas ner lite, men inte prislapparna överst, så att räknarna syns när mynten och gemen kommer fram
  genom(Math.min(0.4, a * 2, (LADA_SEK - a) * 2), () => fyll(0, l.dimTop || 0, Y.b, Y.h - (l.dimTop || 0), '#1a1010'));
  const kropp = R.storLada(), lock = R.storLock(), bx = Math.round(l.x - kropp.width / 2);
  let by = Math.round(l.y - kropp.height / 2), dx = 0;
  if (a < 0.3) { const e = a / 0.3; by -= Math.round((1 - e * e) * 60); if (e > 0.85) by += 1; }
  else if (a < LADA_OPPNA) dx = Math.floor(a * 24) % 2 ? 1 : -1;
  markskugga(l.x, Math.round(l.y + kropp.height / 2) + 1, Math.max(4, Math.round(10 - Math.max(0, 0.3 - a) * 20)));
  // strålar bakom den öppna lådan
  if (a >= LADA_OPPNA) for (let i = 0; i < 6; i++) {
    const v = -Math.PI / 2 + (i - 2.5) * 0.32, len = 10 + ((i * 5) % 7) + Math.round(Math.sin(a * 10 + i) * 2);
    for (let k = 4; k < len; k += 2) prick1(l.x + Math.cos(v) * (k + 6), by + 2 + Math.sin(v) * (k + 6), k < len / 2 ? F.gul0 : F.gul);
  }
  rita(kropp, bx + dx, by);
  if (a < LADA_OPPNA) rita(lock, bx + dx - 1, by - 3);
  else {
    // locket flyger upp åt höger och faller ut ur bild
    const b = a - LADA_OPPNA;
    if (b < 0.9) rita(lock, bx - 1 + Math.round(b * 70), by - 3 + Math.round(-90 * b + 160 * b * b));
  }
  if (a >= LADA_OPPNA) for (let i = 0; i < 5; i++) {
    if (((a - LADA_OPPNA) * 6 + i * 0.29) % 1 > 0.5) continue;
    const x = l.x - 14 + ((i * 13) % 28), y = by - 4 - ((i * 7) % 12);
    fyll(x - 1, y, 3, 1, F.gul0); fyll(x, y - 1, 1, 3, F.gul0); prick1(x, y, F.vit);
  }
  // rubriken stort ovanför lådan, eller i vanlig storlek om den inte får plats på bredden
  if (l.titel) {
    const tx = storText(l.titel, [F.blek, F.papp1, F.papp3]);
    const ty = Math.round(l.y - kropp.height / 2) - 14;   // står still medan lådan faller
    if (tx.width <= Y.b - 8) rita(tx, Math.round((Y.b - tx.width) / 2), ty - tx.height);
    else skriv(l.titel, Y.b / 2, ty - 10, { mitt: true, f: F.blek, ram: F.kant });
  }
  return null;
}
