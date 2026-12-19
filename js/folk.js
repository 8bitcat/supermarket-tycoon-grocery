// Supermarket Tycoon – människorna i butiken: kunder, stamkunder och personalen (grönt förkläde), sedda snett ovanifrån.
// Drömgården-proportioner (se figur()). Gången har fyra steg (benen växlar och kroppen guppar en punkt). Allt slumpas
// ur ett frö och cachas.
const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xffe8d8, 0xf6d2c0, 0xdaa898], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0x8c5a3c, 0x6c4028, 0x4c2c1c]];
const HAR = [[0x7c4a2a, 0x56321e, 0x3a2016], [0xf6d050, 0xd8a030, 0xa87020], [0xc23e3a, 0x8c2636, 0x5a1a22], [0x52404a, 0x2a1c1e, 0x1a1012], [0xe8b878, 0xc98e52, 0x96643c], [0xf0e4cc, 0xd8d0c0, 0xa8a090]];
const TROJA = [[0xff9a84, 0xe8604c, 0xa03a32], [0xb8d8ff, 0x5a90dc, 0x3d6cb8], [0xfff0a0, 0xf6d050, 0xc8962a], [0xe0b8f0, 0xa874d0, 0x7a4ca8], [0xffc8d0, 0xf4a0b0, 0xc87080], [0xa8d65a, 0x67a63e, 0x4c8a36], [0xffb878, 0xf08a3c, 0xb85c28], [0xa8e4f0, 0x6cc4e4, 0x3e9ad0], [0xfff8ec, 0xf0e4cc, 0xd8c8ac]];
const BYXA = [[0x5a90dc, 0x3d6cb8, 0x284a88], [0x8a8278, 0x645e58, 0x443e3c], [0xa46a3a, 0x7c4a2a, 0x56321e], [0x3d6cb8, 0x284a88, 0x1e3460]];
const OGA = 0x2a1c1e, GLIMT = 0xfff8ec, KIND = 0xf4a0b0, SKO = [0x7c4a2a, 0x56321e];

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
// En figur i Drömgårdens proportioner: 16 × 25 bildpunkter, vuxen ca 22 hög (barn 17) med stort huvud (8 × 8),
// ögon på 2 × 2 med gräddvit glimt, rosa kinder, hår i tre toner och kläder med ljus vänsterkant och skuggad högerkant.
// Riktning 0 ner, 1 upp, 2 vänster, 3 höger (spegelvänd 2). Fötterna står på rad 23.
const minne = new Map();
export function figur(u, rikt = 0, steg = 0) {
  const k = `${u.nyckel}:${rikt}:${steg}`;
  let b = minne.get(k);
  if (b) return b;
  const P = window.ARK.Pix(16, 25);
  const hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? TROJA[8] : TROJA[u.troja], by = BYXA[u.byxa];
  const gupp = steg % 2 === 1 ? 1 : 0, sida = rikt >= 2;
  const kh = u.barn ? 5 : 8, bh = u.barn ? 3 : 5;               // kroppens och benens höjd
  const ft = 23, bt = ft - bh, kt = bt - kh, ht = kt - 8 + gupp;  // fot-, ben-, kropps- och huvudrad
  const r = (x, y, w, h, c) => P.rect(x, y, w, h, c), px = (x, y, c) => P.px(x, y, c);
  const kropp = (x0, w) => { r(x0, kt + gupp, w, kh - gupp, tr[1]); r(x0, kt + gupp, 1, kh - gupp, tr[0]); r(x0 + w - 1, kt + gupp, 1, kh - gupp, tr[2]); r(x0, kt + kh - 1, w, 1, tr[2]); };
  if (!sida) {
    // ben och skor framifrån/bakifrån: benen växlar längd med stegen
    const v = steg === 1 ? 1 : 0, h = steg === 3 ? 1 : 0;
    r(4, bt + v, 3, bh - v, by[1]); r(9, bt + h, 3, bh - h, by[1]); r(6, bt + v, 1, bh - v, by[2]); r(11, bt + h, 1, bh - h, by[2]); px(4, bt + v, by[0]); px(9, bt + h, by[0]);
    r(4, ft, 3, 1, SKO[0]); r(9, ft, 3, 1, SKO[0]); px(6, ft, SKO[1]); px(11, ft, SKO[1]);
    kropp(3, 10);
    // armarna svänger med stegen
    const a1 = steg === 1 ? -1 : steg === 3 ? 1 : 0;
    r(2, kt + 1 + gupp + a1, 1, kh - 3, tr[1]); r(13, kt + 1 + gupp - a1, 1, kh - 3, tr[2]);
    px(2, kt + kh - 2 + gupp + a1, hy[1]); px(13, kt + kh - 2 + gupp - a1, hy[2]);
    if (u.personal && rikt === 0) { r(5, kt + 2 + gupp, 6, kh - 2 - gupp, 0x67a63e); r(5, kt + 2 + gupp, 6, 1, 0x86c04a); r(10, kt + 3 + gupp, 1, kh - 3 - gupp, 0x4c8a36); px(5, kt + gupp, 0x67a63e); px(10, kt + gupp, 0x67a63e); px(5, kt + 1 + gupp, 0x67a63e); px(10, kt + 1 + gupp, 0x67a63e); px(6, kt + 3 + gupp, 0xf6d050); }
    if (u.personal && rikt === 1) { r(7, kt + 3 + gupp, 2, 1, 0x67a63e); }
    // huvudet
    r(4, ht + 1, 8, 7, hy[0]); r(11, ht + 1, 1, 7, hy[1]); r(4, ht + 7, 8, 1, hy[1]);
    if (rikt === 1) {
      r(3, ht, 10, 7, ha[1]); r(4, ht, 6, 1, ha[0]); r(3, ht + 1, 1, 3, ha[0]); r(12, ht + 1, 1, 6, ha[2]); r(4, ht + 6, 8, 1, ha[2]);
      if (u.lang) { r(3, ht + 7, 10, 3, ha[1]); r(12, ht + 7, 1, 3, ha[2]); }
    } else {
      r(3, ht, 10, 3, ha[1]); r(5, ht, 5, 1, ha[0]); r(3, ht + 3, 1, 2, ha[1]); r(12, ht + 3, 1, 2, ha[2]); px(4, ht + 3, ha[1]); px(11, ht + 3, ha[2]); px(6, ht + 3, ha[1]); px(7, ht + 3, ha[1]); px(10, ht + 3, ha[2]); px(4, ht + 1, ha[0]);
      if (u.lang) { r(3, ht + 5, 1, 5, ha[1]); r(12, ht + 5, 1, 5, ha[2]); }
      // ögon 2 × 2 med glimt, kinder och mun
      r(5, ht + 4, 2, 2, OGA); r(9, ht + 4, 2, 2, OGA); px(5, ht + 4, GLIMT); px(9, ht + 4, GLIMT);
      px(4, ht + 6, KIND); px(11, ht + 6, KIND); r(7, ht + 6, 2, 1, hy[2]);
      if (u.gammal) { r(4, ht + 4, 8, 1, 0x8a8278); px(7, ht + 5, 0x8a8278); px(8, ht + 5, 0x8a8278); }
    }
    if (u.keps) { r(3, ht - 1, 10, 2, 0xe8604c); r(4, ht - 1, 5, 1, 0xff9a84); if (rikt === 0) r(3, ht + 1, 10, 1, 0xa03a32); }
  } else {
    // från sidan (vänd åt vänster): benen kliver
    const kliv = steg === 1 ? 2 : steg === 3 ? -2 : 0;
    r(6 - Math.max(0, kliv), bt, 3, bh, by[2]); r(6 + Math.min(0, kliv) + (kliv ? 2 : 0), bt, 3, bh, by[1]); px(6 + Math.min(0, kliv) + (kliv ? 2 : 0), bt, by[0]);
    r(5 - Math.max(0, kliv), ft, 4, 1, SKO[1]); r(5 + Math.min(0, kliv) + (kliv ? 2 : 0), ft, 4, 1, SKO[0]);
    kropp(5, 6);
    if (u.personal) { r(5, kt + 2 + gupp, 2, kh - 2 - gupp, 0x67a63e); px(5, kt + 2 + gupp, 0x86c04a); }
    const arm = steg === 1 ? -1 : steg === 3 ? 1 : 0;
    r(7 + arm, kt + 1 + gupp, 2, kh - 3, tr[2]); r(7 + arm, kt + 1 + gupp, 1, kh - 3, tr[1]); r(7 + arm, kt + kh - 2 + gupp, 2, 1, hy[1]);
    // huvudet: ansiktet åt vänster, håret bak och upptill
    r(4, ht + 1, 7, 7, hy[0]); r(4, ht + 7, 7, 1, hy[1]); px(3, ht + 5, hy[0]); px(3, ht + 6, hy[1]);
    r(4, ht, 8, 3, ha[1]); r(5, ht, 4, 1, ha[0]); r(8, ht + 3, 4, 4, ha[1]); r(11, ht + 1, 1, 6, ha[2]); px(4, ht + 3, ha[1]);
    if (u.lang) r(9, ht + 7, 3, 3, ha[1]);
    r(5, ht + 4, 1, 2, OGA); px(5, ht + 4, GLIMT); px(6, ht + 6, KIND);
    if (u.gammal) r(4, ht + 4, 3, 1, 0x8a8278);
    if (u.keps) { r(4, ht - 1, 8, 2, 0xe8604c); r(5, ht - 1, 4, 1, 0xff9a84); r(1, ht + 1, 4, 1, 0xa03a32); }
  }
  P.kontur();
  b = P.canvas();
  if (rikt === 3) { const s = document.createElement('canvas'); s.width = b.width; s.height = b.height; const g = s.getContext('2d'); g.translate(b.width, 0); g.scale(-1, 1); g.drawImage(b, 0, 0); b = s; }
  minne.set(k, b);
  return b;
}
// s8: tomteluvan i december (ritas ovanpå figuren av scen.js, eftersom toppen sticker upp ovanför figurens bild).
// 14 × 10 med kontur: vit kant över pannan, röd luva som böjer sig bakåt och en vit tofs. spegel = vänd åt höger.
const luvMinne = new Map();
export function luva(spegel = false) {
  let b = luvMinne.get(spegel);
  if (b) return b;
  const P = window.ARK.Pix(14, 10), R0 = 0xff9a84, R1 = 0xe8604c, R2 = 0xa03a32;
  P.rect(8, 2, 2, 1, R1); P.rect(6, 3, 4, 1, R1); P.rect(3, 4, 6, 1, R1); P.rect(2, 5, 8, 1, R1);
  P.px(6, 3, R0); P.px(3, 4, R0); P.px(4, 4, R0); P.px(2, 5, R0); P.px(9, 3, R2); P.px(8, 4, R2); P.px(9, 5, R2);
  P.rect(10, 1, 2, 2, 0xfff8ec); P.px(11, 2, 0xd8c8ac);
  P.rect(1, 6, 10, 1, 0xfff8ec); P.rect(1, 7, 10, 1, 0xf0e4cc); P.px(10, 7, 0xd8c8ac);
  P.kontur();
  b = P.canvas();
  if (spegel) { const s = document.createElement('canvas'); s.width = b.width; s.height = b.height; const g = s.getContext('2d'); g.translate(b.width, 0); g.scale(-1, 1); g.drawImage(b, 0, 0); b = s; }
  luvMinne.set(spegel, b);
  return b;
}
// var luvan ritas i förhållande till figurens övre vänstra hörn (huvudets översta rad följer gungningen i steget)
export const luvaY = (u, steg) => (u.barn ? 7 : 2) + (steg % 2 === 1 ? 1 : 0) - 7;
// riktning 3 ritas spegelvänd: figur() vänder den själv, så att anroparen bara ger riktningen
export const FIGUR_W = 16, FIGUR_H = 25;
// varukorgen kunden bär (fylls med en prick per vara)
const korgMinne = new Map();
export function korg(antal) {
  const n = Math.min(4, antal);
  let b = korgMinne.get(n);
  if (b) return b;
  const P = window.ARK.Pix(8, 7);
  P.rect(1, 2, 6, 4, 0xc8503e); P.rect(1, 2, 6, 1, 0xe8705a); P.rect(2, 0, 1, 2, 0xa03a32); P.rect(5, 0, 1, 2, 0xa03a32); P.rect(2, 0, 4, 1, 0xa03a32);
  const f = [0xf6d050, 0x86c04a, 0xfff8ec, 0xc98e52];
  for (let i = 0; i < n; i++) P.px(2 + i, 2, f[i]);
  P.kontur(); b = P.canvas(); korgMinne.set(n, b);
  return b;
}
// ansiktet i rutorna (porträtt 12 × 12): ett förstorat huvud
const portMinne = new Map();
export function portratt(u) {
  let b = portMinne.get(u.nyckel);
  if (b) return b;
  const P = window.ARK.Pix(14, 14), hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? [0x6fae4a, 0x4c8a36] : TROJA[u.troja];
  P.rect(2, 10, 10, 4, tr[0]); P.rect(2, 10, 10, 1, tr[1]);
  P.rect(3, 2, 8, 8, hy[0]); P.rect(3, 9, 8, 1, hy[1]); P.rect(5, 10, 4, 1, hy[1]);
  P.rect(3, 1, 8, 3, ha[0]); P.rect(2, 2, 1, 4, ha[0]); P.rect(11, 2, 1, 4, ha[1]);
  if (u.lang) { P.rect(2, 4, 1, 6, ha[0]); P.rect(11, 4, 1, 6, ha[1]); }
  P.rect(5, 5, 1, 2, 0x2a1c1e); P.rect(8, 5, 1, 2, 0x2a1c1e); P.px(5, 5, 0xfff8ec); P.px(8, 5, 0xfff8ec);
  P.px(4, 7, 0xf4a0b0); P.px(9, 7, 0xf4a0b0); P.rect(6, 8, 2, 1, hy[2]);
  if (u.keps) { P.rect(2, 0, 10, 2, 0xe8604c); P.rect(2, 2, 11, 1, 0xa03a32); }
  P.kontur(); b = P.canvas(); portMinne.set(u.nyckel, b);
  return b;
}
