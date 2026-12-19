// Stillbilder av animationerna (a5, a6, a7): node tools/anim.mjs <avtack|niva|lada> [bredd höjd] [sprak]
// avtack = mejeriet blir klart, niva = en kund betalar och butiken går upp en nivå, lada = dagens leverans packas upp.
// Bilderna heter shots/anim-<vad>-<n>.png och tas med ungefär 150 ms mellanrum; tiden sedan start skrivs ut.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [VAD = 'avtack', W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ig = new Date(Date.now() - 864e5), igar = `${ig.getFullYear()}-${String(ig.getMonth() + 1).padStart(2, '0')}-${String(ig.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod'];
  return {
    v: 1, skapad: nu - 3 * 864e5, sessioner: 6, dagar: [igar, idag], mynt: 2400, gem: 20, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 6, alder: 0 }])), bygge: VAD === 'avtack' ? { avd: 'mejeri', klart: nu + 2500, tid: 45 } : null, xp: VAD === 'niva' ? 28 : 5, niva: 3, forb: {},
      kassor: 1, folk: {}, dag: { n: 4, salt: 300, kunder: 10, tappade: 0, tid: 40, varor: 20 }, intjant: 9000, takt: 6 }],
    kop: { own: {}, tx: [] }, svit: { n: 2, sista: igar }, gava: { sista: VAD === 'lada' ? igar : idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 160, saltTot: 9000, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9536);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9536/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
if (VAD !== 'lada') await pg.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); });
await pg.evaluate(() => { window.__SIM.ingaNya = true; window.__SIM.kunder = []; });
async function tryck(id) {
  const z = await pg.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) { fel.push('saknar yta ' + id); return false; } await pg.mouse.click(z.x, z.y); return true;
}
let t0;
if (VAD === 'avtack') { await pg.waitForFunction(() => !!window.__SIM.avtack, null, { timeout: 10000 }); t0 = Date.now(); }
if (VAD === 'niva') {
  // en kund med fem varor står vid kassan; spelaren scannar tills hon betalt och nivån går upp
  await pg.evaluate(() => { const k = window.__nyKund({ lista: [], n: 1 }); k.korg = [1, 2, 3, 4, 5].map(() => ({ d: 'frukt', p: 6 })); k.lista = []; k.fas = 'ko'; k.kassa = 0; window.__SIM.ko[0].push(k); k.x = window.__L.kassor[0].banaX; k.y = window.__L.kassor[0].betalY; k.vag = []; k.framme = true; });
  await pg.evaluate(async () => { const m = await import('/js/spar.js'); m.B().xp = m.xpNasta() - 2; });
  for (let i = 0; i < 5; i++) { await tryck('kassa_0'); await pg.waitForTimeout(60); }
  t0 = Date.now();
}
if (VAD === 'lada') {
  await pg.waitForFunction(() => window.__D.namn === 'gava', null, { timeout: 10000 }); await pg.waitForTimeout(500);
  await pg.screenshot({ path: `${ROOT}anim-${VAD}-0.png` });
  await tryck('gava_ok'); t0 = Date.now();
}
const fore = await pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, niva: window.__S.b[0].niva }));
for (let n = 1; n <= 12; n++) {
  const ms = Date.now() - t0;
  await pg.screenshot({ path: `${ROOT}anim-${VAD}-${n}.png` });
  console.log(n, ms + ' ms', JSON.stringify(await pg.evaluate(() => ({ ruta: window.__D.namn, avtack: !!window.__SIM.avtack, fest: !!window.__G.fest, lada: !!window.__G.lada, flyg: window.__G.flygMynt.length, hudMynt: window.__G.visat, hudGem: window.__G.gemVisat }))));
  await pg.waitForTimeout(110);
}
console.log('före', JSON.stringify(fore), 'efter', JSON.stringify(await pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, niva: window.__S.b[0].niva }))));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
