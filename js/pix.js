// Supermarket Tycoon – pixelverktygen i Pixelcity-stilen (samma recept som stormarknaden i Pixelcity:
// docs/PIXELGRAFIK.md där). Färger är heltal 0xRRGGBB. Varje material är en ramp med fem toner (djup skugga, skugga,
// bas, ljus, högdager): ljusa toner dras mot varmt vitt och skuggor mot blålila. Ytor får brus och Bayer-dither,
// konturen är mörkt lila (aldrig svart), hård nedtill och till höger och mjukare upptill och till vänster.
// Ljuset kommer uppifrån vänster. Allt ritas en gång och cachas av den som anropar.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export const hex = (s) => parseInt(String(s).slice(1), 16);
export function mul(c, f) {
  const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0;
  return (r << 16) | (g << 8) | b;
}
export function mix(a, b, t) {
  t = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  return (((ar + (((b >> 16) & 255) - ar) * t) | 0) << 16) | (((ag + (((b >> 8) & 255) - ag) * t) | 0) << 8) | ((ab + ((b & 255) - ab) * t) | 0);
}
export function hash(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// mjukt värdebrus (molnigt golv, fläckar)
export function vnoise(x, y, s, seed) {
  const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy);
  let tx = fx - ix, ty = fy - iy;
  tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
  const a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}
export const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- paletten (stormarknadens) ----------
export const OUT = 0x221a26;                                             // konturen
export const GREEN = 0x229a4a, GREEN_DK = 0x0e4a24, GREEN_HI = 0x5ad07a; // butikens gröna
export const RED = 0xe0303a, RED_DK = 0x8a1a22;
export const STEEL = [0x3e444c, 0x646c76, 0x8e98a2, 0xbcc4cc, 0xe6ecf0];
export const OAK = [0x4a2e18, 0x74502a, 0xa0763e, 0xc89a5a, 0xe8c080];
export const WALNUT = [0x2a1a10, 0x4a2e1c, 0x6e4628, 0x8e603a, 0xb07e50];
export const WOOD = [0x3a2414, 0x6a4424, 0x9a6a3a, 0xc4925a, 0xe2b880];
export const PACKS = [0xd8323a, 0xf0b429, 0x3a7bd5, 0x46a35a, 0xe07a2e, 0x8e5bd1, 0x2aa39a, 0xc84a8a, 0x2d3a8c, 0xf4f1ea, 0x7a2e3e];
// fem toner ur en grundfärg: djup skugga, skugga, bas, ljus, högdager
export const rampOf = (c) => [mix(mul(c, 0.4), 0x160c26, 0.3), mix(mul(c, 0.7), 0x2a1f3a, 0.1), c, mix(c, 0xfff6e8, 0.32), mix(c, 0xffffff, 0.66)];
// glidande ton ur en palett (0 = mörkast)
export function ramp(pal, v) {
  const f = clamp(v, 0, 0.999) * (pal.length - 1), i = Math.floor(f);
  return mix(pal[i], pal[Math.min(pal.length - 1, i + 1)], f - i);
}
// kvantiserad toning med dither (t 0–1 → n steg)
export const qd = (t, x, y, n = 4) => clamp(Math.round(t * n + bayer(x, y) - 0.5), 0, n) / n;

