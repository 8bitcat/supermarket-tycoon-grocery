// Prov av «Veckans topp med pris» (s7): node tools/veckotopp.mjs [bredd höjd] [språk]
// Servern låtsas (pg.route) med /vanner i det nya formatet (jag, veckor, vecka/forra per kompis).
// A) tvåa förra veckan: +10 gem, rutan Silver!, pokalen på väggen, ingen ny gåva efter omstart, listan i Veckans topp.
// B) utan nät, C) äldre server utan «jag», D) inga kompisar, E) ingen kompis spelade, F) fyra: inget pris, inga fel.
// Bilder: shots/veckotopp-<bredd>-<språk>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
const dagStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mandag = (n = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * n); return dagStr(d); };
const IDAG = dagStr(new Date()), V_NU = mandag(0), V_FORRA = mandag(-1);
function spar() {
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott'];
  return {
    v: 1, skapad: Date.now() - 30 * 864e5, sessioner: 30, dagar: [IDAG], mynt: 5000, gem: 20, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 3, alder: 0 }])), bygge: null, xp: 120, niva: 8, forb: {}, kassor: 2, folk: { mira: 1, tove: 1 },
      dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
    kop: { own: {}, tx: [] }, svit: { n: 2, sista: IDAG }, gava: { sista: IDAG }, mal: { dag: '', lista: [] },
    vecka: { v: V_NU, kunder: 30 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
    handelse: { dag: '0:12', vid: -1, senast: '' },
  };
}
const van = (namn, vecka, forra) => ({ kod: String(100000 + namn.length * 1111), namn, rang: 5, streak: 2, dubb: [], idag: null, inne: false, vecka, forra });
const svar = (jag, vanner) => ({ kod: '123456', vanner, ...(jag ? { jag, veckor: { nu: V_NU, forra: V_FORRA } } : {}) });
const srv = await startServer(9547);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
async function prov(namn, lista, o = {}) {
  const ctx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push(`${namn}: ${e.message}`));
  await pg.route('**/*.8bitcat.io/**', (r) => {
    const u = r.request().url();
    if (lista && u.includes('grocery.8bitcat.io/vanner')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(lista) });
    if (lista && u.includes('grocery.8bitcat.io/topp')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, vecka: V_NU, topp: [{ plats: 1, namn: 'Busy Baker 77', lager: 812, poang: 9000, jag: false }, { plats: 2, namn: 'Lucky Grocer 42', lager: 30, poang: 1460, jag: true }], min: null, antal: 2 }) });
    return r.fulfill({ status: 503, body: '' });
  });
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('klar')) { localStorage.setItem('grocery.spar', JSON.stringify(s.spar)); localStorage.setItem('grocery.kod', '123456'); localStorage.setItem('grocery.id', '0b8f1c2e-1111-4222-8333-444455556666'); sessionStorage.setItem('klar', '1'); } }, { spar: spar() });
  await pg.goto(`http://127.0.0.1:9547/?lang=${LANG}&notch&jul=0`);
  await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
  await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  const gem0 = await pg.evaluate(() => window.__S.gem);
  await pg.waitForTimeout(o.vanta ?? 6500); // listan hämtas av sig själv 5 s efter start
  const r = await pg.evaluate(() => ({ gem: window.__S.gem, pris: window.__S.veckoPris, ruta: window.__D.namn, titel: window.__D.data?.titel, text: window.__D.data?.text, pokal: !!window.__yta('pokal') }));
  console.log(`${namn}: gem ${gem0} → ${r.gem}, pris ${JSON.stringify(r.pris)}, ruta ${r.ruta}${r.titel ? ` «${r.titel}»` : ''}`);
  if (r.text) console.log(`   text: «${r.text.replace(/\n/g, ' / ')}»`);
  return { pg, ctx, r };
}

// A) tvåa
const A = svar({ vecka: 30, forra: 120 }, [van('Busy Baker 77', 40, 150), van('Sunny Florist 12', 12, 90), van('Quiet Heron', 0, 0)]);
{
  const { pg, ctx } = await prov('A tvåa', A);
  await pg.screenshot({ path: `shots/veckotopp-${W}-${LANG}-1-ruta.png` });
  await pg.evaluate(() => window.__stang()); await pg.waitForTimeout(400);
  console.log(`   pokalen på väggen: ${await pg.evaluate(() => !!window.__yta('pokal'))}`);
  await pg.screenshot({ path: `shots/veckotopp-${W}-${LANG}-2-vagg.png` });
  // omstart: ingen ny gåva samma vecka
  await pg.reload(); await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
  await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  const g1 = await pg.evaluate(() => window.__S.gem); await pg.waitForTimeout(6500);
  console.log(`   efter omstart: gem ${g1} → ${await pg.evaluate(() => window.__S.gem)}, ruta ${await pg.evaluate(() => window.__D.namn)}, pokal ${await pg.evaluate(() => !!window.__yta('pokal'))}`);
  // ett tryck på pokalen öppnar Veckans topp
  const z = await pg.evaluate(() => { const z = window.__yta('pokal'); const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + ((z.x + z.w / 2) / window.__Y.b) * r.width, y: r.top + ((z.y + z.h / 2) / window.__Y.h) * r.height }; });
  await pg.mouse.click(z.x, z.y); await pg.waitForTimeout(900);
  console.log(`   tryck på pokalen: ruta ${await pg.evaluate(() => window.__D.namn)} flik ${await pg.evaluate(() => window.__D.flik)}; listan ${JSON.stringify(await pg.evaluate(() => window.__veckoTopp()?.rader.map((r) => `${r.plats}. ${r.namn} ${r.n}`)))}`);
  await pg.screenshot({ path: `shots/veckotopp-${W}-${LANG}-3-lista.png` });
  await ctx.close();
}
// B) utan nät
{ const { ctx } = await prov('B utan nät', null); await ctx.close(); }
// C) äldre server (inget «jag»)
{
  const { pg, ctx } = await prov('C äldre server', svar(null, [van('Busy Baker 77', 0, 0)]));
  await pg.evaluate(() => window.__visa('vanner', { flik: 1 })); await pg.waitForTimeout(900);
  console.log(`   Veckans topp utan kompisdelen: ${await pg.evaluate(() => window.__veckoTopp() === null)}`);
  await pg.screenshot({ path: `shots/veckotopp-${W}-${LANG}-4-aldre.png` });
  await ctx.close();
}
// D) inga kompisar, E) ingen kompis spelade förra veckan, F) fyra
{ const { ctx } = await prov('D inga kompisar', svar({ vecka: 30, forra: 120 }, [])); await ctx.close(); }
{ const { ctx } = await prov('E ingen kompis spelade', svar({ vecka: 30, forra: 120 }, [van('Busy Baker 77', 0, 0)])); await ctx.close(); }
{ const { ctx } = await prov('F fyra', svar({ vecka: 30, forra: 20 }, [van('A One', 0, 150), van('B Two', 0, 90), van('C Three', 0, 30)])); await ctx.close(); }
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
