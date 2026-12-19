// Prov av julpyntet (s8): node tools/jul.mjs [bredd höjd] [sprak] [1|0]
// ?jul=1 tvingar fram pyntet (?jul=0 stänger av det), oavsett enhetens datum. Fyller butiken med kunder och tar en
// bild mitt på dagen och en på kvällen, plus en förstorad bit av fönstret, en hylla och kön.
// Bilder: shots/jul-<bredd>-<jul>-dag.png, -kvall.png, -nara.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv', JUL = '1'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 10, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: { skylt: 3, vagn: 2, hylla: 2 },
      kassor: 3, folk: { mira: 1, tove: 1, olle: 1, sixten: 1 }, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 30, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9544);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9544/?lang=${LANG}&notch=1&jul=${JUL}`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { window.__stang(); window.__stang(); window.__stang(); });
console.log('julPynt', await pg.evaluate(async () => (await import('/js/spar.js')).julPynt()));
// fler kunder direkt: några stamkunder, några barn
await pg.evaluate(() => { for (let i = 0; i < 8; i++) setTimeout(() => window.__nyKund(i % 3 === 0 ? { stam: i % 6 } : {}), i * 600); });
await pg.waitForTimeout(9000);
await pg.evaluate(() => { window.__stang(); window.__stang(); });
await pg.screenshot({ path: `${ROOT}jul-${W}-${JUL}-dag.png` });
// en förstorad bit: fönstret och översta hyllraden
const L = await pg.evaluate(() => ({ f: window.__L.fonster, top: window.__L.top, w: window.__L.w }));
const sk = (await pg.evaluate(() => window.innerWidth)) / L.w;
await pg.screenshot({ path: `${ROOT}jul-${W}-${JUL}-nara.png`, clip: { x: 0, y: Math.max(0, (L.top - 4) * sk), width: +W, height: Math.min(+H, 140 * sk) } });
// kvällen (efter 18) med samma pynt
await pg.evaluate(() => { window.__SIM.tid = 150 * (18.6 - 8) / 12; });
await pg.waitForTimeout(2500);
await pg.screenshot({ path: `${ROOT}jul-${W}-${JUL}-kvall.png` });
console.log('kunder', await pg.evaluate(() => window.__SIM.kunder.length), '· folk', await pg.evaluate(() => window.__SIM.folk.length));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
