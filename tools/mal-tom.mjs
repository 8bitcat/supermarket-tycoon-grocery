// r2-u1: Mål får aldrig låsa spelet. 1) ny spelare hoppar över guiden och öppnar Mål med tom butik, 2) sparfil där dagens
// säljuppdrag lottades utan avdelning (som före rättningen), 3) en ruta som kastar ett fel stängs.
// node tools/mal-tom.mjs   Bilder: shots/mal-tom-*.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9563, srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function sida(namn, init) {
  const p = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => fel.push(namn + ': ' + e.message));
  p.on('console', (m) => { if (m.text().startsWith('ruta ')) console.log('  [' + namn + '] ' + m.text()); if (m.type() === 'error' && !m.text().includes('ERR_') && !m.text().includes('503') && !m.text().includes('status of 404') && !m.text().startsWith('ruta ')) fel.push(namn + ': ' + m.text()); });
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (init) await p.addInitScript(init);
  await p.goto(`http://127.0.0.1:${PORT}/?${init ? '' : 'ny&'}lang=sv&notch&jul=0`);
  await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_mal'), null, { timeout: 15000 });
  return p;
}
const tryck = async (p, id) => { const z = await p.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id); if (!z) return false; await p.mouse.click(z.x, z.y); await p.waitForTimeout(400); return true; };

// 1) ny spelare, guiden överhoppad, tom butik
{
  const p = await sida('ny');
  for (let i = 0; i < 40 && !(await tryck(p, 'guide_hoppa')); i++) await p.waitForTimeout(300);
  await p.waitForTimeout(500);
  await p.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); });
  await tryck(p, 'nav_mal'); await p.waitForTimeout(800);
  const l = await p.evaluate(() => ({ ruta: window.__D.namn, lista: window.__S.mal.lista.map((u) => u.typ + (u.avd ? ':' + u.avd : '')) }));
  console.log('ny spelare', JSON.stringify(l));
  if (l.ruta !== 'mal') fel.push('ny: Mål öppnades inte');
  if (l.lista.some((x) => x === 'salj')) fel.push('ny: säljuppdrag utan avdelning');
  await p.screenshot({ path: 'shots/mal-tom-1-ny.png' });
  await p.evaluate(() => window.__stang());
  if (!(await tryck(p, 'nav_bygg'))) fel.push('ny: Bygg gick inte att trycka på efter Mål');
  await p.close();
}
// 2) gammal sparfil med trasigt säljuppdrag i dag
{
  const p = await sida('trasig', `(() => {
    const s = JSON.parse(localStorage.getItem('grocery.spar') || 'null');
    if (s) return;
    window.__trasig = true;
  })()`);
  // spelet har skapat en ny sparfil: lägg in det trasiga uppdraget och ladda om
  await p.evaluate((d) => { const s = window.__S; s.guide = -1; s.mal = { dag: d, butik: 0, lista: [{ typ: 'salj', avd: undefined, n: 15, stam: 1, gem: 1, mynt: 120, har: 0, hamtad: false }, { typ: 'kunder', n: 24, stam: 2, gem: 2, mynt: 120, har: 0, hamtad: false }, { typ: 'fyll', n: 6, stam: 3, gem: 3, mynt: 120, har: 0, hamtad: false }] }; localStorage.setItem('grocery.spar', JSON.stringify(s)); }, idag());
  await p.reload(); await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_mal'), null, { timeout: 15000 });
  await p.waitForTimeout(3000);   // erbjudandet och grannkollen kommer efter 0,5–2,5 s
  await p.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); });
  await p.waitForTimeout(500);   // en ruta som stängs tar inte emot tryck medan den rullas in
  await tryck(p, 'nav_mal');
  await p.waitForTimeout(800);
  const l = await p.evaluate(() => ({ ruta: window.__D.namn, lista: window.__S.mal.lista.map((u) => u.typ + (u.avd ? ':' + u.avd : '')) }));
  console.log('trasig sparfil', JSON.stringify(l));
  if (l.ruta !== 'mal') fel.push('trasig: Mål öppnades inte');
  if (l.lista.includes('salj')) fel.push('trasig: uppdraget lagades inte');
  await p.screenshot({ path: 'shots/mal-tom-2-lagad.png' });
  // 3) en ruta som kastar stängs, spelet går att använda
  await p.evaluate(() => { window.__S.mal.lista[0] = { typ: 'salj', avd: 'finnsinte', n: 1, har: 1, stam: 1, gem: 1, mynt: 1 }; window.__visa('mal'); });
  await p.waitForTimeout(600);
  const r3 = await p.evaluate(() => window.__D.namn);
  console.log('ruta efter fel', r3);
  if (r3) fel.push('fel: rutan stängdes inte');
  if (!(await tryck(p, 'nav_bygg'))) fel.push('fel: Bygg gick inte att trycka på');
  await p.close();
}
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
