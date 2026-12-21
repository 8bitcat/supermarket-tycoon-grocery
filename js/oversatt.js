// Supermarket Tycoon – översättningen. Spelets texter står som [engelska, svenska] och hämtas med T(par, ...värden).
// Övriga tretton språk finns som ordböcker i js/i18n/<kod>.js: { "engelsk text": "översatt text" }.
// Platshållarna {0}, {1} … fylls i med värdena. Saknas en rad visas engelskan. ?lang=de väljer språk i proven.
export const SPRAK_VAL = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
  ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'],
  ['fi', 'Suomi'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'],
];
const NYCKEL = 'grocery.lang';
const giltig = (k) => SPRAK_VAL.some((p) => p[0] === k);
function hitta() {
  const m = /[?&]lang=([a-z]{2})/.exec(location.search || '');
  if (m && giltig(m[1])) return m[1];
  let sparat = null;
  try { sparat = localStorage.getItem(NYCKEL); } catch { /* privat läge */ }
  if (sparat && giltig(sparat)) return sparat;
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const k = { no: 'nb', nn: 'nb', in: 'id' }[String(l).slice(0, 2).toLowerCase()] || String(l).slice(0, 2).toLowerCase();
    if (giltig(k)) return k;
  }
  return 'en';
}
export const SPRAK = hitta();
let bok = {};
export const SPRAK_JSON = ['nb'];
if (SPRAK !== 'en' && SPRAK !== 'sv') {
  // norskan ligger som JSON: Windows Defender tog nb.js som «ObfusScript» (falsklarm) och raderade den gång på gång
  try { bok = SPRAK_JSON.includes(SPRAK) ? await (await fetch(new URL(`./i18n/${SPRAK}.json`, import.meta.url))).json() : (await import(`./i18n/${SPRAK}.js`)).default || {}; } catch (e) { console.warn('ingen ordbok för', SPRAK); }
}
export function T(par, ...v) {
  let s = Array.isArray(par) ? (SPRAK === 'en' ? par[0] : SPRAK === 'sv' ? par[1] : bok[par[0]] ?? par[0]) : String(par ?? '');
  v.forEach((x, i) => { s = s.replaceAll(`{${i}}`, String(x)); });
  return s;
}
export const sprakets = (k = SPRAK) => (SPRAK_VAL.find((p) => p[0] === k) || SPRAK_VAL[0])[1];
export function valjSprak(k) {
  if (!giltig(k) || k === SPRAK) return;
  try { localStorage.setItem(NYCKEL, k); } catch { /* privat läge */ }
  location.href = location.pathname + location.search.replace(/[?&]lang=[a-z]{2}/, '') + location.hash;
}
// 12 480 → «12 480» (eller «12,480» på engelska) och stora tal kortare: 1,2 M
export function mynt(n) {
  n = Math.floor(Number(n) || 0);
  const neg = n < 0; n = Math.abs(n);
  const sep = ['en', 'id', 'ms'].includes(SPRAK) ? ',' : ' ';
  const dec = ['en', 'id', 'ms'].includes(SPRAK) ? '.' : ',';
  let s;
  if (n >= 1e12) s = (n / 1e12).toFixed(n >= 1e13 ? 0 : 1).replace('.', dec) + ' T';
  else if (n >= 1e9) s = (n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace('.', dec) + ' B';
  else if (n >= 1e7) s = (n / 1e6).toFixed(n >= 1e8 ? 0 : 1).replace('.', dec) + ' M';
  else s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return (neg ? '-' : '') + s;
}
// 3725 s → «1 h 2 min», 95 → «1:35»
export function langTid(sek) {
  sek = Math.max(0, Math.ceil(sek));
  if (sek < 60) return `${sek} s`;
  if (sek < 3600) return `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`;
  return `${Math.floor(sek / 3600)} h ${Math.floor((sek % 3600) / 60)} min`;
}
