// Supermarket Tycoon – människorna i butiken: kunder, stamkunder och personalen (grön butiksskjorta med vit krage),
// sedda snett ovanifrån i Pixelcity-stilen: fyra toner per färg (ljus mot varmt vitt, skugga mot blålila), små ögon,
// mörklila kontur. Gången har fyra steg (benen växlar och kroppen guppar en punkt). Allt slumpas ur ett frö och cachas.
import { Pix, mul, mix, spegla, OUT, GREEN, RED } from './pix.js';

const ton = (c) => ({ hi: mix(mul(c, 1.12), 0xfff4e0, 0.12), base: c, lo: mix(mul(c, 0.74), 0x2a1f3a, 0.12), dk: mix(mul(c, 0.5), 0x1a1426, 0.2) });
const HUD = [0xf6d7bf, 0xeec3a0, 0xe0a97f, 0xc68a5c, 0x8a5a3a].map(ton);
const HAR = [0x4a2e1c, 0xd9a95c, 0xb7392b, 0x241c1e, 0xa5692f, 0xd8d4cc].map(ton);
const TROJA = [0xd9433b, 0x3a7bd5, 0xf0b429, 0x8e5bd1, 0xe87aa8, 0x46a35a, 0xe07a2e, 0x2aa39a, 0xf4f1ea].map(ton);
const BYXA = [0x3f5f8f, 0x5a5e68, 0x6a4a30, 0x2d3a5c].map(ton);
const UNIFORM = ton(GREEN), OGA = 0x2a1c2a, SKO = [0x3a3640, 0x1c1a20], VIT = 0xf4f1ea;

