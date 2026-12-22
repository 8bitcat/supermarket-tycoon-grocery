// Supermarket Tycoon – människorna i butiken: kunder, stamkunder och personalen (grön butiksskjorta med vit krage),
// sedda snett ovanifrån i Pixelcity-stilen: fyra toner per färg (ljus mot varmt gult, skugga mot plommon), sju frisyrer
// och sju klädslar, runda huvuden och en kontur i grannfärgens djupa ton. Gången har fyra steg (benen växlar och kroppen guppar en punkt). Allt slumpas ur ett frö och cachas.
import { Pix, mul, mix, spegla, OUT, GREEN, RED } from './pix.js';

const ton = (c) => ({ hi: mix(mul(c, 1.12), 0xfff0d0, 0.24), base: c, lo: mix(mul(c, 0.76), 0x3a1f3a, 0.12), dk: mix(mul(c, 0.52), 0x24142a, 0.2) });
const HUD = [0xf8d8bc, 0xf0c39c, 0xdfa578, 0xb87a4e, 0x855434].map(ton);
const HAR = [0x5a3620, 0xe2b058, 0xc0482a, 0x2e2228, 0xa8662c, 0xdcd6cc].map(ton);
const TROJA = [0xd8453a, 0x3f7fd0, 0xf0b63a, 0x8e60c8, 0xe8809c, 0x4fa858, 0xe5813a, 0x36a59a, 0xf6efe0].map(ton);
const BYXA = [0x44659a, 0x646070, 0x7a5638, 0x34406a].map(ton);
const UNIFORM = ton(GREEN), OGA = 0x2e1c26, VIT = 0xfff6e6, SKO = [0x5a4038, 0x33242a], KEPS = ton(0xdc3a34);