// ---------- pixelbufferten ----------
export class Pix {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    this.g = this.c.getContext('2d');
    this.img = this.g.createImageData(w, h);
    this.d = this.img.data;
  }
  px(x, y, c, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0 || c == null || c < 0) return;
    const d = this.d, i = (y * this.w + x) * 4, r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    if (a >= 1 || d[i + 3] === 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a >= 1 ? 255 : a * 255; return; }
    const da = d[i + 3] / 255, oa = a + da * (1 - a), k = da * (1 - a);
    d[i] = (r * a + d[i] * k) / oa; d[i + 1] = (g * a + d[i + 1] * k) / oa; d[i + 2] = (b * a + d[i + 2] * k) / oa; d[i + 3] = oa * 255;
  }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  get(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; const i = (y * this.w + x) * 4, d = this.d; return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; }
  rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); }
  hl(x, y, w, c, a = 1) { this.rect(x, y, w, 1, c, a); }
  vl(x, y, h, c, a = 1) { this.rect(x, y, 1, h, c, a); }
  box(x, y, w, h, c, a = 1) { this.hl(x, y, w, c, a); this.hl(x, y + h - 1, w, c, a); this.vl(x, y + 1, h - 2, c, a); this.vl(x + w - 1, y + 1, h - 2, c, a); }
  erase(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h) this.d[(yy * this.w + xx) * 4 + 3] = 0; } }
  // multiplicera befintliga färger (skuggor)
  darken(x, y, w, h, f) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = Math.floor(x + i), yy = Math.floor(y + j);
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      const k = (yy * this.w + xx) * 4, d = this.d; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f;
    }
  }
  // dithrad rektangel: pixeln sätts där bayer < nivå
  dith(x, y, w, h, c, level, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < level) this.px(x + i, y + j, c, a); }
  // fylld ellips
  ellips(cx, cy, rx, ry, c, a = 1) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) this.px(cx + x, cy + y, c, a); }
  // mjuk ellips (ljus eller skugga) med kvantiserad, dithrad avtoning
  ell(cx, cy, rx, ry, c, amax, steps = 4) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (t >= 1) continue;
      const q = clamp(Math.round((1 - t) * steps + bayer(x, y) - 0.5), 0, steps) / steps;
      if (q > 0) this.px(x, y, c, amax * q);
    }
  }
  line(x0, y0, x1, y1, c, a = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) { this.px(x0, y0, c, a); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  // skuggad låda: ljus överkant och vänsterkant, mörk högerkant och underkant
  sbox(x, y, w, h, c) {
    const r = rampOf(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, j === 0 ? r[3] : j === h - 1 ? r[1] : i === 0 ? r[3] : i === w - 1 ? r[1] : r[2]);
    if (w > 2 && h > 2) this.px(x, y, r[4]);
  }
  // snedställda reflexstrimmor på glas
  glare(x, y, w, h, a = 0.28, step = 13, seed = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = (i + j + seed * 5) % step; if (d < 2) this.px(x + i, y + j, 0xffffff, a); else if (d === 3) this.px(x + i, y + j, 0xffffff, a * 0.45); }
  }
  // konturen runt allt målat (sel-out): en djup ton av färgen den ligger mot, dragen mot varmt plommon, aldrig svart.
  // Hård nedtill och till höger, mjukare upptill och till vänster där ljuset kommer ifrån.
  outline(dark = OUT, softA = 0.6) {
    const { w, h, d } = this, add = [];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3]) continue;
      const hard = on(x, y - 1) ? [x, y - 1] : on(x - 1, y) ? [x - 1, y] : null, n = hard || (on(x, y + 1) ? [x, y + 1] : on(x + 1, y) ? [x + 1, y] : null);
      if (n) add.push([x, y, mix(mul(this.get(n[0], n[1]), 0.4), dark, hard ? 0.55 : 0.4), hard ? 1 : Math.min(1, softA + 0.25)]);
    }
    for (const [x, y, f, a] of add) this.px(x, y, f, a);
    return this;
  }
  // slagskugga på golvet, bara på tomma pixlar (läggs sist)
  shadow(cx, cy, rx, ry, a = 0.3) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (t >= 1 || x < 0 || y < 0 || x >= this.w || y >= this.h || this.d[(y * this.w + x) * 4 + 3]) continue;
      const q = clamp(Math.round((1 - t) * 3 + bayer(x, y) - 0.5), 0, 3) / 3;
      if (q > 0) this.px(x, y, 0x0a0c18, a * (0.4 + 0.6 * q));
    }
  }
  flush() { this.g.putImageData(this.img, 0, 0); return this.c; }
}
// en färdig bild: bild(w, h, (P) => …) → canvas
export function bild(w, h, fn) { const P = new Pix(w, h); fn(P); return P.flush(); }
// spegelvänd kopia
export function spegla(b) { const s = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }), g = s.getContext('2d'); g.translate(b.width, 0); g.scale(-1, 1); g.drawImage(b, 0, 0); return s; }
