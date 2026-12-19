// Prov av stamkundernas önskningar (s2): node tools/onskan.mjs [bredd höjd] [sprak]
// Sex stamkunder kommer in med en önskan var. Hälften önskar en vara som finns på hyllan och hälften en tom hylla.
// Skriver ut var bubblan hamnade (poang ≥ 1000 = den täcker en lapp), vad de sa, och om hjärtat och gemen kom
// för dem som fick sin vara (och inte för de andra). Bilder: shots/onskan-<bredd>-N.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 10, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: { skylt: 3, vagn: 2, hylla: 2 },
      kassor: 3, folk: { mira: 1, tove: 1, olle: 0, sixten: 1 }, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 30, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9543);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9543/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { window.__stang(); window.__stang(); window.__stang(); });
// godis och kött tomma: de som önskar dem får ingen gem
await pg.evaluate(async () => {
  const m = await import('/js/spar.js'); m.B().avd.godis.lager = 0; m.B().avd.kott.lager = 0;
  window.__SIM.ingaNya = true; window.__SIM.kunder.length = 0;
  window.__res = []; const plan = [['mejeri', 0], ['godis', 1], ['frukt', 2], ['kott', 3], ['brod', 4], ['godis', 5]];
  let i = 0;
  window.__oi = setInterval(() => {
    if (i >= plan.length) return;
    const [d, s] = plan[i++]; const k = window.__nyKund({ stam: s, onska: d, lista: [d] });
    k.__gem0 = window.__S.gem; window.__res.push(k);
  }, 3500);
});
let n = 0;
const sedda = new Set();
for (let i = 0; i < 90 && n < 6; i++) {
  await pg.waitForTimeout(300);
  const b = await pg.evaluate(() => { const k = window.__SIM.kunder.find((k) => k.fas === 'onskar' && k.pratPos && !k.__bild); if (!k) return null; k.__bild = true; return { id: k.id, onska: k.onska, prat: k.prat, ...k.pratPos }; });
  if (b && !sedda.has(b.id)) { sedda.add(b.id); n++; console.log('bubbla', JSON.stringify(b)); await pg.screenshot({ path: `${ROOT}onskan-${W}-${n}.png` }); }
}
// vänta tills alla har betalat och gått
await pg.waitForFunction(() => window.__res.length === 6 && window.__res.every((k) => k.borta || k.fas === 'ut'), null, { timeout: 60000 }).catch(() => console.log('alla gick inte ut på 60 s'));
const res = await pg.evaluate(() => window.__res.map((k) => ({ onska: k.onska, ok: k.onskaOk, korg: k.korg.length, hjarta: k.__hj || k.bubbla?.typ === 'hjarta', ledsen: k.ledsen })));
console.log('resultat', JSON.stringify(res));
console.log('uppfyllda', res.filter((r) => r.ok).length, 'av 6 (väntat 3: mejeri, frukt, bröd)');
console.log('gem', await pg.evaluate(() => window.__S.gem), '(64 + 3 väntat)');
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