function slump(fro) { let s = (fro * 2654435761) >>> 0; return () => { s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0; return s / 4294967296; }; }
// utseendet ur ett frö (o: gammal, barn, lang, keps, personal). fris = frisyren, plagg = klädseln (se figur nedan)
export function utseende(fro, o = {}) {
  const r = slump(fro + 1);
  const u = {
    hud: Math.floor(r() * HUD.length), har: Math.floor(r() * 5), troja: Math.floor(r() * TROJA.length), byxa: Math.floor(r() * BYXA.length),
    lang: r() < 0.45, keps: r() < 0.15, barn: r() < 0.12, gammal: r() < 0.12, korg: r() < 0.7, ...o,
  };
  if (u.gammal) u.har = 5;
  const f = r(), p = r();
  // långt hår: page, utsläppt, knut eller hästsvans; kort: sidbena, lockigt eller kort och skägg
  u.fris = u.lang ? (u.gammal ? 'knut' : ['page', 'lang', 'knut', 'svans'][Math.floor(f * 4)]) : u.gammal && !u.barn ? 'flint' : f < 0.5 || u.barn ? 'kort' : f < 0.78 ? 'lock' : 'skagg';
  u.plagg = u.personal ? 'personal' : u.lang && p < 0.4 ? 'klanning' : ['troja', 'rand', 'jacka', 'hangsle', 'skjorta'][Math.floor(p * 5)];
  u.nyckel = `${u.hud}${u.har}${u.troja}${u.byxa}${+u.lang}${+u.keps}${+u.barn}${+u.gammal}${+!!u.personal}${u.forkl ?? ''}${u.fris}${u.plagg}`;
  return u;
}
// En figur på 16 × 25 bildpunkter: vuxen 22 hög (barn 18) med runt huvud, 10 brett. Riktning 0 ner, 1 upp, 2 vänster,
// 3 höger (spegelvänd 2). Fötterna står på rad 23.
const minne = new Map();
export function figur(u, rikt = 0, steg = 0) {
  const k = `${u.nyckel}:${rikt}:${steg}`;
  let b = minne.get(k);
  if (b) return b;
  const P = new Pix(16, 25);
  const hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? UNIFORM : TROJA[u.troja], by = BYXA[u.byxa];
  const gupp = steg % 2 === 1 ? 1 : 0, sida = rikt >= 2, kjol = u.plagg === 'klanning';
  const kh = u.barn ? 5 : 7, bh = u.barn ? 3 : 5;
  const ft = 23, bt = ft - bh, kt = bt - kh, ht = kt - 9 + gupp, ky = kt + gupp, kk = kh - gupp;
  const r = (x, y, w, h, c) => P.rect(x, y, w, h, c), px = (x, y, c) => P.px(x, y, c);
  const kind = mix(hy.base, 0xf0645a, 0.42), mun = mix(hy.dk, 0xb03a3a, 0.45), ben = kjol ? hy : by;
  // plaggets mönster på kroppen, från x0 till x1
  const monster = (x0, x1) => {
    const w = x1 - x0 + 1, m = (x0 + x1) >> 1;
    if (u.plagg === 'rand') for (let y = 1; y < kk; y += 2) { r(x0, ky + y, w, 1, mix(tr.base, VIT, 0.72)); px(x1, ky + y, mix(tr.lo, VIT, 0.5)); }
    if (rikt === 1) { if (u.plagg === 'hangsle') { px(x0 + 1, ky, by.base); px(x1 - 1, ky, by.base); px(x0 + 2, ky + 1, by.base); px(x1 - 2, ky + 1, by.base); r(x0, ky + 2, w, kk - 2, by.base); r(x1, ky + 2, 1, kk - 2, by.lo); } return; }
    if (u.plagg === 'jacka') { const v = sida ? 1 : 2; r(sida ? x0 : m, ky, v, kk, VIT); px(sida ? x0 : m, ky + kk - 1, 0xd8c8b4); px(sida ? x0 + 1 : m - 1, ky, tr.hi); if (!sida) { px(m + 2, ky, tr.lo); r(m - 1, ky + 1, 1, kk - 1, tr.lo); r(m + 2, ky + 1, 1, kk - 1, tr.dk); } }
    if (u.plagg === 'hangsle') { if (!sida) { px(x0 + 1, ky, by.hi); px(x1 - 1, ky, by.base); } r(sida ? x0 : x0 + 1, ky + 2, sida ? 4 : w - 2, kk - 2, by.base); if (!sida) { r(x0 + 1, ky + 1, 1, 1, by.hi); r(x1 - 1, ky + 1, 1, 1, by.base); r(x0 + 1, ky + 2, w - 2, 1, by.hi); px(m, ky + 4, by.lo); px(m + 1, ky + 4, by.lo); } }
    if (u.plagg === 'skjorta' && !sida) { px(m - 1, ky, VIT); px(m + 2, ky, VIT); r(m, ky + 1, 1, kk - 1, tr.lo); for (let y = 2; y < kk; y += 2) px(m + 1, ky + y, VIT); }
    if (kjol && !sida) { px(m, ky, hy.base); px(m + 1, ky, hy.lo); r(x0, ky + kk - 3, w, 1, tr.dk); }
    if (u.plagg === 'troja') r(sida ? x0 : m - 1, ky, sida ? 2 : 4, 1, tr.lo);
  };
  if (!sida) {
    // benen: det lyfta benets sko sitter en rad högre
    const v = steg === 1 ? 1 : 0, h = steg === 3 ? 1 : 0;
    if (!kjol) { r(4, bt, 8, 1, by.base); px(11, bt, by.lo); }
    for (const [x, l] of [[4, v], [9, h]]) { r(x, bt + 1, 3, bh - 1 - l, ben.base); r(x, bt + 1, 1, bh - 1 - l, x === 4 ? ben.hi : ben.base); r(x + 2, bt + 1, 1, bh - 1 - l, ben.lo); r(x, ft - l, 3, 1, SKO[0]); px(x + 2, ft - l, SKO[1]); if (rikt === 0) px(x === 4 ? 3 : 12, ft - l, SKO[x === 4 ? 0 : 1]); }
    if (kjol) { const n = Math.min(3, bh - 1); for (let y = 0; y < n; y++) { const e = y > 0 ? 1 : 0; r(4 - e, bt + y, 8 + 2 * e, 1, y === n - 1 ? tr.lo : tr.base); px(4 - e, bt + y, tr.hi); px(11 + e, bt + y, tr.lo); if (y < n - 1) px(8, bt + y, tr.lo); } }
    // kroppen med runda axlar
    r(4, ky, 8, kk, tr.base); r(4, ky + 1, 1, kk - 1, tr.hi); r(11, ky, 1, kk, tr.lo); r(5, ky + kk - 1, 6, 1, tr.lo); r(4, ky, 3, 1, tr.hi);
    monster(4, 11);
    // armarna svänger med stegen: ärm med ljus axel, och hand
    const a1 = steg === 1 ? -1 : steg === 3 ? 1 : 0, al = Math.max(2, kk - 3), kort = kjol ? 1 : 0;
    r(2, ky + a1 + 1, 2, al, kort ? hy.base : tr.base); r(2, ky + a1 + 1, 2, 1, tr.hi); r(2, ky + a1 + 2, 1, al - 1, kort ? hy.hi : tr.hi); r(3, ky + a1 + 3, 1, al - 2, kort ? hy.lo : tr.lo);
    r(12, ky - a1 + 1, 2, al, kort ? hy.lo : tr.lo); r(12, ky - a1 + 1, 2, 1, tr.base);
    r(2, ky + a1 + 1 + al, 2, 1, hy.base); r(12, ky - a1 + 1 + al, 2, 1, hy.lo);
    if (u.personal) {
      if (rikt === 0) {
        // vit krage, förkläde i mörkare grönt med ficka, och en gul namnbricka
        px(6, ky, VIT); px(9, ky, VIT); px(7, ky, hy.lo); px(8, ky, hy.lo); px(7, ky + 1, VIT); px(8, ky + 1, VIT);
        r(5, ky + 2, 6, kk - 2, tr.dk); r(5, ky + 2, 6, 1, tr.lo); r(6, ky + 4, 4, 1, tr.lo); px(9, ky + 2, 0xffe070); px(10, ky + 2, 0xe0a830); r(5, bt, 6, 1, tr.dk);
      } else { r(4, ky + 3, 8, 1, tr.dk); px(7, ky + 4, tr.dk); px(8, ky + 5, tr.dk); px(6, ky + 5, tr.dk); }
    }
    // huvudet
    if (rikt === 1) {
      r(5, ht, 6, 1, ha.base); r(4, ht + 1, 8, 1, ha.base); r(3, ht + 2, 10, 5, ha.base); r(4, ht + 7, 8, 1, ha.lo); r(12, ht + 3, 1, 4, ha.lo); r(5, ht + 1, 3, 1, ha.hi); r(4, ht + 2, 2, 1, ha.hi); px(4, ht + 3, ha.hi);
      r(6, ht + 8, 4, 1, hy.lo); px(9, ht + 5, ha.lo); px(8, ht + 6, ha.lo); px(6, ht + 4, ha.lo);
      if (u.fris === 'flint') { r(5, ht, 6, 3, hy.base); r(4, ht + 1, 8, 2, hy.base); r(5, ht + 1, 2, 1, hy.hi); r(11, ht + 1, 1, 2, hy.lo); }
      if (u.fris === 'page') { r(3, ht + 7, 10, 2, ha.base); r(4, ht + 8, 8, 1, ha.lo); r(12, ht + 7, 1, 2, ha.lo); }
      if (u.fris === 'lang') { r(3, ht + 7, 10, 4, ha.base); r(12, ht + 7, 1, 4, ha.lo); r(4, ht + 10, 8, 1, ha.lo); for (const x of [5, 8, 10]) r(x, ht + 7, 1, 3, ha.lo); r(4, ht + 6, 1, 4, ha.hi); }
      if (u.fris === 'svans') { r(6, ht + 5, 4, 1, 0xe85a5a); r(6, ht + 6, 4, 6, ha.base); r(9, ht + 6, 1, 6, ha.lo); r(6, ht + 6, 1, 4, ha.hi); r(7, ht + 12, 2, 1, ha.lo); }
    } else {
      // ansiktet: runda kinder, öron och haka
      r(4, ht + 2, 8, 6, hy.base); r(5, ht + 8, 6, 1, hy.lo); r(11, ht + 5, 1, 3, hy.lo); px(3, ht + 5, hy.base); px(12, ht + 5, hy.lo); px(3, ht + 6, hy.lo); r(5, ht + 4, 2, 1, hy.hi);
      px(4, ht + 7, hy.lo);
      // luggen och håret
      if (u.fris === 'flint') { r(5, ht, 6, 2, hy.base); r(4, ht + 1, 8, 1, hy.base); r(5, ht, 3, 1, hy.hi); r(3, ht + 2, 1, 4, ha.base); r(12, ht + 2, 1, 4, ha.lo); px(4, ht + 2, ha.base); px(11, ht + 2, ha.lo); px(3, ht + 6, hy.lo); }
      else {
        r(5, ht, 6, 1, ha.base); r(4, ht + 1, 8, 1, ha.base); r(3, ht + 2, 10, 1, ha.base); r(5, ht, 3, 1, ha.hi); r(4, ht + 1, 3, 1, ha.hi); px(11, ht + 1, ha.lo); px(12, ht + 2, ha.lo);
        r(3, ht + 3, 1, 2, ha.base); r(12, ht + 3, 1, 2, ha.lo); r(4, ht + 3, 4, 1, ha.base); px(4, ht + 4, ha.base); px(11, ht + 3, ha.lo); px(10, ht + 3, ha.lo); px(7, ht + 3, ha.lo);
      }
      if (u.fris === 'page') { r(3, ht + 3, 1, 5, ha.base); r(12, ht + 3, 1, 5, ha.lo); px(4, ht + 7, ha.lo); px(11, ht + 7, ha.lo); px(3, ht + 8, ha.lo); px(12, ht + 8, ha.dk); }
      if (u.fris === 'lang') { r(3, ht + 3, 1, 8, ha.base); r(12, ht + 3, 1, 8, ha.lo); r(2, ht + 6, 1, 4, ha.base); r(13, ht + 6, 1, 4, ha.lo); px(3, ht + 4, ha.hi); }
      if (u.fris === 'svans') { r(13, ht + 3, 1, 5, ha.base); px(12, ht + 3, 0xe85a5a); px(13, ht + 8, ha.lo); }
      r(6, ht + 5, 1, 2, OGA); r(9, ht + 5, 1, 2, OGA);
      px(5, ht + 7, kind); px(10, ht + 7, kind); r(7, ht + 7, 2, 1, mun);
      if (u.fris === 'skagg') { r(4, ht + 7, 8, 1, ha.base); r(5, ht + 8, 6, 1, ha.lo); r(7, ht + 7, 2, 1, mun); px(4, ht + 6, ha.base); px(11, ht + 6, ha.lo); }
      if (u.gammal) { const g = 0x8a7a70; r(5, ht + 4, 2, 1, g); r(9, ht + 4, 2, 1, g); px(7, ht + 5, g); px(8, ht + 5, g); px(5, ht + 5, 0xe8f0f0); px(10, ht + 5, 0xe8f0f0); if (u.fris === 'flint') r(6, ht + 7, 4, 1, ha.base); }
    }
    if (u.fris === 'knut') { r(6, ht - 2, 4, 2, ha.base); r(6, ht - 2, 2, 1, ha.hi); r(9, ht - 1, 1, 1, ha.lo); r(7, ht, 2, 1, ha.lo); }
    if (u.fris === 'lock') { for (const [x, y] of [[4, -1], [7, -1], [10, -1], [2, 1], [13, 1], [2, 4], [13, 4]]) r(x, ht + y, x === 2 || x === 13 ? 1 : 2, x === 2 || x === 13 ? 2 : 1, x > 9 ? ha.lo : ha.base); px(5, ht - 1, ha.hi); px(8, ht - 1, ha.hi); px(6, ht + 1, ha.lo); px(9, ht + 1, ha.lo); px(4, ht + 2, ha.hi); }
    if (u.keps) { r(5, ht - 1, 6, 1, KEPS.base); r(4, ht, 8, 1, KEPS.base); r(3, ht + 1, 10, 2, KEPS.base); r(5, ht - 1, 3, 1, KEPS.hi); r(4, ht, 3, 1, KEPS.hi); r(11, ht, 1, 1, KEPS.lo); r(12, ht + 1, 1, 2, KEPS.lo); if (rikt === 0) { r(3, ht + 3, 10, 1, KEPS.dk); r(7, ht + 1, 2, 1, VIT); } else { r(6, ht + 2, 4, 1, KEPS.lo); } }
  } else {
    // från sidan (vänd åt vänster): benen kliver
    const kliv = steg === 1 ? 2 : steg === 3 ? -2 : 0, bx = 6 - Math.max(0, kliv), fx = 6 + Math.min(0, kliv) + (kliv ? 2 : 0);
    r(bx, bt, 3, bh, ben.lo); r(fx, bt, 3, bh, ben.base); r(fx, bt, 1, bh, ben.hi); r(fx + 2, bt + 1, 1, bh - 1, ben.lo);
    r(bx - 1, ft, 4, 1, SKO[1]); r(fx - 1, ft, 4, 1, SKO[0]); px(fx + 2, ft, SKO[1]);
    if (kjol) { const n = Math.min(3, bh - 1); for (let y = 0; y < n; y++) { r(5 - (y > 0 ? 1 : 0), bt + y, 6 + (y > 0 ? 2 : 0), 1, y === n - 1 ? tr.lo : tr.base); px(5 - (y > 0 ? 1 : 0), bt + y, tr.hi); } }
    r(5, ky, 6, kk, tr.base); r(5, ky + 1, 1, kk - 1, tr.hi); r(10, ky, 1, kk, tr.lo); r(6, ky + kk - 1, 4, 1, tr.lo); r(5, ky, 3, 1, tr.hi);
    monster(5, 10);
    if (u.personal) { px(5, ky, VIT); r(5, ky + 2, 3, kk - 2, tr.dk); r(5, ky + 2, 3, 1, tr.lo); px(6, ky + 2, 0xffe070); r(5, bt, 3, 1, tr.dk); }
    const arm = steg === 1 ? -1 : steg === 3 ? 1 : 0, al = Math.max(2, kk - 3), am = kjol ? hy : tr;
    r(7 + arm, ky + 1, 3, 1, tr.hi); r(7 + arm, ky + 2, 2, al - 1, am.base); r(9 + arm, ky + 1, 1, al, tr.lo); r(7 + arm, ky + 1 + al, 2, 1, hy.base); px(8 + arm, ky + 1 + al, hy.lo);
    // huvudet: ansiktet åt vänster med näsa, håret bak och upptill
    r(4, ht + 2, 8, 6, hy.base); r(5, ht + 8, 5, 1, hy.lo); px(3, ht + 6, hy.base); px(5, ht + 4, hy.hi);
    if (u.fris === 'flint') { r(5, ht, 6, 2, hy.base); r(4, ht + 1, 8, 1, hy.base); r(5, ht, 3, 1, hy.hi); r(9, ht + 2, 4, 5, ha.base); r(12, ht + 3, 1, 4, ha.lo); r(9, ht + 6, 3, 1, ha.lo); px(9, ht + 4, hy.lo); }
    else {
      r(5, ht, 6, 1, ha.base); r(4, ht + 1, 8, 1, ha.base); r(4, ht + 2, 9, 1, ha.base); r(5, ht, 3, 1, ha.hi); r(4, ht + 1, 4, 1, ha.hi); r(9, ht + 3, 4, 4, ha.base); r(12, ht + 3, 1, 4, ha.lo); r(9, ht + 7, 3, 1, ha.lo); px(4, ht + 3, ha.base); px(5, ht + 3, ha.base); px(6, ht + 3, ha.lo); px(8, ht + 3, ha.lo);
      px(8, ht + 5, hy.lo); px(8, ht + 6, hy.lo);   // örat
    }
    if (u.fris === 'page') { r(9, ht + 7, 4, 2, ha.base); r(12, ht + 7, 1, 2, ha.lo); r(9, ht + 8, 3, 1, ha.lo); }
    if (u.fris === 'lang') { r(9, ht + 7, 4, 4, ha.base); r(12, ht + 7, 1, 4, ha.lo); r(10, ht + 10, 3, 1, ha.lo); r(10, ht + 6, 1, 3, ha.lo); }
    if (u.fris === 'svans') { px(13, ht + 3, 0xe85a5a); px(12, ht + 3, 0xe85a5a); r(13, ht + 4, 2, 5, ha.base); r(14, ht + 5, 1, 4, ha.lo); px(13, ht + 9, ha.lo); }
    if (u.fris === 'knut') { r(10, ht - 2, 4, 3, ha.base); r(10, ht - 2, 2, 1, ha.hi); r(13, ht - 1, 1, 2, ha.lo); }
    if (u.fris === 'lock') { for (const [x, y] of [[5, -1], [8, -1], [11, 0], [13, 2], [13, 5], [3, 1]]) r(x, ht + y, 2 - (x === 13 || x === 3 ? 1 : 0), x === 13 ? 2 : 1, x > 10 ? ha.lo : ha.base); px(6, ht - 1, ha.hi); px(8, ht + 1, ha.lo); px(10, ht + 4, ha.lo); px(11, ht + 6, ha.hi); }
    r(5, ht + 5, 1, 2, OGA); px(6, ht + 7, kind); px(4, ht + 7, mun);
    if (u.fris === 'skagg') { r(4, ht + 7, 6, 1, ha.base); r(5, ht + 8, 5, 1, ha.lo); px(4, ht + 7, mun); px(8, ht + 6, ha.base); }
    if (u.gammal) { r(4, ht + 4, 3, 1, 0x8a7a70); px(7, ht + 5, 0x8a7a70); px(4, ht + 5, 0xe8f0f0); if (u.fris === 'flint') r(4, ht + 7, 3, 1, ha.base); }
    if (u.keps) { r(5, ht - 1, 6, 1, KEPS.base); r(4, ht, 8, 1, KEPS.base); r(4, ht + 1, 9, 2, KEPS.base); r(5, ht - 1, 3, 1, KEPS.hi); r(4, ht, 3, 1, KEPS.hi); r(12, ht + 1, 1, 2, KEPS.lo); r(1, ht + 2, 6, 1, KEPS.dk); r(1, ht + 1, 3, 1, KEPS.base); }
  }
  P.outline(OUT, 0.7);
  b = P.flush();
  if (rikt === 3) b = spegla(b);
  minne.set(k, b);
  return b;
}
// s8: tomteluvan i december (ritas ovanpå figuren av scen.js, eftersom toppen sticker upp ovanför figurens bild).
// 14 × 10 med kontur: vit kant över pannan, röd luva som böjer sig bakåt och en vit tofs. spegel = vänd åt höger.
const luvMinne = new Map();
export function luva(spegel = false) {
  let b = luvMinne.get(spegel);
  if (b) return b;
  const P = new Pix(14, 10), R0 = 0xf47a6e, R1 = RED, R2 = 0x8a1a22;
  P.rect(8, 2, 2, 1, R1); P.rect(6, 3, 4, 1, R1); P.rect(3, 4, 6, 1, R1); P.rect(2, 5, 8, 1, R1);
  P.px(6, 3, R0); P.px(3, 4, R0); P.px(4, 4, R0); P.px(2, 5, R0); P.px(9, 3, R2); P.px(8, 4, R2); P.px(9, 5, R2);
  P.rect(10, 1, 2, 2, 0xffffff); P.px(11, 2, 0xc4c8d0);
  P.rect(1, 6, 10, 1, 0xffffff); P.rect(1, 7, 10, 1, 0xe4dfd2); P.px(10, 7, 0xc4c8d0);
  P.outline(OUT, 0.6);
  b = P.flush();
  if (spegel) b = spegla(b);
  luvMinne.set(spegel, b);
  return b;
}
// var luvan ritas i förhållande till figurens övre vänstra hörn (huvudets översta rad följer gungningen i steget)
export const luvaY = (u, steg) => (u.barn ? 6 : 2) + (steg % 2 === 1 ? 1 : 0) - 7;
export const FIGUR_W = 16, FIGUR_H = 25;
// ansiktet i rutorna (porträtt 14 × 14): ett förstorat huvud
const portMinne = new Map();
export function portratt(u) {
  let b = portMinne.get(u.nyckel);
  if (b) return b;
  // samma huvud som figurens, på en bröstbild: 14 × 14 med kontur
  const P = new Pix(14, 14), hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? UNIFORM : TROJA[u.troja], r = (x, y, w, h, c) => P.rect(x, y, w, h, c), px = (x, y, c) => P.px(x, y, c);
  r(2, 11, 10, 2, tr.base); r(3, 10, 8, 1, tr.base); r(3, 10, 3, 1, tr.hi); r(2, 11, 2, 1, tr.hi); r(11, 11, 1, 2, tr.lo); r(6, 10, 2, 1, hy.lo);
  if (u.personal) { px(5, 10, VIT); px(8, 10, VIT); px(9, 11, 0xffe070); } else if (u.plagg === 'rand') r(3, 12, 8, 1, mix(tr.base, VIT, 0.7));
  r(3, 3, 8, 6, hy.base); r(4, 9, 6, 1, hy.lo); r(10, 6, 1, 3, hy.lo); px(2, 6, hy.base); px(11, 6, hy.lo); r(4, 5, 2, 1, hy.hi);
  if (u.fris === 'flint') { r(4, 1, 6, 1, hy.base); r(3, 2, 8, 1, hy.base); r(4, 1, 3, 1, hy.hi); r(2, 3, 1, 3, ha.base); r(11, 3, 1, 3, ha.lo); }
  else { r(4, 1, 6, 1, ha.base); r(3, 2, 8, 1, ha.base); r(2, 3, 10, 1, ha.base); r(4, 1, 3, 1, ha.hi); r(3, 2, 3, 1, ha.hi); r(2, 4, 1, 2, ha.base); r(11, 4, 1, 2, ha.lo); r(3, 4, 3, 1, ha.base); px(10, 4, ha.lo); px(11, 3, ha.lo); }
  if (u.fris === 'page' || u.fris === 'svans') { r(2, 4, 1, 5, ha.base); r(11, 4, 1, 5, ha.lo); }
  if (u.fris === 'lang') { r(1, 6, 2, 5, ha.base); r(11, 6, 2, 5, ha.lo); r(2, 4, 1, 3, ha.base); }
  if (u.fris === 'knut') { r(5, 0, 4, 1, ha.base); px(5, 0, ha.hi); }
  if (u.fris === 'lock') { r(3, 0, 2, 1, ha.base); r(6, 0, 2, 1, ha.base); r(9, 0, 1, 1, ha.lo); r(1, 2, 1, 2, ha.base); r(12, 2, 1, 2, ha.lo); px(5, 2, ha.lo); px(8, 2, ha.lo); }
  r(5, 6, 1, 2, OGA); r(8, 6, 1, 2, OGA); px(4, 8, mix(hy.base, 0xf0645a, 0.42)); px(9, 8, mix(hy.base, 0xf0645a, 0.42)); r(6, 8, 2, 1, mix(hy.dk, 0xb03a3a, 0.45));
  if (u.fris === 'skagg') { r(3, 8, 8, 1, ha.base); r(4, 9, 6, 1, ha.lo); r(6, 8, 2, 1, 0xa84a40); }
  if (u.gammal) { r(4, 5, 2, 1, 0x8a7a70); r(8, 5, 2, 1, 0x8a7a70); r(6, 6, 2, 1, 0x8a7a70); px(4, 6, 0xe8f0f0); px(9, 6, 0xe8f0f0); }
  if (u.keps) { r(4, 0, 6, 1, KEPS.hi); r(3, 1, 8, 1, KEPS.base); r(2, 2, 10, 2, KEPS.base); r(3, 1, 3, 1, KEPS.hi); r(11, 2, 1, 2, KEPS.lo); r(2, 4, 10, 1, KEPS.dk); r(6, 2, 2, 1, VIT); }
  P.outline(OUT, 0.6); b = P.flush(); portMinne.set(u.nyckel, b);
  return b;
}
