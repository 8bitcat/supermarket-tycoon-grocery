// 21 dec: gräset och parkeringen runt butiken. node tools/utsida.mjs [bredd höjd] → shots/utsida-<bredd>-steg0.png (ny spelare, guiden överhoppad)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844'] = process.argv.slice(2);
await startServer(9573);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const p = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => fel.push(e.message));
await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await p.goto(`http://127.0.0.1:9573/?ny&lang=sv&notch&jul=0&snatt=0`);
await p.waitForFunction(() => !!window.__yta?.('guide_hoppa'), null, { timeout: 15000 });
const z = await p.evaluate(() => { const z = window.__yta('guide_hoppa'), r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; });
await p.mouse.click(z.x, z.y); await p.waitForTimeout(2500);
await p.screenshot({ path: `shots/utsida-${W}-steg0.png` });
console.log(JSON.stringify(await p.evaluate(() => ({ gata: window.__L.gata, dorrY: window.__L.dorrY, inx: window.__L.in.x }))));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await br.close(); process.exit(0);
