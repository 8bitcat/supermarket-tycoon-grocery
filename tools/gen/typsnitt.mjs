// Gör kvittotypsnittet (js/typsnitt.js): utgår från bokstavsformerna i det gamla pixeltypsnittet men gör dem kantiga
// som på en kassarulle (rundade hörn fylls i), och sparar varje tecken som kolumner i bas 32.
//   node tools/gen/typsnitt.mjs <gamla font.js>
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const body = src.slice(0, src.indexOf('const ROWS = 9;'));
const G = new Function(body + '; return G;')();
const ut = [];
for (const [ch, def] of Object.entries(G)) {
  let rows = def.split('/'); const w = Math.max(...rows.map((r) => r.length)); rows = rows.map((r) => r.padEnd(w, '.'));
  while (rows.length < 9) rows.push('.'.repeat(w));
  const on = (x, y) => y >= 0 && y < 9 && x >= 0 && x < w && rows[y][x] === '#';
  const g = rows.map((r) => r.split(''));
  // kantiga hörn: en tom punkt med fylld granne åt två håll och fylld diagonal (ett rundat hörn) fylls i
  if (/[A-Za-z0-9ÅÄÖåäöÉéü]/.test(ch) && w >= 4) {
    for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) {
      if (on(x, y)) continue;
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        if (on(x + dx, y) && on(x, y + dy) && !on(x - dx, y) && !on(x, y - dy) && (y === 0 || y === 6 || y === 2) ) { g[y][x] = '#'; break; }
      }
    }
  }
  const cols = [];
  for (let x = 0; x < w; x++) { let m = 0; for (let y = 0; y < 9; y++) if (g[y][x] === '#') m |= 1 << y; cols.push(m.toString(32)); }
  // nollan utan streck: med fyra kolumner läses ett streck som en åtta (60 blev 68)
  if (ch === '0') { ut.push('03v.21.21.3v'); continue; }
  ut.push(ch + cols.join('.'));
}
const data = ut.join('|').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const kod = `// Kvittotypsnittet: kantiga bokstäver som på kassarullen, 7 punkter höga med 2 punkters underhäng.
// Varje tecken är kolumner i bas 32 (bit 0 = översta raden). Gjort med tools/gen/typsnitt.mjs.
const DATA = '${data}';
const TECKEN = new Map();
let bredd = 0;
for (const del of DATA.split('|')) {
  const ch = [...del][0], kol = del.slice(ch.length).split('.').map((s) => parseInt(s, 32));
  TECKEN.set(ch, { kol, x: bredd }); bredd += kol.length + 1;
}
export const RAD = 11;
const MELLAN = 3, HOJD = 9;
const ark = new Map();
function arket(farg) {
  let c = ark.get(farg);
  if (c) return c;
  c = document.createElement('canvas'); c.width = bredd; c.height = HOJD;
  const g = c.getContext('2d'); g.fillStyle = farg;
  for (const t of TECKEN.values()) t.kol.forEach((m, i) => { for (let y = 0; y < HOJD; y++) if (m & (1 << y)) g.fillRect(t.x + i, y, 1, 1); });
  ark.set(farg, c); return c;
}
const tecken = (ch) => TECKEN.get(ch) || TECKEN.get(ch.normalize('NFD')[0]) || TECKEN.get('?');
export const finns = (s) => [...String(s)].every((ch) => ch === ' ' || TECKEN.has(ch) || TECKEN.has(ch.normalize('NFD')[0]));
export function bredden(s) {
  let w = 0;
  for (const ch of String(s)) w += ch === ' ' ? MELLAN : tecken(ch).kol.length + 1;
  return Math.max(0, w - 1);
}
function stampla(g, s, x, y, farg) {
  const a = arket(farg);
  for (const ch of String(s)) {
    if (ch === ' ') { x += MELLAN; continue; }
    const t = tecken(ch);
    g.drawImage(a, t.x, 0, t.kol.length, HOJD, x, y, t.kol.length, HOJD);
    x += t.kol.length + 1;
  }
}
// o = { f: färg, mitt: true | hoger: true, sk: skuggfärg (en punkt ner), ram: konturfärg runt om }
export function skrivText(g, s, x, y, o = {}) {
  s = String(s);
  if (o.mitt) x -= Math.round(bredden(s) / 2); else if (o.hoger) x -= bredden(s);
  x = Math.round(x); y = Math.round(y);
  if (o.ram) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) stampla(g, s, x + dx, y + dy, o.ram);
  if (o.sk) stampla(g, s, x, y + 1, o.sk);
  stampla(g, s, x, y, o.f || '#3a2422');
}
// radbrytning på ord
export function radbryt(s, max) {
  const rader = [];
  for (const stycke of String(s).split('\\n')) {
    let r = '';
    for (const ord of stycke.split(' ')) { const prov = r ? r + ' ' + ord : ord; if (!r || bredden(prov) <= max) r = prov; else { rader.push(r); r = ord; } }
    rader.push(r);
  }
  return rader;
}
`;
fs.writeFileSync(new URL('../../js/typsnitt.js', import.meta.url), kod);
console.log('typsnitt.js:', ut.length, 'tecken', kod.length, 'byte');
