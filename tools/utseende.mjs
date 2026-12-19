// Prov av butikens utseende (s4): node tools/utseende.mjs [bredd höjd] [språk]
// Öppnar Bygg → Utseende, köper golv för mynt och vägg för gem genom att trycka, provar för lite gem (Köp ska öppnas),
// väljer Standard igen och tar bilder av butiken med varje stil. Bilder: shots/utse-<bredd>-<språk>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 9000, gem: 14, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 6, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: {}, kassor: 2, folk: { mira: 1, tove: 1 },
      dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9544);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9544/?lang=${LANG}&notch&jul=0`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
await pg.waitForTimeout(400);
const bild = (n) => pg.screenshot({ path: `shots/utse-${W}-${LANG}-${n}.png` });
async function tryck(id) {
  const z = await pg.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + ((z.x + z.w / 2) / window.__Y.b) * r.width, y: r.top + ((z.y + z.h / 2) / window.__Y.h) * r.height }; }, id);
  if (!z) { console.log('  saknar yta', id); return false; }
  await pg.mouse.click(z.x, z.y); await pg.waitForTimeout(350); return true;
}
const lage = () => pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, utse: JSON.stringify(window.__S.utse), ruta: window.__D.namn }));
await pg.evaluate(() => window.__visa('bygg', { flik: 3 }));
await pg.waitForTimeout(500); await bild('lista');
// flikarna: kapas någon med «…»? (två och två när de inte ryms)
console.log('flikar', await pg.evaluate(() => [0, 1, 2, 3].map((i) => { const z = window.__yta('flik_' + i); return z ? `${z.x},${z.y} ${z.w}×${z.h}` : '-'; }).join(' | ')));
console.log('före', JSON.stringify(await lage()));
await tryck('utse_golv_schack'); console.log('golv schack (1 500 mynt):', JSON.stringify(await lage()));
await pg.waitForTimeout(300); await bild('schack-kopt');
// rulla ner till väggarna
await pg.evaluate(() => { window.__D.rull = 9999; }); await pg.waitForTimeout(300); await bild('lista-ner');
await tryck('utse_vagg_tegel'); console.log('vägg tegel (10 gem):', JSON.stringify(await lage()));
await tryck('utse_kassa_krom'); console.log('kassa krom (15 gem, för lite):', JSON.stringify(await lage()));
await pg.evaluate(() => window.__stang()); await pg.waitForTimeout(300);
// alla stilar i butiken
const stilar = [['standard', {}], ['schack-tegel', { golv: 'schack', vagg: 'tegel' }], ['fiskben-rosa-retro-tra', { golv: 'fiskben', vagg: 'rosa', kassa: 'retro', skylt: 'tra' }],
  ['terrazzo-gul-krom-gron', { golv: 'terrazzo', vagg: 'gul', kassa: 'krom', skylt: 'gron' }], ['mosaik', { golv: 'mosaik' }]];
for (const [namn, val] of stilar) {
  await pg.evaluate((val) => { window.__S.utse = { val, ager: Object.entries(val).map(([d, i]) => `${d}:${i}`) }; for (let i = 0; i < 5; i++) window.__stang(); }, val);
  await pg.waitForTimeout(400); await bild('butik-' + namn);
}
// tillbaka till standard via listan
await pg.evaluate(() => { window.__S.utse = { val: { golv: 'schack' }, ager: ['golv:schack'] }; window.__visa('bygg', { flik: 3 }); });
await pg.waitForTimeout(400);
await tryck('utse_golv_standard'); console.log('Standard:', JSON.stringify(await lage()));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
