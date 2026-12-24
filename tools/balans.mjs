// Prov av balansen (23 dec): node tools/balans.mjs spar <mapp med sparfiler från 1.2.0> | butik [språk] | start [minuter]
// spar  = gamla sparfiler laddas: inget försvinner, första återkomsten räknas som förut, nästa med bortaTid
// butik = nästa butik köps i fem delar med riktiga tryck, kedjan tjänar under spelet, högst ett erbjudande per pass
// start = en ny spelare i 390×844: guiden med riktiga tryck och sedan spel; skriver tiderna för mynt och köp
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [VAD = 'butik', A] = process.argv.slice(2), PORT = +(process.env.PORT || 9661);
const srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
async function sida(spar, nu, fraga = 'lang=sv&notch&jul=0') {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await cx.newPage();
  p.on('pageerror', (e) => fel.push('sidfel: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await p.addInitScript(([s, t]) => { if (t) { const D = Date, d = t - D.now(); window.__hopp = 0; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + d + window.__hopp); } static now() { return D.now() + d + window.__hopp; } }; } if (s && !sessionStorage.satt) { sessionStorage.satt = '1'; localStorage.setItem('grocery.spar', s); } }, [spar, nu]);
  await p.goto(`http://127.0.0.1:${PORT}/?${fraga}`);
  await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 30000 });
  return p;
}
const vanta = (p, ms) => p.waitForTimeout(ms);
async function tryck(p, id) {
  const z = await p.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) return false; await p.mouse.click(z.x, z.y); return true;
}
const stangAllt = async (p) => { for (let i = 0; i < 8; i++) { await p.evaluate(() => window.__stang()); await vanta(p, 250); } };
if (VAD === 'spar') {
  for (const f of fs.readdirSync(A).filter((f) => f.startsWith('spar-supermarkettycoongrocery-')).sort((a, b) => parseInt(a.split('-')[2]) - parseInt(b.split('-')[2]))) {
    const nr = parseInt(f.split('-')[2]); if (![1, 3, 7, 14, 17, 24, 36, 54, 66, 72].includes(nr)) continue;
    const txt = fs.readFileSync(path.join(A, f), 'utf8'), g = JSON.parse(txt);
    const p = await sida(txt, g.borta + 8 * 3600e3);
    const u = await p.evaluate(async (g) => {
      const m = await import('/js/spar.js'), d = await import('/js/data.js'), S = m.S, b = g.b[g.butik], ut = { ruta: window.__D.namn, summa: window.__D.data?.res?.summa, kedja: window.__D.data?.res?.kedja };
      ut.saknas = g.b.flatMap((x, i) => { const n = S.b[i], q = []; for (const k in x.avd) if (!n.avd[k]) q.push('avd ' + k); for (const k in x.forb) if (n.forb[k] !== x.forb[k]) q.push('forb ' + k); for (const k in x.folk) if (n.folk[k] !== x.folk[k]) q.push('folk ' + k); if (n.kassor !== x.kassor || n.yta !== x.yta || n.niva < x.niva || n.lay.length < x.lay.length || !!n.station !== !!x.station) q.push('butik ' + i); return q; });
      ut.mynt = [g.mynt, S.mynt]; ut.gem = [g.gem, S.gem]; ut.nasta = m.nastaAvd() || m.nastaDel()?.namn[1]; ut.lev = [g.svit.n, m.levNr()];
      const kassa = m.kassorna().filter(Boolean).length; ut.forrFormel = b.folk.olle && kassa ? Math.round(Math.max(b.takt, 0) * 28800 * 0.5) : null;
      return ut;
    }, g);
    await stangAllt(p);
    // nästa återkomst (8 h) räknas på det nya sättet
    const r2 = await p.evaluate(async () => { const m = await import('/js/spar.js'); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); const takt = m.B().takt; window.__hopp += 8 * 3600e3; Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); return { takt, summa: window.__D.data?.res?.summa, kedja: window.__D.data?.res?.kedja, sek: Math.round((window.__D.data?.res?.summa || 0) / (takt || 1)) }; });
    console.log(f, JSON.stringify(u), '· sedan', JSON.stringify(r2));
    if (u.saknas.length || u.mynt[1] < u.mynt[0] || u.gem[1] < u.gem[0]) fel.push(f + ': något försvann ' + u.saknas);
    if (u.forrFormel && u.summa < u.forrFormel * 0.95) fel.push(f + ': första återkomsten gav mindre än förut');
    if (r2.takt > 1 && u.forrFormel && r2.sek > 900) fel.push(f + ': nästa återkomst gav för mycket');
    await p.context().close();
  }
}
if (VAD === 'butik') {
  const lang = A || 'sv', idag = new Date().toLocaleDateString('sv-SE'), avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
  const b = (n) => ({ avd: Object.fromEntries(avd.slice(0, n).map((a) => [a, { lager: 9, alder: 0 }])), bygge: null, xp: 5, niva: 20, forb: {}, kassor: 2, folk: { mira: 1, olle: 1 }, lay: [], yta: 4, station: true, dag: { n: 9, salt: 300, kunder: 10, tappade: 0, tid: 20, varor: 20 }, intjant: 9000, takt: 400 });
  const s = { v: 1, skapad: Date.now() - 9 * 864e5, sessioner: 20, dagar: [idag], mynt: 100000000, gem: 40, butik: 1, b: [b(10), b(9)], kop: { own: {}, tx: [] }, svit: { n: 4, sista: '2026-01-02' }, gava: { sista: idag }, mal: { dag: '', lista: [] }, vecka: { v: '', kunder: 0 }, kunderTot: 900, saltTot: 9000, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, smit2: true }, erbj: { start: Date.now() - 3600e3 }, ab: 'a', nick: 'Prov', borta: 0, skylt: 0, guide: -1, stamSett: {} };
  const p = await sida(JSON.stringify(s), 0, `lang=${lang}&notch&jul=0`); await vanta(p, 1500);
  console.log('erbjudande 1:', await p.evaluate(() => window.__D.namn + ':' + window.__D.data?.k)); await vanta(p, 800); await p.screenshot({ path: `shots/balans-erbj-${lang}.png` });
  await stangAllt(p); await vanta(p, 1200);
  await p.evaluate(async () => { const m = await import('/js/spar.js'), R = await import('/js/rutnat.js'); R.ordnaAt(); for (const id of m.iForradet()) { const q = R.hittaPlats(id); if (q) m.stallUt(id, q.c, q.r); } }); await vanta(p, 2500);
  await stangAllt(p);
  const k0 = await p.evaluate(() => window.__S.mynt); await vanta(p, 3000); console.log('kedjan på 3 s:', await p.evaluate(() => window.__S.mynt) - k0);
  for (let i = 0; i < 5; i++) {
    if (i === 3) { await p.evaluate(async () => { const m = await import('/js/spar.js'); m.B().avd.deli = { lager: 5, alder: 0 }; }); }
    await p.evaluate(() => window.__visa('bygg', { flik: 2 })); await vanta(p, 1100); await p.screenshot({ path: `shots/balans-stan-${lang}-${i}.png` });
    const fore = await p.evaluate(() => [window.__S.nyDel || 0, window.__S.b.length, window.__S.mynt]);
    if (!(await tryck(p, 'butik_2*')) && !(await tryck(p, 'butik_2'))) fel.push('butik_2 saknas'); await vanta(p, 700);
    const efter = await p.evaluate(() => [window.__S.nyDel || 0, window.__S.b.length, window.__S.mynt]); console.log('del', i + 1, fore, efter);
    if (i < 4 ? efter[0] !== i + 1 : efter[1] !== 3) fel.push('del ' + (i + 1) + ' köptes inte');
    if (i === 2) { await vanta(p, 300); await tryck(p, 'butik_2*') || await tryck(p, 'butik_2'); await vanta(p, 400); if (await p.evaluate(() => window.__S.nyDel) !== 3) fel.push('inredningen gick att köpa utan tio avdelningar'); }
    await p.evaluate(() => window.__stang()); await vanta(p, 500); if (i === 3) await p.screenshot({ path: `shots/balans-matare-${lang}.png` });
    await p.evaluate(() => { for (let j = 0; j < 3; j++) window.__stang(); }); await vanta(p, 400);
  }
  const erb2 = await p.evaluate(() => window.__D.namn); console.log('ruta efter allt:', erb2);
  if (erb2 === 'erbj') fel.push('ett andra erbjudande i samma pass');
  await p.evaluate(() => { window.__S.gava.sista = ''; for (let j = 0; j < 4; j++) window.__stang(); window.__visa('gava'); }); await vanta(p, 1200); await p.screenshot({ path: `shots/balans-gava-${lang}.png` });
  await stangAllt(p); await p.evaluate(() => window.__visa('kop')); await vanta(p, 1200); await p.screenshot({ path: `shots/balans-kop-${lang}.png` });
  await stangAllt(p); await p.evaluate(() => window.__visa('mal')); await vanta(p, 1000); await p.evaluate(() => { window.__D.rull = 400; }); await vanta(p, 300); await p.screenshot({ path: `shots/balans-mal-${lang}.png` });
}
if (VAD === 'start') {
  const p = await sida(null, 0, 'ny&lang=sv&notch&jul=0'), t0 = Date.now(), t = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
  const G = { bygg: 'nav_bygg', bygg2: 'nav_bygg', frukt: 'stall_avd:frukt', kassa: 'stall_kassa:0', hylla: 'hylla_frukt', kassaTryck: 'kassa_0' };
  let forra = '', mynt = await p.evaluate(() => window.__S.mynt);
  while (Date.now() - t0 < 120000) {
    const g = await p.evaluate(() => window.__guide()); if (!g) break;
    if (g !== forra) { await vanta(p, 1800); forra = g; }   // läser lappen
    const m = await p.evaluate(() => window.__S.mynt); if (m > mynt) console.log(t(), 'mynt', mynt, '→', m, 'i steget', g); mynt = m;
    if (G[g]) await tryck(p, G[g]); else if (g.startsWith('stall')) { const z = await p.evaluate(() => { const g = window.__bygg.G(), L = window.__L, el = document.getElementById('spel').getBoundingClientRect(); return g && { x: el.left + (L.gx0 + g.c * 16 + 8) / window.__Y.b * el.width, y: el.top + (L.gy0 + g.r * 16 + 8) / window.__Y.h * el.height }; }); if (z) await p.mouse.click(z.x, z.y); await vanta(p, 500); await tryck(p, 'bygg_ok'); } else await tryck(p, 'guide_nasta');
    await vanta(p, 500); if (g === 'bygg2') await p.screenshot({ path: 'shots/balans-guide-50.png' });
  }
  console.log(t(), 'guiden klar, steg', await p.evaluate(() => window.__guide()), 'mynt', await p.evaluate(() => window.__S.mynt));
  if (await p.evaluate(() => window.__guide())) fel.push('guiden blev inte klar');
  const kop = async (id, flik, vad) => { await p.evaluate((f) => window.__visa('bygg', { flik: f }), flik); await vanta(p, 700); const ok = await tryck(p, id); await vanta(p, 500); if (ok && await p.evaluate(() => !!window.__G.bygg)) { await tryck(p, 'bygg_ok'); await vanta(p, 500); } await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); }); await vanta(p, 300); console.log(t(), 'försök', vad); };
  let sist = '';
  while (Date.now() - t0 < (+A || 6) * 60000) {
    const l = await p.evaluate(async () => { const m = await import('/js/spar.js'), S = m.S, B = m.B(); if (window.__D.namn && !['bygg'].includes(window.__D.namn)) window.__stang(); return { mynt: S.mynt, niva: B.niva, avd: Object.keys(B.avd).join(), bygge: !!B.bygge, st: B.station, yta: B.yta, forb: JSON.stringify(B.forb), folk: Object.keys(B.folk).join(), ko: window.__SIM.ko[0][0]?.framme, tomma: m.oppnaAvd().filter((d) => B.avd[d].lager <= 2 || m.gammal(d)) }; });
    const nu = [l.niva, l.avd, l.bygge, l.st, l.yta, l.forb, l.folk].join(' · '); if (nu !== sist) { console.log(t(), 'mynt', l.mynt, nu); sist = nu; }
    if (l.tomma.length) await tryck(p, 'hylla_' + l.tomma[0]);
    if (l.ko && !l.folk.includes('mira')) await tryck(p, 'kassa_0');
    if (!l.avd.includes('brod') && !l.bygge && l.mynt > 150) await kop('stall_avd:brod', 0, 'bageri');
    else if (!l.st && l.mynt > 90 && l.avd.includes('brod')) await kop('stall_station', 0, 'korgar');
    else if (!l.folk.includes('mira') && l.niva >= 2 && l.mynt > 340) { await p.evaluate(() => window.__visa('folk')); await vanta(p, 700); await tryck(p, 'folk_mira'); await vanta(p, 400); await p.evaluate(() => window.__stang()); }
    else if (l.folk.includes('mira') && l.forb === '{}' && l.mynt > 340) await kop('forb_skylt', 1, 'skyltfönster');
    await vanta(p, 450);
  }
  await p.screenshot({ path: 'shots/balans-start.png' });
}
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
