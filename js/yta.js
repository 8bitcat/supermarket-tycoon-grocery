// Supermarket Tycoon – duken, färgerna, kvittorutorna, prislapparna, kassatangenterna och fingret.
// En bildpunkt = Y.skala skärmpixlar överallt (Drömgården-stilen: hela heltal, ingen utjämning).
// Formspråket är butikens: rutor av kvittopapper med tandad avrivningskant och streckade rader, rubriker på gula
// prislappar med hål och snöre, och knappar som kassaapparatens tangenter (en tjock framkant som trycks ner).
import { skrivText, bredden, radbryt, RAD } from './typsnitt.js';
import { Pix } from './pix.js';

// Konceptets palett (#3a2422 mörk, #8a5a3c brun, #fbeed6 grädde, #e2563a röd, #6fae4a grön) utbyggd till ramper.
export const F = {
  kant: '#2c1a24', mork: '#4a2c28', mork2: '#5e3c34', brun: '#8a5a3c', brun2: '#6e4530', brun0: '#b07a52',
  papp: '#fbeed6', papp1: '#f1dfc0', papp2: '#e0c89e', papp3: '#c4a676', blek: '#fff8ec',
  rod0: '#ff9a84', rod: '#e2563a', rod2: '#b83a2c', rod3: '#82262a',
  gron0: '#b6e08a', gron: '#6fae4a', gron2: '#4c8a36', gron3: '#2f5e2a',
  gul0: '#fff0a0', gul: '#f6d050', gul2: '#d8a030', gul3: '#a87020',
  bla0: '#cfe8f4', bla: '#7cbbdc', bla2: '#3e8ab8', bla3: '#28588a',
  gra0: '#e2dcd0', gra: '#b0a898', gra2: '#7e766c', gra3: '#544c46',
  lila: '#a874d0', rosa: '#f4a0b0', text: '#3a2422', text2: '#7a5a48', vit: '#fff8ec',
  kvall: '#f08a3c',   // kvällsljuset över butiken (a2)
};

export const duk = document.getElementById('spel');
export const c = duk.getContext('2d');
// b × h = dukens storlek i bildpunkter, ovan/nedan = notch och hemlinje i bildpunkter
export const Y = { b: 220, h: 460, skala: 4, ovan: 0, nedan: 0 };

let sakerhet = null;
function marginaler() {
  if (!sakerhet) {
    sakerhet = document.createElement('i');
    sakerhet.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(sakerhet);
  }
  const s = getComputedStyle(sakerhet);
  return [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0];
}
export function storlek() {
  const dpr = window.devicePixelRatio || 1, pb = Math.round(innerWidth * dpr), ph = Math.round(innerHeight * dpr);
  // 1 bildpunkt = 2 × 2 punkter som i Drömgården; iPad får större pixlar så att butiken inte blir för bred
  let s = Math.max(1, Math.round(dpr * 2), Math.ceil(pb / 300));
  while (s > 1 && ph / s < 400) s -= 1;
  Y.skala = s; Y.b = Math.ceil(pb / s); Y.h = Math.ceil(ph / s);
  duk.width = Y.b; duk.height = Y.h;
  duk.style.width = `${(Y.b * s) / dpr}px`; duk.style.height = `${(Y.h * s) / dpr}px`;
  c.imageSmoothingEnabled = false;
  let [ovan, nedan] = marginaler();
  if (window.Capacitor?.isNativePlatform?.() && !ovan && innerHeight / innerWidth > 2) { ovan = 50; nedan = 30; }
  if (/[?&]notch\b/.test(location.search)) { ovan = 59; nedan = 34; }
  Y.ovan = Math.ceil((ovan * dpr) / s); Y.nedan = Math.ceil((nedan * dpr) / s);
}

