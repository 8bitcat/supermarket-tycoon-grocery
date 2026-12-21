// Tar skärmbilder av förlagan (Pixelcitys stormarknad i D:\GamesProjects\snabbfilen) utan att röra den mappen:
// node tools/forlaga.mjs   → shots/forlaga/*.png
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = 'D:/GamesProjects/snabbfilen', PORT = 8941;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav' };
const srv = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise((ok) => srv.listen(PORT, '127.0.0.1', ok));
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
p.on('pageerror', (e) => console.log('FEL', e.message));
await p.goto(`http://127.0.0.1:${PORT}/index.html?nomenu&world=forl${Math.random().toString(36).slice(2, 7)}`);
await p.evaluate(() => { localStorage.clear();
  localStorage.setItem('snabbfilen_avatar', JSON.stringify({ id: 'kalle', name: 'Kalle', look: { skin: '#eabf98', shirt: '#3a78d8' }, color: '#3a78d8' }));
  localStorage.setItem('snabbfilen_save1', JSON.stringify({ v: 1, day: 3, min: 600, money: 500, hunger: 40, energy: 90, home: 'rum', fridge: {}, jobs: {}, earned: 0, wardrobe: [], storage: [], deco: {}, won: false })); });
await p.reload();
await p.waitForFunction(() => !!window.SF?.game, null, { timeout: 20000 });
await p.evaluate(() => SF.go('mat'));
await p.waitForFunction(() => SF.sceneName === 'mat' && !!SF.scene?._debug, null, { timeout: 20000 });
await p.waitForTimeout(1500);
let n = 0;
for (const [x, y] of [[0, 0], [384, 0], [0, 184], [384, 184], [192, 90]]) {
  await p.evaluate(([x, y]) => SF.scene._debug.lockCam(x, y), [x, y]); await p.waitForTimeout(700);
  const bb = await p.locator('#scene').boundingBox();
  await p.screenshot({ path: `shots/forlaga/mat-${++n}.png`, clip: bb });
}
await b.close(); srv.close(); process.exit(0);
