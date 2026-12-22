// Bilder av varje skärm före och efter omritningen: node tools/omritning.mjs fore|efter [scen,scen…]
// → tools/out/omritning/<scen>-<fore|efter>.png i 390×844 (dpr 2). Fast slumpfrö och fast klocka, så att samma folk och
// samma bilar syns i båda. Fem sidor åt gången i en webbläsare.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const NAR = process.argv[2] || 'efter', VAL = process.argv[3]?.split(',');
const [W, H] = (process.env.MATT || '390x844').split('x').map(Number), UT = process.env.UT || 'tools/out/omritning', LANG = process.env.SPRAK || 'sv';
fs.mkdirSync(UT, { recursive: true });
const PORT = 9620 + Math.floor(Math.random() * 60), srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const NU = new Date('2027-01-19T11:00:00'), nu = NU.getTime(), idag = '2027-01-19', fel = [];
const ALLA = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
function spar({ n = 2, niva = 4, yta = 0, steg = 0, kassor = 1, folk = {}, forb = {}, mynt = 9000, butik = 0, dekor = null, utse = null, bygge = null, tid = 40, own = {}, lager = 5 } = {}) {
  const avd = ALLA.slice(0, n), b = {
    avd: Object.fromEntries(avd.map((a, i) => [a, { lager: i === 1 && n < 4 ? 0 : lager, alder: 0 }])), bygge, xp: 20, niva, forb, kassor, folk,
    dag: { n: 6, salt: 900, kunder: 22, tappade: 1, tid, varor: 60 }, intjant: 0, takt: 0, yta, station: yta > 0, steg };
  if (dekor) b.dekor = dekor;
  if (utse) b.utse = utse;
  return { v: 1, skapad: nu - 5 * 864e5, sessioner: 12, dagar: [idag], mynt, gem: 64, butik, b: butik ? [...Array(butik).fill(0).map(() => structuredClone(b)), b] : [b], kop: { own, tx: [] },
    svit: { n: 3, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] }, vecka: { v: '', kunder: 0 }, kunderTot: 300, saltTot: 0, ljud: { musik: 0, ljud: 0 },
    sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true, byggut: true, grannar: [], betyg: true, smit: true, smit2: true }, erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {} };
}
const STOR = { n: 10, niva: 24, yta: 4, steg: 3, kassor: 3, folk: { mira: 3, tove: 2, olle: 2, greta: 1 }, forb: { skylt: 3, vagn: 2, hylla: 2, kyl: 1, musik: 1, pris: 1, larm: 1 }, mynt: 482500 };
const ruta = (namn, data, s = { n: 4, niva: 6, yta: 1, steg: 1 }) => ({ s, gor: (p) => p.evaluate(([n, d]) => { window.__visa(n, d || {}); }, [namn, data]) });
const S = {
  'butik-1-hildas': { s: {}, kunder: 5 }, 'butik-2-uppfraschad': { s: { n: 4, niva: 8, yta: 1, steg: 1 }, kunder: 7 },
  'butik-3-riktig': { s: { n: 7, niva: 14, yta: 2, steg: 2, kassor: 2, folk: { mira: 1, olle: 1 }, forb: { vagn: 1 } }, kunder: 9 }, 'butik-4-stormarknad': { s: STOR, kunder: 14 },
  'kvall': { s: { ...STOR, tid: 78 }, kunder: 10 }, 'jul': { s: { n: 6, niva: 12, yta: 2, steg: 2, kassor: 2 }, q: '&jul=1', kunder: 7 },
  'hamnen': { s: { ...STOR, butik: 1, n: 6, yta: 2, steg: 2 }, kunder: 8 },
  'inredning': { s: { n: 5, niva: 14, yta: 2, steg: 1 }, dekor: true, kunder: 6 },
  'guide-1': { ny: true }, 'guide-2': { ny: true, gor: async (p) => { await tryck(p, 'guide_nasta'); } },
  'stall-ut': { s: { n: 4, niva: 8, yta: 1, steg: 1, mynt: 90000 }, gor: (p) => p.evaluate(() => window.__bygg.start?.('dekor:vaxt') ?? (window.__visa('bygg', { flik: 0 }))) },
  'bygge': { s: { n: 3, niva: 8, yta: 1, steg: 1, bygge: { avd: 'frys', start: nu - 1000, tid: 600, klar: nu + 600e3 } }, kunder: 4 },
  'ruta-lager': ruta('lager'), 'ruta-folk': ruta('folk', null, STOR), 'ruta-bygg-stall': ruta('bygg', { flik: 0 }), 'ruta-bygg-forb': ruta('bygg', { flik: 1 }), 'ruta-bygg-butiker': ruta('bygg', { flik: 2 }), 'ruta-bygg-utseende': ruta('bygg', { flik: 3 }),
  'ruta-utbygg': ruta('utbygg'), 'ruta-mal': ruta('mal'), 'ruta-kop': ruta('kop'), 'ruta-meny': ruta('meny'), 'ruta-sprak': ruta('sprak'), 'ruta-vanner': ruta('vanner'), 'ruta-gava': ruta('gava'), 'ruta-fler': ruta('fler'),
  'ruta-kvitto': ruta('kvitto', { n: 3, kunder: 41, varor: 97, tappade: 2, salt: 1840, bonus: 184, rad: 'Ett nytt rekord!' }), 'ruta-borta': ruta('borta', { res: { sek: 7200, summa: 3120, kedja: 0, kunder: 88, gammalt: 3 } }),
};
const tryck = async (p, id) => { const z = await p.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id); if (z) await p.mouse.click(z.x, z.y); else fel.push('saknar yta ' + id); };
async function ta(namn) {
  const o = S[namn], p = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => fel.push(`${namn}: ${e.message} ${(e.stack || '').split('\n')[1]}`));
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await p.clock.setSystemTime(NU);
  await p.addInitScript((s) => { let a = 7; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; if (s) localStorage.setItem('grocery.spar', JSON.stringify(s)); }, o.ny ? null : spar(o.s));
  await p.goto(`http://127.0.0.1:${PORT}/?${o.ny ? 'ny&' : ''}lang=${LANG}&notch&snatt=0&byggut=0${o.q || '&jul=0'}`);
  await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 20000 });
  if (o.ny) { await p.waitForFunction(() => !!window.__yta('guide_hoppa'), null, { timeout: 15000 }); await p.waitForTimeout(500); if (o.gor) await o.gor(p); await p.waitForTimeout(500); }
  else {
    await p.evaluate(async (dekor) => {
      for (let i = 0; i < 5; i++) window.__stang();
      if (dekor) window.__S.b[window.__S.butik].dekor = ['vaxt', 'bank', 'docka', 'fontan'];
      window.__ordna.ordna(); window.__G.bygg = null; window.__G.toast = null;
      if (dekor) { const m = await import('/js/rutnat.js'), sp = await import('/js/spar.js'); for (const x of ['vaxt', 'bank', 'docka', 'fontan']) { const id = 'dekor:' + x; const pl = m.hittaPlats(id); if (pl && !sp.lay().some((s) => s.id === id)) sp.B().lay.push({ id, ...pl }); } (await import('/js/plan.js')).ordna(); }
    }, !!o.dekor);
    for (let i = 0; i < (o.kunder || 0); i++) { await p.evaluate(() => { if (window.__D.namn) window.__stang(); window.__nyKund(); }); await p.waitForTimeout(420); }
    if (o.gor) { await o.gor(p); await p.waitForTimeout(900); }
    await p.evaluate(() => { window.__G.toast = null; }); await p.waitForTimeout(60);
  }
  await p.screenshot({ path: `${UT}/${namn}-${NAR}.png` }); await p.close();
}
const ko = Object.keys(S).filter((n) => !VAL || VAL.some((v) => n.startsWith(v))), t0 = Date.now();
await Promise.all([1, 2, 3, 4, 5].map(async () => { while (ko.length) { const n = ko.shift(); try { await ta(n); } catch (e) { fel.push(n + ': ' + e.message.split('\n')[0]); } } }));
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, fel.join('\n') || 'inga fel'); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