// ---------- grunderna ----------
export function fyll(x, y, w, h, f) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export const prick1 = (x, y, f) => fyll(x, y, 1, 1, f);
export function rita(bild, x, y, spegel) {
  if (!bild) return;
  if (!spegel) { c.drawImage(bild, Math.round(x), Math.round(y)); return; }
  c.save(); c.translate(Math.round(x) + bild.width, Math.round(y)); c.scale(-1, 1); c.drawImage(bild, 0, 0); c.restore();
}
export function genom(a, f) { const g = c.globalAlpha; c.globalAlpha = a; f(); c.globalAlpha = g; }
export const skriv = (s, x, y, o) => skrivText(c, s, x, y, o);
export { bredden, radbryt, RAD };
// radbruten text, → höjden
export function textblock(s, x, y, max, o = {}) {
  const rader = radbryt(s, max), lh = o.lh || RAD;
  rader.forEach((r, i) => skrivText(c, r, o.mitt ? x + max / 2 : x, y + i * lh, o));
  return rader.length * lh;
}
// kapa en text så att den får plats (med … på slutet)
export function kapa(s, max) {
  s = String(s);
  if (bredden(s) <= max) return s;
  while (s.length > 1 && bredden(s + '…') > max) s = s.slice(0, -1);
  return s + '…';
}
const skuggCache = new Map();
export function markskugga(cx, cy, rx) {
  let b = skuggCache.get(rx);
  if (!b) { const ry = Math.max(1, Math.round(rx * 0.45)), P = new Pix(rx * 2 + 1, ry * 2 + 1); P.ellips(rx, ry, rx, ry, 0x140c1e); b = P.flush(); skuggCache.set(rx, b); }
  genom(0.3, () => c.drawImage(b, Math.round(cx - rx), Math.round(cy - b.height / 2)));
}

// ---------- kvittopapper ----------
// en ruta av kvittopapper: tandad kant upptill och nertill, mjuk skugga, tunna streck i papperet
export function kvitto(x, y, w, h, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const p = o.mork ? F.mork2 : F.papp, p2 = o.mork ? F.mork : F.papp1;
  genom(0.35, () => fyll(x + 3, y + 5, w, h - 2, '#1e1014'));
  fyll(x, y + 3, w, h - 6, p);
  // tänderna: tre bildpunkter breda trianglar med ljus överkant och skugga nertill
  for (let i = 0; i < w; i++) {
    const t = i % 6 < 3 ? i % 3 : 2 - (i % 3);
    fyll(x + i, y + 3 - t, 1, t, p); fyll(x + i, y + h - 3, 1, t, p);
    fyll(x + i, y + 3 - t, 1, 1, o.mork ? F.brun2 : F.vit); if (h > 12) fyll(x + i, y + h - 4 + t, 1, 1, o.mork ? F.kant : F.papp3);
  }
  // papprets kanter: ljus till vänster, två toner skugga till höger, så att remsan buktar
  fyll(x, y + 3, 1, h - 6, o.mork ? F.brun2 : F.vit); fyll(x + 1, y + 3, 1, h - 6, o.mork ? p : '#fff4e0'); fyll(x + w - 1, y + 3, 1, h - 6, o.mork ? F.kant : F.papp3); fyll(x + w - 2, y + 3, 1, h - 6, p2);
  if (!o.slat) for (let yy = y + 14; yy < y + h - 8; yy += 12) fyll(x + 4, yy, w - 8, 1, o.mork ? F.mork : '#f7e8cc');
}
// en streckad rad över kvittot
export function streck(x, y, w, f = F.papp3) { for (let i = 0; i < w; i += 4) fyll(x + i, y, Math.min(2, w - i), 1, f); }
// en gul prislapp med hål och snöre till vänster – rubriker och siffror i hörnet
export function prislapp(x, y, w, h, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const f = o.farg || 'gul', [l, b, m] = { gul: [F.gul0, F.gul, F.gul3], rod: [F.rod0, F.rod, F.rod3], gron: [F.gron0, F.gron, F.gron3], papp: [F.blek, F.papp1, F.papp3], bla: [F.bla0, F.bla, F.bla3] }[f];
  const sp = Math.min(6, Math.floor(h / 2));
  genom(0.3, () => fyll(x + sp, y + h, w - sp, 1, '#1e1014'));
  fyll(x + sp, y, w - sp - 1, h, F.kant); fyll(x + w - 1, y + 1, 1, h - 2, F.kant);
  for (let i = 0; i < sp; i++) fyll(x + i, y + sp - i, 1, h - 2 * (sp - i), F.kant);
  fyll(x + sp, y + 1, w - sp - 1, h - 2, b);
  for (let i = 1; i < sp; i++) fyll(x + i, y + sp - i + 1, 1, h - 2 * (sp - i) - 2, b);
  fyll(x + sp, y + 1, w - sp - 1, 1, l); fyll(x + sp, y + h - 2, w - sp - 1, 1, m); fyll(x + w - 2, y + 2, 1, h - 4, m);
  for (let i = 1; i < sp; i++) fyll(x + i, y + sp - i + 1, 1, 1, l);
  if (h > 13) { genom(0.45, () => fyll(x + sp + 1, y + 3, w - sp - 5, 1, l)); genom(0.35, () => fyll(x + sp, y + h - 3, w - sp - 2, 1, m)); }
  // hålet med en mässingsring
  const hy = y + Math.floor(h / 2) - 1;
  if (h > 11) { fyll(x + 2, hy - 1, 4, 4, m); fyll(x + 2, hy - 1, 3, 1, l); }
  fyll(x + 3, hy, 2, 2, F.kant);
  if (o.snore) { fyll(x - 3, y + Math.floor(h / 2) - 1, 4, 1, F.papp2); }
}

