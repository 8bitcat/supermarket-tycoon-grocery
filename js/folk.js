// Supermarket Tycoon – människorna i butiken: kunder, stamkunder och personalen (grönt förkläde), sedda snett ovanifrån.
// En figur är 10 × 16 bildpunkter (barn 10 × 13) och får sel-out-kontur. Riktning 0 ner, 1 upp, 2 vänster, 3 höger.
// Gången har fyra steg (benen växlar och kroppen guppar en punkt). Allt slumpas ur ett frö och cachas.
const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xffe8d8, 0xf6d2c0, 0xdaa898], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0x8c5a3c, 0x6c4028, 0x4c2c1c]];
const HAR = [[0x56321e, 0x3a2016], [0xd8a030, 0xa87020], [0x8c2636, 0x5a1a22], [0x2a1c1e, 0x1a1012], [0xc98e52, 0x96643c], [0xd8d0c0, 0xa8a090]];
const TROJA = [[0xe8604c, 0xa03a32], [0x5a90dc, 0x3d6cb8], [0xf6d050, 0xc8962a], [0xa874d0, 0x7a4ca8], [0xf4a0b0, 0xc87080], [0x67a63e, 0x4c8a36], [0xf08a3c, 0xb85c28], [0x6cc4e4, 0x3e9ad0], [0xfff8ec, 0xd8c8ac]];
const BYXA = [[0x3d6cb8, 0x284a88], [0x645e58, 0x443e3c], [0x7c4a2a, 0x56321e], [0x284a88, 0x1e3460]];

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
const minne = new Map();
export function figur(u, rikt = 0, steg = 0) {
  const k = `${u.nyckel}:${rikt}:${steg}`;
  let b = minne.get(k);
  if (b) return b;
  const H = u.barn ? 13 : 16, P = window.ARK.Pix(12, 18), y0 = 18 - 1 - H;
  const hy = HUD[u.hud], ha = HAR[u.har], tr = u.personal ? [0xfff8ec, 0xd8c8ac] : TROJA[u.troja], by = BYXA[u.byxa];
  const forkl = u.personal ? [0x6fae4a, 0x4c8a36] : null;
  const gupp = steg % 2 === 1 ? 1 : 0, sida = rikt >= 2;
  const X = 1, Y = y0 + gupp;
  const px = (x, y, c) => P.px(X + x, Y + y, c), rect = (x, y, w, h, c) => P.rect(X + x, Y + y, w, h, c);
  // ben och skor
  const bt = u.barn ? 8 : 11, bh = u.barn ? 3 : 3;
  if (sida) {
    const fram = steg === 1 ? 1 : steg === 3 ? -1 : 0;
    rect(4 + fram, bt, 2, bh, by[0]); rect(4 - fram, bt, 2, bh, by[1]);
    rect(4 + fram, bt + bh, 2, 1, 0x443e3c); rect(4 - fram, bt + bh, 2, 1, 0x2a1c1e);
  } else {
    const v = steg === 1 ? -1 : 0, h = steg === 3 ? -1 : 0;
    rect(3, bt, 2, bh + v, by[0]); rect(5, bt, 2, bh + h, by[1]);
    rect(3, bt + bh + v, 2, 1, 0x443e3c); rect(5, bt + bh + h, 2, 1, 0x443e3c);
  }
  // kroppen
  const kt = u.barn ? 5 : 6, kh = u.barn ? 3 : 5;
  if (sida) { rect(3, kt, 4, kh, tr[0]); rect(3, kt, 4, 1, tr[1]); rect(6, kt + 1, 1, kh - 1, tr[1]); }
  else { rect(2, kt, 6, kh, tr[0]); rect(2, kt + kh - 1, 6, 1, tr[1]); rect(7, kt, 1, kh, tr[1]); }
  if (forkl && rikt !== 1) { if (sida) rect(3, kt + 1, 2, kh - 1, forkl[0]); else { rect(3, kt + 1, 4, kh - 1, forkl[0]); rect(3, kt + kh - 1, 4, 1, forkl[1]); px(4, kt + 2, 0xfff8ec); } }
  // armar och händer (svänger med stegen)
  const arm = steg === 1 ? 1 : steg === 3 ? -1 : 0;
  if (sida) { rect(4 - arm, kt + 1, 2, kh - 2, tr[1]); px(4 - arm, kt + kh - 1, hy[1]); }
  else { rect(1, kt + 1 + (arm > 0 ? 1 : 0), 1, kh - 2, tr[1]); rect(8, kt + 1 + (arm < 0 ? 1 : 0), 1, kh - 2, tr[1]); px(1, kt + kh - 1, hy[1]); px(8, kt + kh - 1, hy[1]); }
  // huvudet
  const ht = 0;
  if (rikt === 1) { rect(2, ht + 1, 6, 5, ha[0]); rect(3, ht, 4, 1, ha[0]); rect(2, ht + 5, 6, 1, ha[1]); if (u.lang) rect(2, ht + 5, 6, 2, ha[0]); }
  else if (sida) {
    rect(3, ht + 1, 5, 5, hy[0]); rect(3, ht, 5, 2, ha[0]); rect(5, ht + 1, 3, 3, ha[0]); rect(7, ht + 2, 1, 3, ha[1]);
    if (u.lang) rect(6, ht + 3, 2, 4, ha[0]);
    px(4, ht + 3, 0x2a1c1e); px(3, ht + 4, hy[2]); px(2, ht + 3, hy[1]);
  } else {
    rect(2, ht + 1, 6, 5, hy[0]); rect(2, ht, 6, 2, ha[0]); rect(2, ht + 2, 1, 2, ha[0]); rect(7, ht + 2, 1, 2, ha[1]);
    if (u.lang) { rect(1, ht + 2, 1, 5, ha[0]); rect(8, ht + 2, 1, 5, ha[1]); }
    px(3, ht + 3, 0x2a1c1e); px(6, ht + 3, 0x2a1c1e); px(3, ht + 4, 0xf4a0b0); px(6, ht + 4, 0xf4a0b0); rect(2, ht + 5, 6, 1, hy[1]);
  }
  if (u.keps) { rect(2, ht - 1, 6, 2, 0xe8604c); if (rikt === 0) rect(2, ht + 1, 6, 1, 0xa03a32); else if (sida) rect(rikt === 2 ? 0 : 7, ht + 1, 3, 1, 0xa03a32); }
  if (u.personal && rikt !== 1) px(sida ? 4 : 5, kt + 2, 0xf6d050);
  P.kontur();
  b = P.canvas();
  if (rikt === 3) { const s = document.createElement('canvas'); s.width = b.width; s.height = b.height; const g = s.getContext('2d'); g.translate(b.width, 0); g.scale(-1, 1); g.drawImage(b, 0, 0); b = s; }
  minne.set(k, b);
  return b;
}
// riktning 3 ritas spegelvänd: figur() vänder den själv, så att anroparen bara ger riktningen
export const FIGUR_W = 12, FIGUR_H = 18;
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
  P.rect(5, 5, 1, 2, 0x2a1c1e); P.rect(8, 5, 1, 2, 0x2a1c1e); P.px(5, 5, 0xffffff); P.px(8, 5, 0xffffff);
  P.px(4, 7, 0xf4a0b0); P.px(9, 7, 0xf4a0b0); P.rect(6, 8, 2, 1, hy[2]);
  if (u.keps) { P.rect(2, 0, 10, 2, 0xe8604c); P.rect(2, 2, 11, 1, 0xa03a32); }
  P.kontur(); b = P.canvas(); portMinne.set(u.nyckel, b);
  return b;
}
