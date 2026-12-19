// Spelar igenom guiden och öppnar alla kvitton i iPhone-storlek: node tools/spela.mjs [bredd höjd] [lang]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', lang = 'sv'] = process.argv.slice(2);
const srv = await startServer(8938);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3 });
const fel = [];
p.on('pageerror', (e) => fel.push('FEL: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('ERR_NAME')) fel.push(m.text()); });
await p.goto(`http://127.0.0.1:8938/?ny&lang=${lang}&notch`);
const vanta = (ms) => p.waitForTimeout(ms);
let n = 0;
const bild = async (namn) => { await p.screenshot({ path: `shots/${String(++n).padStart(2, '0')}-${namn}.png` }); };
async function tryck(id, tyst) {
  const z = await p.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) { if (!tyst) fel.push('saknar yta ' + id); return false; }
  await p.mouse.click(z.x, z.y); await vanta(350); return true;
}
const guide = () => p.evaluate(() => window.__guide());
// 1 kassan: vänta på kunden
const t0 = Date.now();
for (let i = 0; i < 60 && !(await p.evaluate(() => !!window.__yta('guide_hoppa'))); i++) await vanta(300);
console.log('guiden visades efter', Date.now() - t0, 'ms');
await vanta(500); await bild('guide-vantar');
// guiden syns direkt (m1); vänta tills kunden står vid kassan och tryck sedan tills hon har betalat
for (let i = 0; i < 80 && !(await p.evaluate(() => !!window.__SIM.ko[0][0]?.framme)); i++) await vanta(300);
console.log('kunden vid kassan efter', Date.now() - t0, 'ms');
await vanta(300); await bild('guide-kassa');
for (let i = 0; i < 12 && (await guide()) === 'kassa'; i++) await tryck('kassa_0', true);
await vanta(800); await bild('guide-hylla');
await tryck('hylla_frukt'); await vanta(600); await bild('guide-bygg');
await tryck('nav_bygg'); await vanta(900); await bild('guide-bygg-kvitto');
await tryck('bygg_brod'); await vanta(2500); await bild('guide-bygger');
// m5/a8: under bygget ingen nedtoning och ingen lapp (guidens spärr borta), steg 5 först efter belöningsrutan
console.log('under bygget: guidens lapp', await p.evaluate(() => !!window.__yta('guide_hoppa')) ? 'SYNS (fel)' : 'syns inte');
// bygget kollas en gång i sekunden och avtäckningen tar 1,25 s: vänta på rutan i stället för en fast tid
for (let i = 0; i < 40 && !(await p.evaluate(() => window.__D.namn === 'belon')); i++) await vanta(300);
await bild('guide-brod-klar');
await bild('belon'); await p.evaluate(() => window.__stang()); await vanta(500);
await bild('guide-mal'); await tryck('nav_mal'); await vanta(900); await bild('mal');
console.log('guide efter:', await guide());
await p.evaluate(() => window.__stang()); await vanta(300);
// spela en stund
await p.evaluate(() => { window.__S.mynt = 5000; });
await vanta(15000); await bild('butik-15s');
for (const r of ['lager', 'folk', 'bygg', 'kop', 'meny', 'vanner', 'sprak', 'fler', 'gava']) { await p.evaluate((r) => { window.__stang(); window.__visa(r); }, r); await vanta(1100); await bild('ruta-' + r); }
await p.evaluate(() => { window.__stang(); window.__visa('kvitto', { n: 3, kunder: 41, varor: 97, tappade: 2, salt: 1840, bonus: 184, rad: 'Ett nytt rekord!' }); }); await vanta(1600); await bild('ruta-kvitto');
await p.evaluate(() => { window.__stang(); window.__visa('borta', { res: { sek: 7200, summa: 3120, kedja: 0, kunder: 88, gammalt: 3 } }); }); await vanta(1300); await bild('ruta-borta');
console.log(fel.join('\n') || 'inga fel');
await b.close(); srv.close(); process.exit(0);