// ---------- kassatangenterna ----------
const TANG = {
  gradde: [F.blek, F.papp1, F.papp3, F.text], gron: [F.gron0, F.gron, F.gron3, F.blek], rod: [F.rod0, F.rod, F.rod3, F.blek],
  gul: [F.gul0, F.gul, F.gul3, F.text], bla: [F.bla0, F.bla, F.bla3, F.blek], mork: [F.brun0, F.brun, F.mork, F.blek],
  gra: [F.gra0, F.gra, F.gra3, F.gra2],
};
// en tangent: platt ovansida och en framkant på 3 bildpunkter som försvinner när man trycker
export function tangentYta(x, y, w, h, farg = 'gradde', nere = false) {
  const [l, b, m] = TANG[farg] || TANG.gradde, fram = nere ? 1 : 3;
  x = Math.round(x); y = Math.round(y) + (nere ? 2 : 0); w = Math.round(w); h = Math.round(h) - 2;
  // skuggan under tangenten och konturen med avrundade hörn
  if (!nere) genom(0.28, () => fyll(x + 2, y + h, w - 3, 1, '#1e1014'));
  fyll(x + 2, y, w - 4, h, F.kant); fyll(x + 1, y + 1, w - 2, h - 2, F.kant); fyll(x, y + 2, w, h - 4, F.kant);
  // framkanten, ovansidan, ljuset upptill och till vänster, och en mjuk glans över övre halvan
  fyll(x + 2, y + h - fram - 1, w - 4, fram, m); fyll(x + 1, y + h - fram - 1, w - 2, fram - 1, m);
  fyll(x + 1, y + 2, w - 2, h - fram - 3, b); fyll(x + 2, y + 1, w - 4, 1, l); fyll(x + 1, y + 2, 1, h - fram - 4, l);
  genom(0.34, () => fyll(x + 2, y + 2, w - 4, Math.max(1, Math.floor((h - fram) * 0.36)), l));
  genom(0.3, () => { fyll(x + w - 2, y + 2, 1, h - fram - 3, m); fyll(x + 2, y + h - fram - 2, w - 4, 1, m); });
  return y;
}
let skak = { id: '', t: 0 };
export const skakaTangent = (id) => { skak = { id, t: performance.now() }; };
export function tangent(id, x, y, w, h, s, gor, o = {}) {
  const nere = finger.ner && finger.yta?.id === id && !o.av;
  const sk = skak.id === id ? (performance.now() - skak.t) / 420 : 1;
  const dx = sk < 1 ? [0, -2, 2, -2, 2, -1, 1, 0][Math.floor(sk * 8)] || 0 : 0;
  const farg = o.av ? 'gra' : (o.farg || 'gradde'), tf = (TANG[farg] || TANG.gradde)[3];
  const yy = tangentYta(x + dx, y, w, h, farg, nere);
  const ty = yy + Math.round((h - 3 - 7) / 2) - 1;
  if (o.ikon) {
    const tw = s ? bredden(s) + 3 : 0, ix = Math.round(x + dx + (w - o.ikon.width - tw) / 2);
    c.drawImage(o.ikon, ix, Math.round(yy + (h - 3 - o.ikon.height) / 2) - 1);
    if (s) skrivText(c, s, ix + o.ikon.width + 3, ty, { f: tf });
  } else if (s) skrivText(c, s, x + dx + w / 2, ty, { mitt: true, f: tf });
  if (!o.av || o.ocksaAv) yta(id, x, y, w, h, gor, o);
}
// en mätare som en rad av små kassaband-rutor
export function matare(x, y, w, h, andel, f = F.gron, bak = F.mork) {
  fyll(x + 1, y, w - 2, h, F.kant); fyll(x, y + 1, w, h - 2, F.kant); fyll(x + 1, y + 1, w - 2, h - 2, bak); genom(0.3, () => fyll(x + 1, y + 1, w - 2, 1, '#1e1014'));
  const fw = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if (fw < 1) return;
  fyll(x + 1, y + 1, fw, h - 2, f);
  fyll(x + 1, y + 1, fw, 1, 'rgba(255,252,236,0.5)'); if (h > 7) fyll(x + 1, y + 2, fw, 2, 'rgba(255,252,236,0.2)');
  if (h > 4) fyll(x + 1, y + h - 2, fw, 1, 'rgba(60,20,30,0.28)');
  if (fw < w - 3) fyll(x + fw, y + 1, 1, h - 2, 'rgba(255,252,236,0.55)');
}
// en röd «något väntar»-lampa
export function lampa(x, y) { fyll(x - 2, y - 3, 5, 7, F.kant); fyll(x - 3, y - 2, 7, 5, F.kant); fyll(x - 2, y - 2, 5, 5, F.rod); fyll(x - 2, y + 2, 5, 1, F.rod2); fyll(x - 1, y - 2, 2, 1, F.rod0); prick1(x - 2, y - 1, F.rod0); prick1(x - 1, y - 1, F.vit); }
// ett träpanelstycke (toppen, mätarens list och menyraden): breda brädor med ådring, ljus överkant och skuggad fog
export function panel(x, y, w, h, o = {}) {
  const [m, b, l] = o.ljus ? [F.brun2, F.brun, F.brun0] : ['#3a2222', F.mork, F.mork2], bh = o.bh || 12;
  fyll(x, y, w, h, b);
  for (let yy = y + (o.fas || 0), r = 0; yy < y + h; yy += bh, r++) {
    const hh = Math.min(bh, y + h - yy); fyll(x, yy, w, 1, l); if (hh > 2) fyll(x, yy + hh - 1, w, 1, m);
    for (let i = 0; i < 5; i++) { const ax = x + ((r * 53 + i * 47) % w), ay = yy + 3 + ((r * 5 + i * 3) % Math.max(1, bh - 5)); if (ay < yy + hh - 1) { fyll(ax, ay, Math.min(9 + ((i * 7 + r) % 11), x + w - ax), 1, i % 2 ? m : l); } }
    const sk = x + ((r * 71 + 40) % w); fyll(sk, yy + 1, 1, hh - 2, m);
  }
}

