// Prov av stängningen (m9 + a2): node tools/kvall.mjs [bredd höjd] [a|b] [sprak]
// a = kassa 1 utan kassör (spelaren tar betalt eller de sista betalar själva), b = alla kassor bemannade.
// Bilder: shots/kvall-<scen>-<bredd>-<namn>.png. Skriver ut hur länge det tar från 20:00 till dagens kvitto.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', SCEN = 'a', LANG = 'sv'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 10, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: { skylt: 3, vagn: 2, hylla: 2 },
      kassor: SCEN === 'a' ? 2 : 3, folk: SCEN === 'a' ? { tove: 1, olle: 1 } : { mira: 1, tove: 1, olle: 1, sixten: 1 }, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 100, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9533);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9533/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { window.__stang(); window.__stang(); window.__stang(); });
const bild = (n) => pg.screenshot({ path: `${ROOT}kvall-${SCEN}-${W}-${n}.png` });
const lage = () => pg.evaluate(() => ({ tid: Math.round(window.__SIM.tid * 10) / 10, kunder: window.__SIM.kunder.map((k) => k.fas).join(','), ko: window.__SIM.ko.map((q) => q.length).join('/'), ruta: window.__D.namn }));
// 18:00 → klockan 128 s: hoppa till 17:58 och fyll butiken med kunder
await pg.evaluate(() => { window.__SIM.tid = 124; setInterval(() => { if (window.__SIM.kunder.length < 12 && window.__SIM.tid < 149) window.__nyKund(); }, 700); });
await pg.waitForTimeout(5000); await bild('1830'); console.log('18:30', JSON.stringify(await lage()));
await pg.evaluate(() => { window.__SIM.tid = 139; });
await pg.waitForFunction(() => window.__SIM.tid >= 150, null, { timeout: 20000 });
const t0 = Date.now();
console.log('20:00', JSON.stringify(await lage()));
await pg.waitForTimeout(150); await bild('2000a');
await pg.waitForTimeout(400); await bild('2000b');
await pg.waitForTimeout(1500); await bild('2002'); console.log('+2 s', JSON.stringify(await lage()));
await pg.waitForTimeout(3000); await bild('2005'); console.log('+5 s', JSON.stringify(await lage()));
let kvitto = null;
for (let i = 0; i < 120; i++) {
  if (await pg.evaluate(() => window.__D.namn === 'kvitto')) { kvitto = Date.now() - t0; break; }
  if (i % 4 === 0) console.log(`+${((Date.now() - t0) / 1000).toFixed(1)} s`, JSON.stringify(await pg.evaluate(() => ({ ko: window.__SIM.ko.map((q) => q.length).join('/'), framme: !!window.__SIM.ko[0][0]?.framme, vant: Math.round(window.__SIM.sjalvVant[0] * 10) / 10, ut: window.__SIM.kunder.filter((k) => k.fas === 'ut').length, varor: window.__SIM.ko[0].map((k) => k.korg.length - k.skannade).join(',') }))));
  await pg.waitForTimeout(250);
}
await pg.waitForTimeout(600); await bild('kvitto');
console.log('kvittot kom efter', kvitto == null ? 'MER ÄN 30 s' : (kvitto / 1000).toFixed(1) + ' s', '· tappade i dag', await pg.evaluate(() => window.__S.b[0].dag.tappade));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
