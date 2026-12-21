// r2-u7: Bygg → Stan med alla fyra butikerna. node tools/stan.mjs [bredd höjd] [språk]  Bild: shots/stan-<språk>-<bredd>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
const srv = await startServer(9565), br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const p = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => fel.push(e.message));
await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await p.goto(`http://127.0.0.1:9565/?ny&lang=${LANG}&notch&jul=0`);
await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 15000 });
await p.evaluate(() => { window.__S.guide = -1; for (let i = 0; i < 4; i++) window.__stang(); window.__visa('bygg', { flik: 2 }); });
await p.waitForTimeout(900);
await p.screenshot({ path: `shots/stan-${LANG}-${W}.png` });
const klippt = await p.evaluate(() => window.__D.namn);
console.log('ruta', klippt, fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