// ---------- fingret ----------
// Varje bildruta lämnar sina tryckytor. Ett tryck träffar den översta ytan under fingret.
let ytor = [], nya = [];
export const finger = { ner: false, x: 0, y: 0, x0: 0, y0: 0, yta: null, drog: false, rull: false };
// o.lys = en ruta som hör till ytan men ligger utanför den (guiden lyser upp båda)
// o.slapp(x, y, drog) = ytan går att dra (s5): anropas när fingret släpps, var det än är, i stället för gor
export function yta(id, x, y, w, h, gor, o = {}) { nya.push({ id, x, y, w, h, gor, marg: o.marg ?? 3, ljud: o.ljud === undefined ? 'tap' : o.ljud, lys: o.lys || null, slapp: o.slapp || null }); }
export function ytorKlara() { ytor = nya; nya = []; }
export const antalYtor = () => nya.length;
// i en rullande lista: ytor ritade efter `fran` som hamnar utanför [y0, y1) tas bort, resten klipps
export function klipp(fran, y0, y1) {
  const kvar = nya.slice(0, fran);
  for (const z of nya.slice(fran)) { const a = Math.max(z.y, y0), b = Math.min(z.y + z.h, y1); if (b - a >= 4) kvar.push({ ...z, y: a, h: b - a, marg: 1 }); }
  nya = kvar;
}
export const nyaYtorMed = (pre) => nya.filter((z) => z.id.startsWith(pre) && z.gor);
export const nyaYtor = () => nya;   // r2-u3: guiden lägger lappen där den täcker minst
// guiden: täck allt och släpp bara igenom de utvalda ytorna
export function endast(lista, annars) { nya.push({ id: '_spärr', x: -50, y: -50, w: 5000, h: 5000, gor: annars, marg: 0, ljud: null }); for (const z of lista || []) nya.push(z); }
export const ytaMed = (id) => ytor.find((z) => z.id === id) || (id.endsWith('*') ? ytor.find((z) => z.id.startsWith(id.slice(0, -1))) : null) || null;
function under(x, y) {
  for (let i = ytor.length - 1; i >= 0; i--) { const z = ytor[i]; if (x >= z.x - z.marg && x < z.x + z.w + z.marg && y >= z.y - z.marg && y < z.y + z.h + z.marg) return z; }
  return null;
}
let senast = '';
export const senasteYta = () => senast;
export function lyssna({ tryck, ljud, vacka }) {
  const pos = (e) => { const r = duk.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * Y.b, ((e.clientY - r.top) / r.height) * Y.h]; };
  duk.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [x, y] = pos(e);
    Object.assign(finger, { ner: true, x, y, x0: x, y0: y, drog: false, rull: false, pid: e.pointerId, yta: under(x, y) });
    try { duk.setPointerCapture(e.pointerId); } catch { /* ok */ }
    vacka?.();
  }, { passive: false });
  duk.addEventListener('pointermove', (e) => {
    if (!finger.ner || e.pointerId !== finger.pid) return;
    [finger.x, finger.y] = pos(e);
    if (Math.abs(finger.x - finger.x0) + Math.abs(finger.y - finger.y0) > 7) finger.drog = true;
  });
  duk.addEventListener('pointerup', (e) => {
    if (!finger.ner || e.pointerId !== finger.pid) return;
    const [x, y] = pos(e), z = under(x, y);
    finger.ner = false;
    if (finger.yta?.slapp) { const z0 = finger.yta; finger.yta = null; z0.slapp(x, y, finger.drog); return; }
    if (z && finger.yta && z.id === finger.yta.id && !finger.rull) { senast = z.id; if (z.ljud) ljud?.(z.ljud); z.gor?.(); tryck?.(z.id); }
    finger.yta = null;
  });
  duk.addEventListener('pointercancel', () => { finger.ner = false; finger.yta = null; });
}

// r2-s3: butikens betyg som fem små stjärnor (5 × 5 bildpunkter, 1 emellan). Tända är gula, släckta mörka.
const STJ = ['..x..', '.xxx.', 'xxxxx', '.xxx.', '.x.x.'];
export const STJ_W = 29;
export function stjarnor(x, y, n) {
  for (let i = 0; i < 5; i++) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
    if (STJ[r][c] === 'x') fyll(x + i * 6 + c, y + r, 1, 1, i < n ? (r < 2 ? '#fff0a0' : '#f8c838') : '#5a4a4e');
}
