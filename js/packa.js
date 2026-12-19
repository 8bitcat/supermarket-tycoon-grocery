// Supermarket Tycoon – s5: packa upp leveransen. När dagens låda har öppnats (a7, fest.js) hamnar varorna i små
// kartonger på en bricka längst ner, och spelaren har 10 sekunder på sig att dra dem till rätt hylla. Varje rätt vara
// ger en bonus och ställs på hyllan, och alla rätt ger en gem till. Det är frivilligt: «Hoppa över» eller att låta
// tiden gå ger bara den vanliga leveransen, som redan är hämtad. Butiken står still medan spelaren packar.
// Dragningen går med pointer events genom yta.js (o.slapp på varans tryckyta).
import { F, Y, fyll, rita, genom, skriv, bredden, radbryt, markskugga, tangent, yta, finger, matare } from './yta.js';
import { T, mynt as tal } from './oversatt.js';
import { S, B, spara, oppnaAvd, kap } from './spar.js';
import { L } from './plan.js';
import { oppen } from './kvitton.js';
import * as R from './ritverk.js';

export const PACKA_SEK = 10, PACKA_BONUS = 0.1;
const SLOT = 22, FLYG_IN = 0.35;
let P = null, H = {};
export const packaAktiv = () => !!P;
// för proven: varornas avdelningar och om de är klara
export const packaVaror = () => (P ? P.varor.map((v) => ({ d: v.d, klar: v.klar })) : null);
// h = { ljud, skickaMynt, flyttext, st8, klar(res) }
export function packaHandelser(h) { H = h; }
// l = lådan från a7 ({ x, y, g }). → true om uppackningen startade (minst två avdelningar, annars är det inget att välja)
export function startPacka(l, t) {
  const oppna = oppnaAvd();
  if (oppna.length < 2) return false;
  const n = Math.max(4, Math.min(6, oppna.length + 2)), varor = [];
  for (let i = 0; i < n; i++) varor.push({ d: oppna[Math.floor(Math.random() * oppna.length)], klar: false, fran: null });
  // minst två olika avdelningar, så att det finns något att välja mellan
  if (varor.every((v) => v.d === varor[0].d)) varor[n - 1].d = oppna.find((d) => d !== varor[0].d);
  P = { t0: t, tf: t, kvar: PACKA_SEK, varor, n, ratt: 0, fel: 0, per: Math.max(1, Math.round(l.g.mynt * PACKA_BONUS)), lx: l.x, ly: l.y, g: l.g, slut: false };
  H.st8?.('packa_start');
  return true;
}
// var varan står på brickan
const slot = (i, matY) => ({ x: 32 + i * SLOT, y: matY + 3 });
// hyllan under fingret (en öppen avdelning), eller null
function hyllaVid(x, y) {
  for (const d of oppnaAvd()) { const p = L.plats[d]; if (x >= p.x - 3 && x < p.x + p.w + 3 && y >= p.y - 4 && y < p.y + R.HYLLA_H + 4) return d; }
  return null;
}
function slappa(i, x, y, drog, t, matY) {
  const v = P?.varor[i];
  if (!v || v.klar) return;
  const d = drog ? hyllaVid(x, y) : null;
  if (d && d === v.d) {
    // rätt hylla: varan flyger in på hyllan och ställs där om det finns plats
    v.klar = true; v.in = { x, y, t, d }; P.ratt++;
    const h = B().avd[d]; if (h && h.lager < kap()) { h.lager++; spara(); }
    const p = L.plats[d];
    H.flyttext?.(p.x + p.w / 2, p.y - 2, '+' + tal(P.per), F.gul0); H.ljud?.('fyll');
    if (P.varor.every((w) => w.klar)) avsluta('alla', t, matY);
  } else {
    // fel hylla (eller släppt bredvid): tillbaka till brickan
    if (d) { P.fel++; H.ljud?.('varning'); }
    v.fran = { x, y, t };
  }
}
function avsluta(hur, t, matY) {
  if (!P || P.slut) return;
  P.slut = true;
  const bonus = P.ratt * P.per, gem = P.ratt === P.n ? 1 : 0;
  if (bonus || gem) { S.mynt += bonus; S.gem += gem; spara(true); }
  const x = Math.round(Y.b / 2), y = matY;
  if (bonus) H.skickaMynt?.(x, y, bonus, { n: Math.min(6, P.ratt + 1) });
  if (gem) H.skickaMynt?.(x, y, gem, { gem: true, n: 1 });
  H.st8?.(hur === 'hoppad' ? 'packa_hoppad' : gem ? 'packa_alla' : 'packa_' + P.ratt);
  H.klar?.({ hur, ratt: P.ratt, n: P.n, bonus, gem, g: P.g });
  P = null;
}
// varje bildruta, efter knappraden (så att brickan ligger över mätaren). matY = mätarens överkant.
export function ritaPacka(t, matY) {
  if (!P) return;
  const dt = Math.min(0.1, Math.max(0, t - P.tf)); P.tf = t;
  if (!oppen()) P.kvar -= dt;
  if (P.kvar <= 0) { avsluta('tid', t, matY); return; }
  // allt annat är spärrat medan spelaren packar, utom varorna och «Hoppa över»
  yta('_packa', -50, -50, 5000, 5000, null, { ljud: null, marg: 0 });
  // brickan över mätaren: trä med den öppna lådan till vänster
  fyll(0, matY, Y.b, 18, F.kant); fyll(0, matY + 1, Y.b, 16, F.brun); fyll(0, matY + 1, Y.b, 1, F.brun0); fyll(0, matY + 16, Y.b, 1, F.brun2);
  for (let x = 6; x < Y.b; x += 24) fyll(x, matY + 3, 1, 12, F.brun2);
  rita(R.storLada(), 4, matY + 2);
  // banderollen över väggen: vad man gör, bonusen, tiden och «Hoppa över»
  const by = L.top + 1, bh = 28, hs = T(['Skip', 'Hoppa över']), hw = Math.max(44, bredden(hs) + 12), hx = Y.b - 4 - hw;
  fyll(3, by, Y.b - 6, bh, F.kant); fyll(4, by + 1, Y.b - 8, bh - 2, F.papp); fyll(4, by + 1, Y.b - 8, 1, F.blek);
  const tx = 8, tw = hx - tx - 4, rader = radbryt(T(['Drag the goods to the right shelf!', 'Dra varorna till rätt hylla!']), tw);
  if (rader.length === 1) {
    skriv(rader[0], tx, by + 3, { f: F.text });
    const mi = R.ikon('mynt'), s = T(['+{0} each', '+{0} per vara'], tal(P.per));
    rita(mi, tx - 1, by + 11); skriv(s, tx + mi.width + 1, by + 13, { f: F.rod2 });
  } else rader.slice(0, 2).forEach((r, i) => skriv(r, tx, by + 3 + i * 9, { f: F.text }));
  const andel = P.kvar / PACKA_SEK;
  matare(tx, by + bh - 6, tw, 4, andel, andel < 0.3 ? (Math.floor(t * 6) % 2 ? F.rod : F.rod2) : F.gron, F.papp2);
  tangent('packa_hoppa', hx, by + 4, hw, 20, hs, () => avsluta('hoppad', t, matY), { farg: 'gradde' });
  // hyllan under fingret lyser när en vara hålls över den
  let haller = -1;
  P.varor.forEach((v, i) => { if (!v.klar && finger.ner && finger.yta?.id === 'packa_v' + i && finger.drog) haller = i; });
  if (haller >= 0) {
    const d = hyllaVid(finger.x, finger.y);
    if (d) { const p = L.plats[d], f = Math.floor(t * 6) % 2 ? F.gul : F.blek; fyll(p.x - 2, p.y - 2, p.w + 4, 1, f); fyll(p.x - 2, p.y + R.HYLLA_H + 1, p.w + 4, 1, f); fyll(p.x - 2, p.y - 2, 1, R.HYLLA_H + 4, f); fyll(p.x + p.w + 1, p.y - 2, 1, R.HYLLA_H + 4, f); }
  }
  // varorna: flyger ut ur lådan i butiken till brickan, står i sina kartonger och följer fingret när de dras
  const a = t - P.t0, kart = R.lada();
  P.varor.forEach((v, i) => {
    const s = slot(i, matY), ik = R.vara(v.d, i);
    let x = s.x, y = s.y;
    if (v.klar) {
      // in på hyllan på en kvarts sekund
      const e = Math.min(1, (t - v.in.t) / 0.25), p = L.plats[v.in.d];
      if (e >= 1) return;
      x = v.in.x + (p.x + p.w / 2 - v.in.x) * e - 8; y = v.in.y + (p.y + 10 - v.in.y) * e - 7;
      genom(1 - e * 0.6, () => rita(ik, Math.round(x + 4), Math.round(y)));
      return;
    }
    const e = Math.min(1, Math.max(0, (a - i * 0.05) / FLYG_IN));
    if (e < 1) { const ee = e * e * (3 - 2 * e); x = P.lx - 8 + (s.x - P.lx + 8) * ee; y = P.ly - 7 + (s.y - P.ly + 7) * ee - Math.sin(e * Math.PI) * 24; }
    else if (v.fran) {
      const f = Math.min(1, (t - v.fran.t) / 0.2);
      if (f >= 1) v.fran = null; else { x = v.fran.x - 8 + (s.x - v.fran.x + 8) * f; y = v.fran.y - 7 + (s.y - v.fran.y + 7) * f; }
    }
    if (haller === i) { x = finger.x - 8; y = finger.y - 10; markskugga(finger.x, finger.y + 5, 6); }
    x = Math.round(x); y = Math.round(y);
    rita(kart, x + 3, y + 5); rita(ik, x + Math.round((16 - ik.width) / 2), y - 1);
    if (e >= 1) yta('packa_v' + i, s.x - 2, s.y - 3, SLOT - 2, 18, null, { ljud: null, marg: 1, slapp: (sx, sy, drog) => slappa(i, sx, sy, drog, performance.now() / 1000, matY) });
  });
}
