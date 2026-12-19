// Prov av «Medan du var borta» (m15, p4): node tools/borta.mjs [bredd höjd] [sprak] [dubbla]
// Spelaren var borta i 2 timmar med Tove i kassan men utan Olle, så hyllorna är tomma när hon kommer tillbaka.
// Trycker på «Hämta och fyll alla hyllor» och skriver ut mynten och hyllorna före och efter.
// dubbla = 1: spelaren äger Dubbla intäkter (raden «Med Dubbla» ska då inte synas).
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv', DUBBLA = '0'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod', 'mejeri', 'frys'];
  return {
    v: 1, skapad: nu - 3 * 864e5, sessioner: 6, dagar: [idag], mynt: 2400, gem: 20, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 8, alder: 0 }])), bygge: null, xp: 20, niva: 5, forb: {},
      kassor: 2, folk: { tove: 1 }, dag: { n: 4, salt: 300, kunder: 10, tappade: 0, tid: 40, varor: 20 }, intjant: 9000, takt: 6 }],
    kop: { own: DUBBLA === '1' ? { dubbla: true } : {}, tx: [] }, svit: { n: 2, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 160, saltTot: 9000, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: nu - 2 * 3600e3, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9535);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { if (!sessionStorage.getItem('satt')) { sessionStorage.setItem('satt', '1'); localStorage.setItem('grocery.spar', JSON.stringify(s)); } }, spar());
await pg.goto(`http://127.0.0.1:9535/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => window.__D?.namn === 'borta', null, { timeout: 20000 });
await pg.waitForTimeout(900);
const lage = () => pg.evaluate(() => ({ mynt: window.__S.mynt, hyllor: Object.entries(window.__S.b[0].avd).map(([d, h]) => `${d} ${h.lager}`).join(', ') }));
console.log('före', JSON.stringify(await lage()), '· knappar', JSON.stringify(await pg.evaluate(() => ['borta_fyll', 'borta_ok', 'dubbla_borta'].filter((id) => !!window.__yta(id)))));
await pg.screenshot({ path: `${ROOT}borta-${LANG}-${W}-1.png` });
async function tryck(id) {
  const z = await pg.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) return false; await pg.mouse.click(z.x, z.y); return true;
}
if (await tryck('borta_fyll')) {
  await pg.waitForTimeout(300); await pg.screenshot({ path: `${ROOT}borta-${LANG}-${W}-2.png` });
  await pg.waitForTimeout(700);
  console.log('efter', JSON.stringify(await lage()), '· ruta', await pg.evaluate(() => window.__D.namn));
} else console.log('ingen knapp «Hämta och fyll»');
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