function slump(fro) { let s = (fro * 2654435761) >>> 0; return () => { s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0; return s / 4294967296; }; }
// utseendet ur ett frö (o: gammal, barn, lang, keps, personal)
export function utseende(fro, o = {}) {
  const r = slump(fro + 1);
  const u = {
    hud: Math.floor(r() * HUD.length), har: Math.floor(r() * 5), troja: Math.floor(r() * TROJA.length), byxa: Math.floor(r() * BYXA.length),
    lang: r() < 0.45, keps: r() < 0.15, barn: r() < 0.12, gammal: r() < 0.12, korg: r() < 0.7, ...o,
  };
  if (u.gammal) u.har = 5;
  u.nyckel = `${u.hud}${u.har}${u.troja}${u.byxa}${+u.lang}${+u.keps}${+u.barn}${+u.gammal}${+!!u.personal}${u.forkl ?? ''}`;
  return u;
}
// En figur på 16 × 25 bildpunkter: vuxen 22 hög (barn 18) med huvudet 10 brett. Riktning 0 ner, 1 upp, 2 vänster,
// 3 höger (spegelvänd 2). Fötterna står på rad 23.
const minne = new Map();
export function figur(u, rikt = 0, steg = 0) {
  const k = `${u.nyckel}:${rikt}:${steg}`;
  let b = minne.get(k);
  if (b) return b;
  const P = new Pix(16, 25);
  const hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? UNIFORM : TROJA[u.troja], by = BYXA[u.byxa];
  const gupp = steg % 2 === 1 ? 1 : 0, sida = rikt >= 2;
  const kh = u.barn ? 5 : 7, bh = u.barn ? 3 : 5;
  const ft = 23, bt = ft - bh, kt = bt - kh, ht = kt - 9 + gupp, ky = kt + gupp, kk = kh - gupp;
  const r = (x, y, w, h, c) => P.rect(x, y, w, h, c), px = (x, y, c) => P.px(x, y, c);
  const kind = mix(hy.base, 0xe8707a, 0.45);
  if (!sida) {
    // benen: det lyfta benets sko sitter en rad högre
    const v = steg === 1 ? 1 : 0, h = steg === 3 ? 1 : 0;
    r(4, bt, 8, 1, by.base); px(11, bt, by.lo);
    r(4, bt + 1, 3, bh - 1 - v, by.base); r(9, bt + 1, 3, bh - 1 - h, by.base); r(4, bt + 1, 1, bh - 1 - v, by.hi); r(6, bt + 1, 1, bh - 1 - v, by.lo); r(11, bt + 1, 1, bh - 1 - h, by.lo);
    r(3, ft - v, 4, 1, SKO[0]); r(9, ft - h, 4, 1, SKO[0]); px(6, ft - v, SKO[1]); px(12, ft - h, SKO[1]);
    // kroppen
    r(4, ky, 8, kk, tr.base); r(4, ky, 1, kk, tr.hi); r(11, ky, 1, kk, tr.lo); r(5, ky + kk - 1, 6, 1, tr.lo);
    // armarna svänger med stegen: ärm och hand
    const a1 = steg === 1 ? -1 : steg === 3 ? 1 : 0, al = Math.max(2, kk - 3);
    r(2, ky + a1 + 1, 2, al, tr.base); r(2, ky + a1 + 1, 1, al, tr.hi); r(12, ky - a1 + 1, 2, al, tr.lo); px(12, ky - a1 + 1, tr.base);
    r(2, ky + a1 + 1 + al, 2, 1, hy.base); r(12, ky - a1 + 1 + al, 2, 1, hy.lo);
    if (u.personal && rikt === 0) { px(7, ky, VIT); px(8, ky, VIT); px(8, ky + 2, VIT); if (kk > 5) px(8, ky + 4, VIT); px(5, ky + 2, 0xf8d838); }
    if (u.personal && rikt === 1) r(5, ky + kk - 2, 6, 1, tr.dk);
    // huvudet
    if (rikt === 1) {
      r(4, ht, 8, 1, ha.base); r(3, ht + 1, 10, 7, ha.base); r(5, ht, 4, 1, ha.hi); px(4, ht + 1, ha.hi); r(12, ht + 2, 1, 6, ha.lo); r(4, ht + 7, 8, 1, ha.lo);
      r(5, ht + 8, 6, 1, hy.lo);
      if (u.lang) { r(3, ht + 8, 10, 3, ha.base); r(12, ht + 8, 1, 3, ha.lo); r(4, ht + 10, 8, 1, ha.lo); }
    } else {
      r(4, ht + 3, 8, 5, hy.base); r(5, ht + 8, 6, 1, hy.lo); r(11, ht + 4, 1, 4, hy.lo); r(4, ht + 3, 8, 1, hy.lo);
      r(4, ht, 8, 1, ha.base); r(3, ht + 1, 10, 2, ha.base); r(5, ht, 4, 1, ha.hi); px(4, ht + 1, ha.hi);
      r(3, ht + 3, 1, 2, ha.base); r(12, ht + 3, 1, 2, ha.lo); r(4, ht + 3, 3, 1, ha.base); px(11, ht + 3, ha.lo); px(12, ht + 1, ha.lo); px(12, ht + 2, ha.lo);
      if (u.lang) { r(3, ht + 5, 1, 5, ha.base); r(12, ht + 5, 1, 5, ha.lo); }
      r(6, ht + 5, 1, 2, OGA); r(9, ht + 5, 1, 2, OGA);
      px(5, ht + 7, kind); px(10, ht + 7, kind); r(7, ht + 7, 2, 1, hy.lo);
      if (u.gammal) { r(5, ht + 5, 6, 1, 0x6a6e78); px(6, ht + 5, OGA); px(9, ht + 5, OGA); px(6, ht + 6, hy.base); px(9, ht + 6, hy.base); }
    }
    if (u.keps) { r(4, ht - 1, 8, 1, 0xe0303a); r(3, ht, 10, 2, 0xe0303a); r(5, ht - 1, 4, 1, 0xf47a6e); r(12, ht, 1, 2, 0x8a1a22); if (rikt === 0) r(3, ht + 2, 10, 1, 0x8a1a22); }
  } else {
    // från sidan (vänd åt vänster): benen kliver
    const kliv = steg === 1 ? 2 : steg === 3 ? -2 : 0, bx = 6 - Math.max(0, kliv), fx = 6 + Math.min(0, kliv) + (kliv ? 2 : 0);
    r(bx, bt, 3, bh, by.lo); r(fx, bt, 3, bh, by.base); r(fx, bt, 1, bh, by.hi);
    r(bx - 1, ft, 4, 1, SKO[1]); r(fx - 1, ft, 4, 1, SKO[0]);
    r(5, ky, 6, kk, tr.base); r(5, ky, 1, kk, tr.hi); r(10, ky, 1, kk, tr.lo); r(6, ky + kk - 1, 4, 1, tr.lo);
    if (u.personal) { px(5, ky, VIT); px(5, ky + 2, 0xf8d838); }
    const arm = steg === 1 ? -1 : steg === 3 ? 1 : 0, al = Math.max(2, kk - 3);
    r(7 + arm, ky + 1, 2, al, tr.lo); r(7 + arm, ky + 1, 1, al, tr.base); r(7 + arm, ky + 1 + al, 2, 1, hy.base);
    // huvudet: ansiktet åt vänster, håret bak och upptill
    r(4, ht + 3, 7, 5, hy.base); r(5, ht + 8, 5, 1, hy.lo); px(3, ht + 6, hy.base);
    r(5, ht, 7, 1, ha.base); r(4, ht + 1, 9, 2, ha.base); r(6, ht, 4, 1, ha.hi); px(5, ht + 1, ha.hi); r(9, ht + 3, 4, 5, ha.base); r(12, ht + 2, 1, 6, ha.lo); px(4, ht + 3, ha.base); r(9, ht + 7, 3, 1, ha.lo);
    if (u.lang) { r(10, ht + 8, 3, 3, ha.base); r(12, ht + 8, 1, 3, ha.lo); }
    r(5, ht + 5, 1, 2, OGA); px(6, ht + 7, kind);
    if (u.gammal) { r(4, ht + 5, 4, 1, 0x6a6e78); px(5, ht + 5, OGA); px(5, ht + 6, hy.base); }
    if (u.keps) { r(5, ht - 1, 7, 1, 0xe0303a); r(4, ht, 9, 2, 0xe0303a); r(6, ht - 1, 4, 1, 0xf47a6e); r(1, ht + 2, 5, 1, 0x8a1a22); }
  }
  P.outline(OUT, 0.6);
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
  const P = new Pix(14, 14), hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? UNIFORM : TROJA[u.troja];
  P.rect(2, 10, 10, 3, tr.base); P.rect(2, 10, 10, 1, tr.hi); P.rect(11, 10, 1, 3, tr.lo);
  if (u.personal) { P.px(6, 10, VIT); P.px(7, 10, VIT); }
  P.rect(3, 3, 8, 6, hy.base); P.rect(4, 9, 6, 1, hy.lo); P.rect(10, 4, 1, 5, hy.lo); P.rect(5, 10, 4, 1, hy.lo);
  P.rect(3, 1, 8, 3, ha.base); P.rect(4, 1, 4, 1, ha.hi); P.rect(2, 2, 1, 4, ha.base); P.rect(11, 2, 1, 4, ha.lo); P.px(10, 3, ha.lo);
  if (u.lang) { P.rect(2, 4, 1, 6, ha.base); P.rect(11, 4, 1, 6, ha.lo); }
  P.rect(5, 5, 1, 2, OGA); P.rect(8, 5, 1, 2, OGA);
  P.px(4, 7, mix(hy.base, 0xe8707a, 0.45)); P.px(9, 7, mix(hy.base, 0xe8707a, 0.45)); P.rect(6, 8, 2, 1, hy.lo);
  if (u.gammal) P.rect(4, 5, 6, 1, 0x6a6e78);
  if (u.keps) { P.rect(3, 1, 8, 2, 0xe0303a); P.rect(4, 1, 4, 1, 0xf47a6e); P.rect(2, 3, 10, 1, 0x8a1a22); }
  P.outline(OUT, 0.6); b = P.flush(); portMinne.set(u.nyckel, b);
  return b;
}
