// Prov av veckans stånd (s1): node tools/stand.mjs [bredd höjd] [sprak] [a|c]
// a = sex avdelningar, c = alla tio. Skriver ut ståndets ruta och om den krockar med hyllor, korridorer, köer och kassor,
// låter kunderna handla, fyller dagens bock och kortet i Mål och hämtar gemen.
// Bilder: shots/stand-<bredd>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv', SCEN = 'a'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = SCEN === 'c' ? ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'] : ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 99, alder: 0 }])), bygge: null, xp: 120, niva: SCEN === 'c' ? 18 : 9, forb: { skylt: 3, vagn: 2, hylla: 2 },
      kassor: 3, folk: { mira: 1, tove: 1, olle: 1, sixten: 1 }, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 40, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: { extrakassa: true }, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9541);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9541/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { window.__stang(); window.__stang(); window.__stang(); });
await pg.waitForTimeout(400);
const bild = (n) => pg.screenshot({ path: `${ROOT}stand-${W}-${n}.png` });
// krockar: ståndets ruta (vagnen + lappen ovanför) mot hyllorna, korridorerna (fil ±5 och figuren ±8), köerna och kassorna
const krock = await pg.evaluate(() => {
  const L = window.__L, s = L.plats.stand, r = { x: s.x - 1, y: s.y - 12, w: s.w + 2, h: 42 };
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const ut = [];
  for (const [d, p] of Object.entries(L.plats)) if (d !== 'stand' && over(r, { x: p.x, y: p.y, w: p.w, h: 30 })) ut.push('hylla ' + d);
  (L.korr || []).forEach((k, i) => { if (over(r, { x: k - 13, y: 0, w: 26, h: 9999 })) ut.push('korridor ' + i); });
  L.kassor.forEach((k, i) => { if (over(r, { x: k.banaX - 8, y: k.koY - 60, w: 16 + 3 * 3 + 2, h: 60 + k.h })) ut.push('kö/kassa ' + i); });
  if (over(r, { x: L.gava.x - 4, y: L.gava.y - 6, w: L.gava.w + 8, h: L.gava.h + 10 })) ut.push('leveransen');
  return { stand: r, b: window.__Y.b, korr: L.korr, krockar: ut };
});
console.log('ståndet', JSON.stringify(krock));
// kunder: många, så att några handlar vid ståndet
await pg.evaluate(() => { window.__ki = setInterval(() => { if (window.__SIM.kunder.length < 14) window.__nyKund(); }, 700); window.__vidStand = 0;
  setInterval(() => { window.__vidStand = Math.max(window.__vidStand, window.__SIM.kunder.filter((k) => k.fas === 'plocka' && k.lista[0] === 'stand').length); }, 100); });
await pg.waitForTimeout(9000); await bild('1');
await pg.waitForTimeout(4000); await bild('2');
const lage = await pg.evaluate(() => ({ stand: window.__S.stand, kunderMedStand: window.__SIM.kunder.filter((k) => k.lista.includes('stand') || k.korg.some((v) => v.stand)).length, mestVidStand: window.__vidStand }));
console.log('efter 13 s', JSON.stringify(lage));
// nästan dagens antal → nästa betalning ger bocken
await pg.evaluate(async () => { const m = await import('/js/spar.js'); const s = m.standLage(); s.n = 9; s.dagar = [];
  window.__lapp = null; });
await pg.waitForFunction(() => window.__S.stand.dagar.length === 1, null, { timeout: 30000 }).catch(() => console.log('ingen bock på 30 s'));
await pg.waitForTimeout(200); await bild('bock');
console.log('bock', JSON.stringify(await pg.evaluate(() => window.__S.stand)));
// Mål med kortet: 3 bockar, sedan fullt och Hämta
await pg.evaluate(async () => { const m = await import('/js/spar.js'); const s = m.standLage(); s.dagar = ['2000-01-01', '2000-01-02', s.dag]; window.__visa('mal'); });
await pg.waitForTimeout(500); await bild('mal-3');
await pg.evaluate(async () => { window.__stang(); const m = await import('/js/spar.js'); const s = m.standLage(); s.dagar = ['2000-01-01', '2000-01-02', '2000-01-03', '2000-01-04', s.dag]; window.__visa('mal'); });
await pg.waitForTimeout(500); await bild('mal-full');
const gem0 = await pg.evaluate(() => window.__S.gem);
const yt = await pg.evaluate(() => { const z = window.__yta('stand_hamta'); return z && { x: z.x + z.w / 2, y: z.y + z.h / 2, s: window.__Y.skala }; });
if (yt) { const dpr = 2; await pg.mouse.click((yt.x * yt.s) / dpr, (yt.y * yt.s) / dpr); }
await pg.waitForTimeout(1500); await bild('mal-hamtad');
console.log('gem', gem0, '→', await pg.evaluate(() => window.__S.gem), 'hämtad', await pg.evaluate(() => window.__S.stand.hamtad), 'kort', await pg.evaluate(() => window.__S.standKort));
// tryck på vagnen: rutan med förklaringen
await pg.evaluate(() => window.__stang());
await pg.waitForTimeout(300);
const vs = await pg.evaluate(() => { const z = window.__yta('stand'); return z && { x: z.x + z.w / 2, y: z.y + z.h / 2, s: window.__Y.skala }; });
if (vs) await pg.mouse.click((vs.x * vs.s) / 2, (vs.y * vs.s) / 2);
await pg.waitForTimeout(500); await bild('info');
console.log('ruta efter tryck på vagnen:', await pg.evaluate(() => window.__D.namn));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
