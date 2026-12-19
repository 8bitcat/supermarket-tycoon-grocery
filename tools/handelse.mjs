// Prov av «Händelser i butiken» (s6): node tools/handelse.mjs [bredd höjd] [språk]
// 1) Dagen lottar en tid och händelsen kommer av sig själv, en gång. 2) Varje händelse visas och ett av valen trycks
// (växlar mellan första och andra valet), och följden mäts. 3) Inget dag 1 och inget under guiden. 4) Ett val som
// kostar mer än spelaren har går inte att trycka på. Bilder: shots/handelse-<bredd>-<språk>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott'];
  return {
    v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 5000, gem: 20, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 3, alder: 0 }])), bygge: null, xp: 120, niva: 8, forb: {}, kassor: 2, folk: { mira: 1, tove: 1 },
      dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
    kop: { own: {}, tx: [] }, svit: { n: 2, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
    handelse: { dag: '0:12', vid: -1, senast: '' },
  };
}
const srv = await startServer(9546);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, hasTouch: true });
const pg = await ctx.newPage();
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => { if (!sessionStorage.getItem('klar')) { localStorage.setItem('grocery.spar', JSON.stringify(s)); sessionStorage.setItem('klar', '1'); } }, spar());
await pg.goto(`http://127.0.0.1:9546/?lang=${LANG}&notch&jul=0`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
await pg.waitForTimeout(400);
const bild = (n) => pg.screenshot({ path: `shots/handelse-${W}-${LANG}-${n}.png` });
const skarm = (x, y) => pg.evaluate(([x, y]) => { const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (x / window.__Y.b) * r.width, y: r.top + (y / window.__Y.h) * r.height }; }, [x, y]);
const mitt = async (id) => { const z = await pg.evaluate((id) => { const z = window.__yta(id); return z && { x: z.x + z.w / 2, y: z.y + z.h / 2 }; }, id); return z && skarm(z.x, z.y); };
const ruta = () => pg.evaluate(() => window.__D.namn);
const lage = () => pg.evaluate(() => {
  const S = window.__S, k = window.__SIM.kunder.filter((k) => k.talamod < 9000);
  return { mynt: S.mynt, gem: S.gem, skylt: Math.max(0, Math.round((S.skylt - Date.now()) / 1000)), lager: Object.values(S.b[0].avd).map((h) => h.lager).join(','), talamod: k.length ? Math.round(k.reduce((s, k) => s + k.talamod, 0) / k.length) : null, kunder: window.__SIM.kunder.length };
});
// texterna i rutan ska rymmas: knapparna får inte gå utanför pappret
const knappar = () => pg.evaluate(() => [0, 1].map((i) => { const z = window.__yta('handelse_' + i); return z ? { x: z.x, w: z.w } : null; }));

// 1) av sig själv: tiden är redan passerad, så den kommer inom en sekund. Sedan ingen till samma dag.
await pg.evaluate(() => { window.__S.handelse.vid = 10; });
await pg.waitForTimeout(1600);
const forst = await ruta(), forstId = await pg.evaluate(() => window.__D.data.id);
console.log(`1) av sig själv: ruta ${forst} (${forstId}), dagens nyckel ${await pg.evaluate(() => window.__S.handelse.dag)}`);
await bild('1-sjalv');
if (forst === 'handelse') { const k = await mitt('handelse_0'); await pg.mouse.click(k.x, k.y); }
await pg.waitForTimeout(3000);
console.log(`   samma dag igen efter 3 s: ruta ${await ruta()} (ska vara null)`);

// 2) varje händelse med ett val
const ids = ['spill', 'rea', 'planbok', 'tidning', 'fodelsedag'];
let n = 0;
for (const [j, id] of ids.entries()) for (const val of [0, 1]) {
  await pg.evaluate(() => { const S = window.__S; S.mynt = 5000; for (const h of Object.values(S.b[0].avd)) h.lager = 3; S.skylt = 0; window.__nyKund(); window.__nyKund(); });
  await pg.waitForTimeout(700);
  const visad = await pg.evaluate((id) => window.__handelse(id), id);
  await pg.waitForTimeout(500);
  if (val === 0) await bild(`2-${id}`);
  const kn = await knappar(), data = await pg.evaluate(() => window.__D.data);
  const fore = await lage();
  const k = await mitt('handelse_' + val); await pg.mouse.click(k.x, k.y);
  await pg.waitForTimeout(400);
  const efter = await lage(), lappen = await pg.evaluate(() => window.__G.toast?.s);
  console.log(`2) ${id} val ${val}: visad ${visad}, kost ${JSON.stringify(data.kost)}, ruta efter ${await ruta()}; mynt ${fore.mynt}→${efter.mynt}, gem ${fore.gem}→${efter.gem}, skylt ${fore.skylt}→${efter.skylt} s, hyllor ${fore.lager}→${efter.lager}, tålamod ${fore.talamod}→${efter.talamod}, kunder ${fore.kunder}→${efter.kunder}`);
  console.log(`   lapp: «${lappen}» · knappar ${JSON.stringify(kn)}`);
  n++;
  await pg.waitForTimeout(800);
}

// 3) inget dag 1 och inget under guiden
await pg.evaluate(() => { const S = window.__S; S.b[0].dag.n = 1; S.handelse.dag = ''; });
await pg.waitForTimeout(2500);
console.log(`3) dag 1: ruta ${await ruta()}, nyckel «${await pg.evaluate(() => window.__S.handelse.dag)}» (ska vara null och tom)`);
await pg.evaluate(() => { const S = window.__S; S.b[0].dag.n = 13; S.handelse.dag = ''; S.guide = 3; });
await pg.waitForTimeout(2500);
console.log(`   under guiden: ruta ${await ruta()}, nyckel «${await pg.evaluate(() => window.__S.handelse.dag)}» (ska vara null och tom)`);
await pg.evaluate(() => { window.__S.guide = -1; });

// 4) för lite mynt: valet som kostar går inte att trycka på, det gratis går
await pg.evaluate(() => { window.__S.mynt = 10; window.__handelse('tidning'); });
await pg.waitForTimeout(500);
await bild('4-for-lite');
console.log(`4) för lite mynt: annonsen ${await pg.evaluate(() => !!window.__yta('handelse_1'))} (ska vara false), gratis ${await pg.evaluate(() => !!window.__yta('handelse_0'))}`);
{ const k = await mitt('handelse_0'); await pg.mouse.click(k.x, k.y); }
await pg.waitForTimeout(300);
console.log(`   ruta efter gratisvalet: ${await ruta()}; sparat: ${await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('grocery.spar')).handelse))}`);
console.log(`${n} val provade`);
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
