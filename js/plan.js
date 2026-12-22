// Supermarket Tycoon – butikens planlösning i bildpunkter (s9: spelaren bygger butiken själv). Rutnätet (rutnat.js)
// ligger längst ner i mitten av skärmen; butiken är den del av det som spelaren har byggt ut, med bakväggen ovanför
// den översta raden och fasaden med entrén under den nedersta. Allt som står ute (hyllor, kassor, korgstationen och
// veckans stånd) får sina bildpunkter här, liksom väggens saker (anslagstavla, fönster, klocka och lagerdörr).
import { RUTA, MAX_K, MAX_R, SAKER } from './data.js';
import { HYLLA_H } from './ritverk.js';
import { lay, sakTyp, sakArg, ytaRekt, layVer } from './spar.js';
import { dorrRuta, utRuta, lagerRuta, vagRutor, framRutor, gangKarta, gar, ruta, nabara } from './rutnat.js';

export const L = { klar: false };
export const VAGG_H = 30, DORR_H = 22, KASSA_LW = 16, KASSA_LH = 34, GLIPA = 8, SIDA = 4, STAND_W = 28;
// figurerna är 16 bildpunkter breda och ritas från x − 8: närmare kanten än så går ingen
export const KANT = 9;
export const PARK_H = 40;
export function planera(top, w, h) {
  Object.assign(L, { klar: true, top, w, h, bot: top + h });
  L.gx0 = Math.floor((w - MAX_K * RUTA) / 2);
  // rutnätet står längst ner med parkeringen under (21 dec): upp till PARK_H bildpunkter, men så att namnskylten
  // ovanför den fullt utbyggda butiken fortfarande ryms; minst 12 (trottoaren) om det finns plats
  const behov = VAGG_H + GLIPA + MAX_R * RUTA + DORR_H, ledig = h - behov;
  L.gata = Math.max(0, Math.min(12, ledig), Math.min(PARK_H, ledig - 22));
  L.dorrY = L.bot - L.gata - DORR_H;
  L.gy0 = L.dorrY - MAX_R * RUTA;
  L.ver = -1;
  ordna();
}
// rutans övre vänstra hörn och punkten där en figur står i rutan (fötterna strax under hyllan ovanför)
export const rx = (c) => L.gx0 + c * RUTA;
export const ry = (r) => L.gy0 + r * RUTA;
export const punkt = (c, r) => ({ x: rx(c) + RUTA / 2, y: ry(r) + 5 });
export const rutaVid = (x, y) => ({ c: Math.floor((x - L.gx0) / RUTA), r: Math.floor((y - L.gy0) / RUTA) });
// räknar om butikens rektangel och var allt står (när något ställs ut, flyttas eller butiken byggs ut)
export function ordna() {
  if (!L.klar) return;
  L.ver = layVer;
  const R = ytaRekt();
  L.R = R;
  L.sx = rx(R.c0) - SIDA; L.sw = R.k * RUTA + 2 * SIDA;
  L.fy = ry(R.r0) - GLIPA;                     // golvets överkant (bakväggens fot)
  L.wy = L.fy - VAGG_H;                        // bakväggens överkant
  // de gamla namnen: radY0 = översta raden, kassaY = där kassorna börjar (för bubblornas gränser)
  L.radY0 = ry(R.r0);
  // ingången och utgången i nedersta raden (22 dec), lagerdörren uppe till höger
  const d = dorrRuta(), u = utRuta(), lr = lagerRuta();
  L.dorr = d; L.utR = u; L.lagerR = lr;
  L.in = { x: rx(d.c) + RUTA / 2, y: L.dorrY + 14 };
  L.ut = { x: rx(u.c) + RUTA / 2, y: L.dorrY + 14 };
  L.tva = d.c !== u.c;
  const vx0 = L.sx + SIDA, vx1 = L.sx + L.sw - SIDA;
  L.lagerDorr = { x: Math.min(vx1 - 25, rx(lr.c) + RUTA / 2 - 12), y: L.wy + 2, w: 24, h: 28, fot: punkt(lr.c, lr.r) };
  L.anslag = { x: vx0 + 2, y: L.wy + 6, w: 24, h: 16 };
  L.klocka = { x: Math.max(L.anslag.x + L.anslag.w + 6, Math.round((vx0 + vx1) / 2) - 7), y: L.wy + 3, w: 15, h: 15 };
  // fönstret bara om det ryms mellan anslagstavlan och klockan
  const fx = L.anslag.x + L.anslag.w + 5;
  L.fonster = fx + 26 + 4 <= L.klocka.x ? { x: fx, y: L.wy + 3 } : null;
  // skyltfönstret mellan dörrarna: kampanjaffischen i den bredaste fria biten, leveranslådan i en annan bit (helst
  // närmast ingången) eller längst till höger i affischens bit
  const fx0 = L.sx + SIDA + 2, fx1 = L.sx + L.sw - SIDA - 2, spann = [L.in.x, L.ut.x].map((x) => [x - 13, x + 13]).sort((a, b) => a[0] - b[0]);
  const bitar = [];
  let x0 = fx0;
  for (const [a, b] of spann) { if (a - x0 >= 6) bitar.push([x0, a]); x0 = Math.max(x0, b); }
  if (fx1 - x0 >= 6) bitar.push([x0, fx1]);
  bitar.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
  const aff = bitar[0] || [fx0, fx0 + 24], resten = bitar.slice(1).filter((b) => b[1] - b[0] >= 18).sort((a, b) => Math.abs((a[0] + a[1]) / 2 - L.in.x) - Math.abs((b[0] + b[1]) / 2 - L.in.x));
  if (resten.length) { const b = resten[0]; L.gava = { x: Math.round((b[0] + b[1]) / 2 - 7), y: L.dorrY + 4, w: 14, h: 13 }; L.affisch = { x: aff[0] + 1, max: aff[1] - aff[0] - 2 }; }
  else { L.gava = { x: aff[1] - 16, y: L.dorrY + 4, w: 14, h: 13 }; L.affisch = { x: aff[0] + 1, max: aff[1] - aff[0] - 22 }; }
  // det som står ute
  L.plats = {}; L.kassor = [null, null, null, null]; L.station = null; L.saker = [];
  for (const s of lay()) {
    const t = sakTyp(s.id), sk = SAKER[t], x = rx(s.c), y = ry(s.r), w = sk.w * RUTA, bot = y + sk.h * RUTA;
    const o = { id: s.id, c: s.c, r: s.r, x, y, w, rh: sk.h * RUTA, bot };
    L.saker.push(o);
    if (t === 'avd' || t === 'stand') {
      Object.assign(o, { y: bot - HYLLA_H, h: HYLLA_H, fram: framRutor(s.id, s.c, s.r), rx: x, ry: y });
      if (t === 'stand') { o.x = x + 2; o.w = STAND_W; L.plats.stand = o; } else L.plats[sakArg(s.id)] = o;
    } else if (t === 'kassa') {
      const kx = x + RUTA, ky = bot - KASSA_LH, i = +sakArg(s.id);
      L.kassor[i] = Object.assign(o, { ry: y, x: kx, y: ky, w: KASSA_LW, h: KASSA_LH, banaX: x + RUTA / 2, betalY: ry(s.r + 1) + 12, koY: ry(s.r) + 12, lane: { c: s.c, r: s.r } });
    } else if (t === 'station') { Object.assign(o, { h: sk.h * RUTA }); L.station = o; }
  }
  L.kassaY = Math.min(...L.kassor.filter(Boolean).map((k) => k.y), L.dorrY - KASSA_LH - 4);
}
export const ordnad = () => L.ver === layVer;

