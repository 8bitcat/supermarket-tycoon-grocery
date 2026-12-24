// Kvittotypsnittet: kantiga bokstäver som på kassarullen, 7 punkter höga med 2 punkters underhäng.
// Varje tecken är kolumner i bas 32 (bit 0 = översta raden). Gjort med tools/gen/typsnitt.mjs. ≈ är tillagt för hand (24 dec).
const DATA = '03v.21.21.3v|122.3v.20|233.2h.2d.27|321.29.2d.3n|4f.c.c.3v|537.25.25.3t|63v.2d.29.3g|71.3h.d.7|83n.2d.2d.3n|97.2d.2d.3v|A3v.d.d.3v|B3v.2d.2d.3n|C3v.21.21.21|D3v.21.21.3v|E3v.2d.29.21|F3v.d.9.1|G3v.21.29.3p|H3v.c.c.3v|I21.3v.21|J30.20.21.3v|K3v.c.n.31|L3v.20.20.20|M3v.3.c.3.3v|N3v.7.o.3v|O3v.21.21.3v|P3v.d.d.7|Q3v.21.11.2v|R3v.d.t.37|S27.2d.29.3h|T1.1.3v.1.1|U3v.20.20.3v|Vf.3g.20.3g.f|W3v.30.o.30.3v|X37.k.8.k.37|Y7.4.3o.4.7|Z3h.2d.25.27|a30.2k.2k.3s|b3v.24.24.3s|c1o.24.24|d3s.24.24.3v|e3s.2k.2k.2s|f3u.5.5|g3s.a4.a4.7s|h3v.4.4.3s|i3t|j80.7t|k3v.g.3c.24|l3v|m3s.4.3o.4.3s|n3s.4.4.3s|o3s.24.24.3s|pfs.24.24.3s|q3s.24.24.fs|r3s.8.4|s2c.2k.2k.34|t1v.24.24|u3s.20.20.3s|vc.3g.20.3g.c|w3s.20.1o.20.3s|x3c.g.g.3c|y3s.a0.a0.7s|z34.2k.2c.24|.30|,40.30|!2v|?2.2h.9.6|:18|;40.38|\'3|’4.3|‘3.4|"3.0.3|“2.1.2.1|”1.2.1.2|-8.8.8|–8.8.8.8|—8.8.8.8.8.8|(1u.21|)21.1u|/30.g.c.3|+8.s.8|=k.k.k|≈14.i.i.14.i|%33.g.c.33|&1m.29.2m.10.2g|#k.3v.k.3v.k|*a.4.a|«8.k.8.k|»k.8.k.8|…20.0.20.0.20|<c.i.11|>11.i.c|_20.20.20.20|×k.8.k|·8|°2.5.2|[3v.21|]21.3v|@1u.21.2t.2l.u|å30.2l.2l.3s|ä31.2k.2k.3t|ö3t.24.24.3t|Å3r.l.l.3r|Ä3t.n.n.3t|Ö3t.27.27.3t|é3s.2n.2l.2s|É3s.2n.2l.24|ü3t.20.20.3t|$14.3r.1e.i|€k.1u.2l.21|£28.3u.29.21|¥1.1a.3s.1a.1|₹l.l.1t.27|₩v.3k.s.3k.v|₽3v.19.19.6|₺8.3v.2k.12|₫4o.54.56.5v.2|₪3v.1.1t.22.20.3v|₱3v.l.l.u|฿1u.3b.1u.k|ł8.3v.24|č1p.26.25|ñ3u.5.5.3o|ç9o.64.24|★0.14.s.v.s.14.0|☆4.1s.12.h.12.1s.4|♥6.f.u.f.6|♪1g.1g.1v.1|→8.8.1a.s.8|✓8.g.8.4.2|✗12.k.8.k.12|●c.u.u.c|ı3o|ß3u.1.29.1m|æ10.2k.3s.2k.2s|Æ3u.9.3v.29.29|œ1o.24.3s.2k.2s|Œ1u.21.3v.29.29|ø2o.1k.1c.q|Ø1u.3p.27.1u|Ł3v.28.24.20|¿1g.2d.20.10|¡3t|à10.2l.2m.3o|á10.2m.2l.3o|â12.2l.2m.3o|ã12.2l.2m.3p|è1o.2l.2m.2o|ê1q.2l.2m.2o|ë1p.2k.2k.2p|ì1.3u.0|í2.3t.0|î2.3t.2|ï1.3s.1|ò1o.25.26.1o|ó1o.26.25.1o|ô1q.25.26.1o|õ1q.25.26.1p|ù1s.21.22.3s|ú1s.22.21.3s|û1u.21.22.3s|ÿ1t.a0.a0.7t|ą10.2k.6k.bo|ć1q.25.24|ę1o.2k.6k.ao|ń3s.6.5.3o|ś28.2m.2l.14|ź34.2m.2d.24|ż34.2l.2c.24|ğ1p.a6.a6.7t|ş28.ak.6k.14|ř3t.a.5|š29.2m.2l.14|ž35.2m.2d.24|ý1s.a2.a1.7s|ů1s.23.23.3s|À3o.l.m.3o|Á3o.m.l.3o|Â3q.l.m.3o|Ã3q.l.m.3p|Ç1u.a1.61.21|È3s.2l.2m.24|Ê3u.2l.2m.24|Ë3t.2k.2k.25|Ì25.3u.24|Í26.3t.24|Î26.3t.26|Ï25.3s.25|Ñ3u.9.i.3t|Ò1o.25.26.1o|Ó1o.26.25.1o|Ô1q.25.26.1o|Õ1q.25.26.1p|Ù1s.21.22.1s|Ú1s.22.21.1s|Û1u.21.22.1s|Ü1t.20.20.1t|Ą3u.9.49.bu|Ć1o.26.25.24|Ę3v.29.69.a1|Ń3s.a.h.3s|Ś28.2m.2l.14|Ź34.2m.2d.24|Ż34.2l.2c.24|Ğ1p.26.2m.3l|Ş26.a9.69.1h|İ24.3t.24|Č1p.26.25.24|Ř3t.m.l.38|Š29.2m.2l.14|Ž35.2m.2d.24|Ý4.a.3h.8.4';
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
  for (const stycke of String(s).split('\n')) {
    let r = '';
    for (const ord of stycke.split(' ')) { const prov = r ? r + ' ' + ord : ord; if (!r || bredden(prov) <= max) r = prov; else { rader.push(r); r = ord; } }
    rader.push(r);
  }
  return rader;
}
