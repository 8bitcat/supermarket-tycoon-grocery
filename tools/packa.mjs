// Prov av «Packa upp leveransen» (s5): node tools/packa.mjs [bredd höjd] [språk]
// Öppnar dagens leverans och trycker «Packa upp lådan». Vänd 1: drar en vara till fel hylla (ska åka tillbaka), sedan
// alla till rätt hylla med musen (pointer events) → alla rätt, bonus och en gem. Vänd 2: «Hoppa över» → bara den
// vanliga leveransen. Vänd 3: låter tiden gå ut. Vänd 4: touch (CDP touch-händelser). Bilder: shots/packa-<bredd>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott'];
  return {
    v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 2000, gem: 20, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 3, alder: 0 }])), bygge: null, xp: 120, niva: 8, forb: {}, kassor: 2, folk: { mira: 1, tove: 1 },
      dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
    kop: { own: {}, tx: [] }, svit: { n: 2, sista: idag }, gava: { sista: '' }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9545);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, hasTouch: true });
const pg = await ctx.newPage();
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => { if (!sessionStorage.getItem('klar')) { localStorage.setItem('grocery.spar', JSON.stringify(s)); sessionStorage.setItem('klar', '1'); } }, spar());
await pg.goto(`http://127.0.0.1:9545/?lang=${LANG}&notch&jul=0`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
await pg.waitForTimeout(400);
const bild = (n) => pg.screenshot({ path: `shots/packa-${W}-${LANG}-${n}.png` });
const skarm = (x, y) => pg.evaluate(([x, y]) => { const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (x / window.__Y.b) * r.width, y: r.top + (y / window.__Y.h) * r.height }; }, [x, y]);
const mitt = async (id) => { const z = await pg.evaluate((id) => { const z = window.__yta(id); return z && { x: z.x + z.w / 2, y: z.y + z.h / 2 }; }, id); return z && skarm(z.x, z.y); };
const hylla = async (d) => { const p = await pg.evaluate((d) => { const p = window.__L.plats[d]; return { x: p.x + p.w / 2, y: p.y + 12 }; }, d); return skarm(p.x, p.y); };
const varor = () => pg.evaluate(async () => { const m = await import('/js/packa.js'); return m.packaAktiv(); });
async function dra(fran, till, touch = false) {
  if (!touch) {
    await pg.mouse.move(fran.x, fran.y); await pg.mouse.down();
    for (let i = 1; i <= 8; i++) { await pg.mouse.move(fran.x + ((till.x - fran.x) * i) / 8, fran.y + ((till.y - fran.y) * i) / 8); await pg.waitForTimeout(16); }
    await pg.mouse.up();
  } else {
    const cdp = await ctx.newCDPSession(pg);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fran.x, y: fran.y }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: fran.x + ((till.x - fran.x) * i) / 8, y: fran.y + ((till.y - fran.y) * i) / 8 }] }); await pg.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await pg.waitForTimeout(120);
}
const lage = () => pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, lager: Object.fromEntries(Object.entries(window.__S.b[0].avd).map(([d, h]) => [d, h.lager])) }));
// varorna i packningen: id, avdelning och klar (läses ur tryckytorna och modulens tillstånd via en liten krok)
const lista = () => pg.evaluate(() => { const ut = []; for (let i = 0; i < 6; i++) { const z = window.__yta('packa_v' + i); if (z) ut.push(i); } return ut; });
async function oppnaLada() {
  await pg.evaluate(() => { window.__S.gava.sista = ''; window.__visa('gava'); });
  await pg.waitForTimeout(500);
  const k = await mitt('gava_ok'); await pg.mouse.click(k.x, k.y);
  await pg.waitForTimeout(2300);
}
// vänd 1: fel hylla, sedan alla rätt
await oppnaLada();
console.log('packar:', await varor()); await bild('1-bricka');
const fore = await lage();
// först en vara till fel hylla (den ska åka tillbaka), sedan alla till rätt hylla
const hyllor = Object.keys(fore.lager);
const pv = () => pg.evaluate(async () => (await import('/js/packa.js')).packaVaror());
let ratt = 0, felDrag = 0;
{
  const v = (await pv())[0], fel1 = hyllor.find((d) => d !== v.d);
  await dra(await mitt('packa_v0'), await hylla(fel1)); felDrag++;
  await pg.waitForTimeout(40); await bild('2-fel-tillbaka');
  console.log('fel hylla: varan kvar på brickan', !!(await mitt('packa_v0')), JSON.stringify((await pv())[0]));
  await pg.waitForTimeout(250);
}
for (const [i, v] of (await pv()).entries()) { await dra(await mitt('packa_v' + i), await hylla(v.d)); if (!(await mitt('packa_v' + i))) ratt++; }
await pg.waitForTimeout(200); await bild('3-alla-ratt');
const efter = await lage();
console.log(`vänd 1: ${ratt} rätt, ${felDrag} fel drag; mynt ${fore.mynt} → ${efter.mynt}, gem ${fore.gem} → ${efter.gem}, packar: ${await varor()}`);
console.log('  hyllor före', JSON.stringify(fore.lager), 'efter', JSON.stringify(efter.lager));
await pg.waitForTimeout(1500);
// vänd 2: hoppa över
await oppnaLada();
const f2 = await lage();
const h = await mitt('packa_hoppa'); await pg.mouse.click(h.x, h.y); await pg.waitForTimeout(300);
const e2 = await lage();
console.log(`vänd 2 (Hoppa över): packar ${await varor()}, mynt ${f2.mynt} → ${e2.mynt}, gem ${f2.gem} → ${e2.gem}`);
await bild('4-hoppad');
await pg.waitForTimeout(1500);
// vänd 3: tiden går ut
await oppnaLada();
const f3 = await lage(), sim0 = await pg.evaluate(() => window.__SIM.tid);
await pg.waitForTimeout(5000); await bild('5-tid-halv');
const sim1 = await pg.evaluate(() => window.__SIM.tid);
await pg.waitForTimeout(5600);
const e3 = await lage();
console.log(`vänd 3 (tiden): packar ${await varor()}, mynt ${f3.mynt} → ${e3.mynt}; klockan stod still under packningen: ${sim0 === sim1}`);
await pg.waitForTimeout(1500);
// vänd 4: touch
await oppnaLada();
let ratt4 = 0;
for (const i of await lista()) {
  for (const d of hyllor) {
    const z = await mitt('packa_v' + i);
    if (!z) break;
    await dra(z, await hylla(d), true);
    if (!(await pg.evaluate((i) => !!window.__yta('packa_v' + i), i))) { ratt4++; break; }
    await pg.waitForTimeout(220);
  }
  if (!(await varor())) break;
}
console.log(`vänd 4 (touch): ${ratt4} rätt, packar ${await varor()}`);
await pg.waitForTimeout(300); await bild('6-touch');
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