// ---------- vägarna i bildpunkter ----------
// en väg från figurens plats till en punkt: genom rutnätet, en ruta i taget, och sist punkten själv. Var och en går i
// sin egen fil (k.fil), så att kunderna inte staplas på varandra. Står figuren utanför butiken (på väg in) går den
// först in genom ingången, och den som ska ut går genom utgången.
export function vagMellan(a, b) {
  const fil = Math.max(-3, Math.min(3, Math.round((a.fil || 0) * 0.6)));
  const ut = [];
  let fran = rutaVid(a.x, a.y);
  if (a.y >= L.dorrY - 2) { const d = L.dorr; ut.push(punkt(d.c, d.r)); fran = { c: d.c, r: d.r }; }
  const till = rutaVid(b.x, b.y);
  if (b.y >= L.dorrY - 2) { till.c = L.utR.c; till.r = L.utR.r; }       // 22 dec: ut genom utgången
  const rutor = vagRutor(fran, till) || [];
  // bara hörnen behövs: punkter där riktningen byter
  for (let i = 0; i < rutor.length; i++) {
    const p = rutor[i], n = rutor[i + 1], f = rutor[i - 1] || fran;
    if (n && ((n.c - p.c === p.c - f.c) && (n.r - p.r === p.r - f.r))) continue;
    const q = punkt(p.c, p.r);
    ut.push({ x: q.x + fil, y: q.y + Math.round(fil / 2) });
  }
  ut.push({ x: b.x, y: b.y });
  return ut;
}
// var en kund (eller Olle) ställer sig vid hyllan: i en av rutorna framför den som går att nå
// r2-a5: med trangsel (x, y) → straff för andra kunders platser nära väljer kunden platsen framför hyllan där hon står
// friast och hennes kropp täcker minst av hyllornas lappar (lappen på hyllan nedanför sitter i samma rad som hon står i). Utan
// trangsel (Olle) som förut.
export function vidHyllan(p, r = Math.random(), trangsel = null) {
  const k = gangKarta(), n = nabara(k);
  const fria = (p.fram || []).filter((f) => gar(ruta(k, f.c, f.r)) && n[f.r * MAX_K + f.c]);
  const f = fria.length ? fria[Math.min(fria.length - 1, Math.floor(r * fria.length))] : (p.fram || [])[0] || { c: p.c, r: p.r + 1 };
  if (!trangsel) { const q = punkt(f.c, f.r); return { x: q.x + Math.round((r - 0.5) * 6), y: q.y, c: f.c, r: f.r }; }
  const lappar = Object.values(L.plats).map((o) => o.lapp).filter(Boolean);
  // figuren är 12 bred (utan armarna) och 25 hög, med fötterna i y
  const tacker = (x, y) => lappar.reduce((s, l) => s + Math.max(0, Math.min(l.x + l.w, x + 6) - Math.max(l.x, x - 6)) * Math.max(0, Math.min(l.y + l.h, y) - Math.max(l.y, y - 25)), 0);
  let bast = null;
  for (const g of fria.length ? fria : [f]) {
    const q = punkt(g.c, g.r);
    for (const dx of [-6, -3, 0, 3, 6]) {
      const poang = trangsel(q.x + dx, q.y) + tacker(q.x + dx, q.y) + Math.abs(dx - (r - 0.5) * 8) * 0.5;
      if (!bast || poang < bast.poang) bast = { poang, x: q.x + dx, y: q.y, c: g.c, r: g.r };
    }
  }
  return bast;
}
