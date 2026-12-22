// s9: prov av byggläget i iPhone-storlek. Spelar guiden som en ny spelare (tom butik → disken → kassan → påfyllning →
// första kunden), visar känslor och en kund som smiter, bygger ut och laddar en gammal sparfil.
// node tools/bygg.mjs [bredd höjd] [språk]   Bilder: shots/bygg-*.png. Fel i konsolen skrivs ut sist.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv'] = process.argv.slice(2);
const PORT = +(process.env.PORT || 9561);   // egen port per del: VAL=guide PORT=9562 node tools/bygg.mjs
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const VAL = process.env.VAL ? process.env.VAL.split(',') : null;
const ska = (n) => !VAL || VAL.includes(n);

async function sida(namn, spar, q = '') {
  const p = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => fel.push(namn + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('ERR_') && !m.text().includes('503') && !m.text().includes('status of 404')) fel.push(namn + ': ' + m.text()); });
  p.on('response', (r) => { if (r.status() === 404 && !r.url().includes('/audio/')) fel.push(namn + ': 404 ' + r.url()); });
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (spar) await p.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar);
  await p.goto(`http://127.0.0.1:${PORT}/?${spar ? '' : 'ny&'}lang=${LANG}&notch&jul=0${q.includes("snatt=") ? "" : "&snatt=0"}${q}`);
  try { await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 15000 }); }
  catch { fel.push(namn + ': startade inte'); }
  return p;
}
const vanta = (p, ms) => p.waitForTimeout(ms);
async function tryck(p, id, tyst) {
  const z = await p.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) { if (!tyst) fel.push('saknar yta ' + id); return false; }
  await p.mouse.click(z.x, z.y); await vanta(p, 350); return true;
}
// tryck på en ruta i rutnätet (spelets bildpunkter → skärmen)
async function tryckRuta(p, c, r) {
  const z = await p.evaluate(([c, r]) => { const L = window.__L, el = document.getElementById('spel').getBoundingClientRect(); const x = L.gx0 + c * 16 + 8, y = L.gy0 + r * 16 + 8; return { x: el.left + x / window.__Y.b * el.width, y: el.top + y / window.__Y.h * el.height }; }, [c, r]);
  await p.mouse.click(z.x, z.y); await vanta(p, 300);
}
const bild = (p, namn) => p.screenshot({ path: `shots/bygg-${namn}.png` });
// närbild runt en punkt i spelets bildpunkter
const narbild = async (p, namn, gx, gy, r = 30) => { const c = await p.evaluate(([gx, gy, r]) => { const el = document.getElementById('spel').getBoundingClientRect(), s = el.width / window.__Y.b; return { x: el.left + (gx - r) * s, y: el.top + (gy - r) * s, width: 2 * r * s, height: 2 * r * s }; }, [gx, gy, r]); await p.screenshot({ path: `shots/bygg-${namn}.png`, clip: c }); };
const guide = (p) => p.evaluate(() => window.__guide());
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- 1. ny spelare genom guiden ----------
if (ska('guide')) {
  const p = await sida('guide');
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!window.__yta('guide_hoppa'))); i++) await vanta(p, 300);
  await vanta(p, 400); await bild(p, '1-tom-butik');
  console.log('steg', await guide(p));
  await tryck(p, 'guide_nasta'); console.log('steg', await guide(p));
  await bild(p, '2-guide-pekar');
  await tryck(p, 'nav_bygg'); await vanta(p, 500); console.log('steg', await guide(p));
  await bild(p, '3-bygg-kvitto');
  await tryck(p, 'stall_avd:frukt'); console.log('steg', await guide(p), JSON.stringify(await p.evaluate(() => window.__bygg.G())));
  await bild(p, '4-stall-disk');
  // r2-m1: Ställ ut går inte att trycka på förrän spelaren har tryckt på golvet
  await tryck(p, 'bygg_ok', true); await vanta(p, 300);
  if ((await guide(p)) !== 'stallFrukt') fel.push('guide: Ställ ut gick att trycka på utan golvet');
  // r2-u4: dra disken med fingret två rutor åt höger och tillbaka; den ska följa med medan fingret är nere
  const ruta = (c, r) => p.evaluate(([c, r]) => { const L = window.__L, el = document.getElementById('spel').getBoundingClientRect(); return { x: el.left + (L.gx0 + c * 16 + 8) / window.__Y.b * el.width, y: el.top + (L.gy0 + r * 16 + 8) / window.__Y.h * el.height }; }, [c, r]);
  { const a = await ruta(2, 6), b = await ruta(4, 6); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(b.x, b.y, { steps: 8 }); await vanta(p, 200);
    const g = await p.evaluate(() => window.__bygg.G()); console.log('under draget', g.c, g.r); if (g.c !== 4) fel.push('drag: disken följde inte fingret');
    await bild(p, '4b-drar'); await p.mouse.move(a.x, a.y, { steps: 8 }); await p.mouse.up(); await vanta(p, 300); }
  console.log('efter golvet', await guide(p), JSON.stringify(await p.evaluate(() => window.__bygg.G())));
  await bild(p, '4c-golv-tryckt');
  await tryck(p, 'bygg_ok'); await vanta(p, 600); console.log('steg', await guide(p));
  await bild(p, '5-disk-utstalld');
  await tryck(p, 'nav_bygg'); await vanta(p, 500);
  await tryck(p, 'stall_kassa:0'); console.log('steg', await guide(p), JSON.stringify(await p.evaluate(() => window.__bygg.G())));
  { const g = await p.evaluate(() => window.__bygg.G()); await tryckRuta(p, g.c, g.r); }
  await tryck(p, 'bygg_ok'); await vanta(p, 600); console.log('steg', await guide(p));
  await bild(p, '6-kassa-utstalld');
  // 22 dec: steget om dörrarna (grön ingång, röd utgång) går vidare med Nästa
  if ((await guide(p)) !== 'dorrar') fel.push('guide: steget om dörrarna kom inte efter kassan');
  console.log('dörrar', JSON.stringify(await p.evaluate(() => ({ dorrar: window.__S.b[0].dorrar, kassa: window.__S.b[0].lay.find((s) => s.id === 'kassa:0') }))));
  await bild(p, '6b-dorrarna'); await tryck(p, 'guide_nasta'); await vanta(p, 400); console.log('steg', await guide(p));
  await tryck(p, 'hylla_frukt'); await vanta(p, 400);
  if (await p.evaluate(() => window.__D.namn === 'lager')) { await tryck(p, 'fyll_frukt', true); await vanta(p, 300); await p.evaluate(() => window.__stang()); }
  console.log('steg', await guide(p));
  for (let i = 0; i < 80 && !(await p.evaluate(() => !!window.__SIM.ko.find((k) => k?.[0]?.framme))); i++) await vanta(p, 300);
  await bild(p, '7-forsta-kunden');
  for (let i = 0; i < 14 && (await guide(p)) === 'kassaTryck'; i++) await tryck(p, 'kassa_0', true);
  await vanta(p, 600); console.log('steg', await guide(p));
  await tryck(p, 'guide_nasta', true); await vanta(p, 500);
  console.log('efter guiden', JSON.stringify(await p.evaluate(() => ({ guide: window.__S.guide, mynt: window.__S.mynt, lay: window.__S.b[0].lay }))));
  // spela en stund: kunderna kommer
  for (let i = 0; i < 20; i++) { await vanta(p, 1000); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); }); }
  await bild(p, '8-efter-guiden');
  await p.close();
}

// ---------- 2. butik med fyra hyllor: känslor och en smitare ----------
function spar({ avd = ['frukt', 'brod', 'mejeri', 'frys'], niva = 6, yta = 1, mynt = 9000, lay = null, steg, station = true, kassor = 1 } = {}) {
  const b = {
    avd: Object.fromEntries(avd.map((a, i) => [a, { lager: i === 1 ? 0 : 5, alder: 0 }])), bygge: null, xp: 20, niva, forb: {}, kassor, folk: {},
    dag: { n: 6, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0, yta, station,
  };
  if (lay) b.lay = lay;
  if (steg != null) b.steg = steg;
  return {
    v: 1, skapad: Date.now() - 5 * 864e5, sessioner: 12, dagar: [idag()], mynt, gem: 14, butik: 0, b: [b],
    kop: { own: {}, tx: [] }, svit: { n: 3, sista: idag() }, gava: { sista: idag() }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 300, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
// r2-m2: första dagen efter guiden pekar handen på den tomma disken och sedan på kassan när tre står i kö
if (ska('tips')) {
  for (const dag of [1, 2]) {
    const s = spar({ avd: ['frukt'], niva: 1, yta: 0, lay: [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }], station: false });
    s.b[0].avd.frukt.lager = 0; s.b[0].dag.n = dag; s.b[0].dag.tid = 0;
    const p = await sida('tips' + dag, s);
    await p.evaluate(() => { window.__h = []; const o = window.stats8?.h; window.stats8 = { ...(window.stats8 || {}), h: (x) => { window.__h.push(x); o?.(x); } }; if (window.__G) window.__G.tipsSett = null; for (let i = 0; i < 5; i++) window.__stang(); });
    await vanta(p, 800); if (dag === 1) await bild(p, '8b-tips-disk');
    const disk = await p.evaluate(() => window.__h.includes('tips_disk'));
    await p.evaluate(() => { window.__S.b[0].avd.frukt.lager = 8; });
    for (let i = 0; i < 40 && (await p.evaluate(() => window.__SIM.ko[0].length)) < 3; i++) { await vanta(p, 500); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
    await vanta(p, 400); if (dag === 1) await bild(p, '8c-tips-kassa');
    const kassa = await p.evaluate(() => window.__h.includes('tips_kassa')), ko = await p.evaluate(() => window.__SIM.ko[0].length);
    console.log('tips dag', dag, { disk, kassa, ko });
    if (dag === 1 && (!disk || !kassa)) fel.push('tips: handen visades inte dag 1');
    if (dag === 2 && (disk || kassa)) fel.push('tips: handen visades dag 2');
    await p.close();
  }
}
// r2-m3: mätaren nämner Veckans stånd först från dag 2, när bageriet är öppet
if (ska('stand')) {
  for (const dag of [1, 2]) {
    const s = spar({ avd: ['frukt', 'brod'], niva: 3, yta: 0, lay: [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 4, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }], station: false });
    s.b[0].avd.brod.lager = 5; s.b[0].dag.n = dag;
    const p = await sida('stand' + dag, s);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); window.__SIM.ko[0].length = 0; });
    await vanta(p, 400); await tryck(p, 'matare'); await vanta(p, 400);
    const id = await p.evaluate(() => window.__bygg.G()?.id ?? window.__D.namn);
    console.log('stånd dag', dag, '→ mätaren öppnar', id);
    if (dag === 1 && id === 'stand') fel.push('stand: mätaren pekade på ståndet dag 1');
    if (dag === 2 && id !== 'stand') fel.push('stand: mätaren pekade inte på ståndet dag 2');
    await p.close();
  }
}
// r2-a3: i 7×4 viker kön av längs raden när en hylla står ovanför banan; ingen står ovanpå någon annan
if (ska('ko')) {
  for (const [namn, lay] of [['fri', [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }]], ['hylla-ovanfor', [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }]], ['tatt', [{ id: 'avd:frukt', c: 2, r: 7 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }]]]) {
    const s = spar({ avd: ['frukt', 'brod'], niva: 3, yta: 0, lay, station: false });
    s.b[0].avd.brod.lager = 5;
    const p = await sida('ko-' + namn, s);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
    for (let i = 0; i < 60 && (await p.evaluate(() => window.__SIM.ko[0].length)) < 5; i++) { await vanta(p, 400); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
    await vanta(p, 2500);
    const pl = await p.evaluate(() => window.__SIM.ko[0].map((k) => ({ x: Math.round(k.vag.at(-1)?.x ?? k.x), y: Math.round(k.vag.at(-1)?.y ?? k.y) })));
    console.log('kö', namn, JSON.stringify(pl));
    const k0 = pl.slice(1), krock = k0.some((a, j) => k0.some((b, m) => m > j && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 6));
    if (namn !== 'tatt' && krock) fel.push('kö ' + namn + ': två står på samma plats');
    await bild(p, 'ko-' + namn);
    await p.close();
  }
}
// r2-a5: i 9×6 sprids kunderna över hyllorna och står inte framför lapparna
if (ska('sprid')) {
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  const s = spar({ avd, niva: 14, kassor: 3, station: undefined });
  delete s.b[0].yta; delete s.b[0].station; delete s.sett.bygg9; s.b[0].steg = 2;
  for (const d of avd) s.b[0].avd[d].lager = 6;
  const p = await sida('sprid', s);
  if (process.env.VISA) { p.on('console', (m) => { if (m.text().startsWith('framför')) console.log(m.text()); }); await p.evaluate(() => { window.__visaSprid = true; }); }
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  const matt = [];
  for (let i = 0; i < 24; i++) {
    await vanta(p, 600);
    await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); for (const d in window.__S.b[0].avd) window.__S.b[0].avd[d].lager = 6; window.__nyKund?.(); window.__nyKund?.(); });
    if (i > 8) matt.push(await p.evaluate(() => {
      const L = window.__L, per = {}; let framfor = 0;
      for (const k of window.__SIM.kunder) {
        if (k.fas !== 'plocka') continue;
        per[k.mal] = (per[k.mal] || 0) + 1;
        for (const d in L.plats) { const l = L.plats[d].lapp; if (l && k.x > l.x && k.x < l.x + l.w && k.y - 25 < l.y + l.h && k.y > l.y) { framfor++; if (window.__visaSprid) console.log('framför', d, JSON.stringify(l), k.mal, Math.round(k.x), Math.round(k.y), JSON.stringify(k.malPunkt), JSON.stringify(k.vag.at(-1) || null)); } }
      }
      return { per, framfor };
    }));
  }
  const tot = {}, fr = matt.reduce((a, m) => a + m.framfor, 0);
  for (const m of matt) for (const d in m.per) tot[d] = (tot[d] || 0) + m.per[d];
  console.log('sprid: plockar per hylla', JSON.stringify(tot), 'framför lappen', fr);
  await bild(p, 'sprid');
  await p.close();
}
// r2-s1: bröd och mejeri med en ruta emellan är grannar och säljer för 10 % mer; längre isär inte
if (ska('granne')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 8 }, { id: 'avd:brod', c: 2, r: 6 }, { id: 'avd:mejeri', c: 5, r: 6 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod', 'mejeri'], niva: 6, yta: 2, lay, station: false });
  const p = await sida('granne', s);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 3000);
  const nara = await p.evaluate(() => ({ par: window.__granne.par(), brod: window.__granne.pris('brod'), sett: window.__S.sett.grannar || [] }));
  await bild(p, '15-grannar');
  // flytta mejeriet långt bort: ringen syns, ingen länk; sedan tillbaka: länken
  await p.evaluate(() => { window.__bygg.start('avd:mejeri'); const g = window.__bygg.G(); g.c = 7; g.r = 4; });
  await vanta(p, 400); await bild(p, '15b-granne-langt');
  await p.evaluate(() => { const g = window.__bygg.G(); g.c = 7; g.r = 4; window.__bygg.ok(); });
  await vanta(p, 600);
  const langt = await p.evaluate(() => ({ par: window.__granne.par(), brod: window.__granne.pris('brod') }));
  await p.evaluate(() => { window.__bygg.start('avd:mejeri'); const g = window.__bygg.G(); g.c = 5; g.r = 6; });
  await vanta(p, 400); await bild(p, '15c-granne-lank');
  console.log('granne nära', JSON.stringify(nara), 'långt', JSON.stringify(langt));
  if (nara.par.length !== 1 || !nara.sett.includes('brod')) fel.push('granne: paret räknades inte, eller lappen kom inte');
  if (langt.par.length !== 0 || Math.round(nara.brod / langt.brod * 100) !== 110) fel.push('granne: priset ändrades inte med 10 %');
  await p.close();
}
// r2-s2: inredningen köps i Bygg för mynt eller gem och ställs ut på en ruta
if (ska('dekor')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod'], niva: 7, yta: 2, lay, station: false, mynt: 5000 });
  s.gem = 40;
  const p = await sida('dekor', s);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 800);
  await tryck(p, 'nav_bygg'); await vanta(p, 500);
  // rulla ner till inredningen
  for (let i = 0; i < 6 && !(await p.evaluate(() => { const z = window.__yta('stall_dekor:vaxt'); return z && z.y + z.h < window.__Y.h - 60; })); i++) { await p.mouse.move(195, 600); await p.mouse.down(); await p.mouse.move(195, 380, { steps: 6 }); await p.mouse.up(); await vanta(p, 300); }
  await bild(p, '16-dekor-lista');
  const fore = await p.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem }));
  await tryck(p, 'stall_dekor:vaxt'); await vanta(p, 300);
  await p.evaluate(() => { const g = window.__bygg.G(); g.c = 4; g.r = 8; }); await vanta(p, 200); await bild(p, '16b-dekor-stall');
  await p.evaluate(() => window.__bygg.ok()); await vanta(p, 500);
  await p.evaluate(() => { window.__bygg.start('dekor:fontan'); const g = window.__bygg.G(); g.c = 1; g.r = 9; window.__bygg.ok(); }); await vanta(p, 600);
  const efter = await p.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, dekor: window.__S.b[0].dekor, lay: window.__S.b[0].lay.filter((x) => x.id.startsWith('dekor')) }));
  console.log('dekor', JSON.stringify(fore), '→', JSON.stringify(efter));
  if (fore.mynt - efter.mynt !== 300 || fore.gem - efter.gem !== 25 || efter.lay.length !== 2) fel.push('dekor: köpet eller utställningen blev fel');
  for (let i = 0; i < 6; i++) { await vanta(p, 700); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
  await bild(p, '16c-dekor-butik');
  await p.close();
}
// r2-s3: butikens betyg syns på skylten och på kvittot; glada kunder drar upp och arga drar ner
if (ska('betyg')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod'], niva: 4, yta: 2, lay, station: false });
  s.b[0].betyg = { p: 30, m: 2 };
  const p = await sida('betyg', s);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 800);
  const fem = await p.evaluate(() => window.__betyg());
  await bild(p, '17-betyg-skylt');
  { const z = await p.evaluate(() => window.__yta('butik_betyg')); if (z) await narbild(p, '17a-betyg-nara', z.x + z.w / 2, z.y + z.h / 2, 40); }
  await tryck(p, 'butik_betyg'); await vanta(p, 600);
  const ruta = await p.evaluate(() => window.__D.namn);
  await bild(p, '17b-betyg-info');
  await p.evaluate(() => window.__stang()); await vanta(p, 400);
  // tio arga kunder drar ner betyget
  await p.evaluate(() => { window.__S.b[0].betyg = { p: 2, m: 2 }; });
  const tre = await p.evaluate(() => window.__betyg());
  await p.evaluate(() => { for (let i = 0; i < 12; i++) { window.__nyKund(); const k = window.__SIM.kunder.at(-1); k.bubbla = { typ: 'arg', t: 0 }; } });
  await vanta(p, 600);
  const ett = await p.evaluate(() => ({ b: window.__betyg(), g: window.__S.b[0].betyg }));
  await narbild(p, '17c-betyg-ett', ...(await p.evaluate(() => { const z = window.__yta('butik_betyg'); return [z.x + z.w / 2, z.y + z.h / 2]; })), 40);
  // kvittot
  await p.evaluate(() => window.__visa('kvitto', { n: 3, kunder: 40, varor: 90, tappade: 2, salt: 1200, bonus: 120, rad: '' }));
  await vanta(p, 2500); await bild(p, '17d-betyg-kvitto');
  console.log('betyg fem', fem, 'tre', tre, 'efter arga', JSON.stringify(ett), 'ruta', ruta);
  if (fem !== 5 || tre !== 3 || ett.b > 2) fel.push('betyg: stjärnorna räknades fel');
  if (ruta !== 'info') fel.push('betyg: skylten öppnade ingen förklaring');
  await p.close();
}
// r2-s4: Ordna åt mig ställer upp butiken (grannarna bredvid varandra), Ångra ger tillbaka; tre sparade upplägg
if (ska('ordna')) {
  const lay = [{ id: 'avd:frukt', c: 1, r: 4 }, { id: 'avd:mejeri', c: 6, r: 4 }, { id: 'avd:brod', c: 2, r: 7 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod', 'mejeri'], niva: 6, yta: 2, lay, station: false });
  const p = await sida('ordna', s);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 800);
  const L0 = () => p.evaluate(() => JSON.stringify(window.__S.b[0].lay.map((x) => [x.id, x.c, x.r]).sort()));
  const fore = await L0();
  await p.evaluate(() => { window.__G.bygg = { lage: 'flytta', vald: null }; }); await vanta(p, 300);
  await bild(p, '18-ordna-fore');
  await tryck(p, 'flytta_ordna'); await vanta(p, 1200);
  const efter = await L0(), par = await p.evaluate(() => window.__granne.par());
  await bild(p, '18b-ordna-efter');
  await tryck(p, 'flytta_angra'); await vanta(p, 500);
  const angrat = await L0();
  // spara det egna upplägget i plats 1, ordna, och ställ upp plats 1 igen
  await tryck(p, 'flytta_upplagg'); await vanta(p, 700);
  await tryck(p, 'upplagg_spara_0'); await vanta(p, 400);
  await bild(p, '18c-upplagg');
  await p.evaluate(() => window.__stang()); await vanta(p, 400);
  await tryck(p, 'flytta_ordna'); await vanta(p, 600);
  await tryck(p, 'flytta_upplagg'); await vanta(p, 700);
  await tryck(p, 'upplagg_anvand_0'); await vanta(p, 700);
  const atersatt = await L0();
  console.log('ordna före', fore, '\n efter', efter, 'par', JSON.stringify(par), '\n ångrat', angrat === fore, 'upplägg', atersatt === fore);
  if (efter === fore || par.length !== 1) fel.push('ordna: butiken ordnades inte, eller grannarna hamnade inte bredvid varandra');
  if (angrat !== fore) fel.push('ordna: Ångra gav inte tillbaka upplägget');
  if (atersatt !== fore) fel.push('ordna: det sparade upplägget ställdes inte upp');
  await p.close();
  // den minsta butiken, full: Ordna ska ändå få plats med allt
  for (const yta of [0, 1, 3]) {
    const p2 = await sida('ordna-' + yta, spar({ avd: ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'kaffe'].slice(0, [4, 5, 6, 6][yta]), niva: 8, yta, station: yta > 0 }));
    await p2.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); }); await vanta(p2, 600);
    const n0 = await p2.evaluate(() => window.__S.b[0].lay.length);
    await p2.evaluate(() => { window.__G.bygg = { lage: 'flytta', vald: null }; }); await vanta(p2, 200);
    const d0 = await p2.evaluate(() => window.__D.namn); await tryck(p2, 'flytta_ordna'); await vanta(p2, 900); console.log('ruta före', d0, 'bygg', await p2.evaluate(() => window.__G.bygg?.lage));
    const r = await p2.evaluate(() => ({ n: window.__S.b[0].lay.length, angra: !!window.__G.bygg?.fore }));
    await bild(p2, '18d-ordna-yta' + yta);
    console.log('ordna yta', yta, 'saker', n0, '→', JSON.stringify(r));
    if (r.n !== n0) fel.push('ordna: saker försvann i storlek ' + yta);
    await p2.close();
  }
}
// r2-s5: besök en kompis butik från anslagstavlan och ge ett hjärta (servern spelas upp i testet)
if (ska('besok')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod'], niva: 4, yta: 2, lay, station: false });
  const p = await sida('besok', s);
  const skickat = { butik: null, hjarta: 0, hamtat: 0 };
  const kompis = { yta: 3, steg: 2, lay: [['avd:frukt', 1, 3], ['avd:brod', 4, 3], ['avd:mejeri', 6, 3], ['avd:kott', 1, 6], ['avd:nyhet', 4, 6], ['kassa:0', 6, 8], ['kassa:1', 3, 8], ['station', 8, 5], ['dekor:fontan', 9, 7]] };
  await p.route('**/grocery.8bitcat.io/**', async (r) => {
    const u = new URL(r.request().url()), b = r.request().postDataJSON?.() || {};
    const j = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.pathname === '/vanner') return j({ kod: '111111', vanner: [{ kod: '123456', namn: 'Amber Fox', rang: 7, streak: 3 }] });
    if (u.pathname === '/reg') return j({ kod: '111111' });
    if (u.pathname === '/butik') { skickat.butik = b.butik; return j({ ok: true }); }
    if (u.pathname === '/besok') return j({ ok: true, namn: 'Amber Fox', butik: kompis, hjarta: skickat.hjarta > 0, kvar: skickat.hjarta === 0 });
    if (u.pathname === '/hjarta') { skickat.hjarta++; return j(skickat.hjarta > 1 ? { ok: false, fel: 'idag' } : { ok: true, gem: 1 }); }
    if (u.pathname === '/hjarta/hamta') { const f = skickat.hamtat++ ? [] : ['Amber Fox', 'Quiet Heron']; return j({ ok: true, gem: f.length, fran: f }); }
    return j({ ok: false });
  });
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 600);
  const gem0 = await p.evaluate(() => window.__S.gem);
  await tryck(p, 'anslag'); await vanta(p, 1500);
  const gem1 = await p.evaluate(() => window.__S.gem);
  await bild(p, '19-vanner');
  await tryck(p, 'besok_123456'); await vanta(p, 1200);
  await bild(p, '19b-besok');
  await tryck(p, 'besok_hjarta'); await vanta(p, 800);
  const gem2 = await p.evaluate(() => window.__S.gem);
  await bild(p, '19c-hjarta');
  await tryck(p, 'besok_hjarta', true); await vanta(p, 500);
  console.log('besök gem', gem0, '→', gem1, '(hjärtan) →', gem2, '(gav)', 'hjärta-anrop', skickat.hjarta, 'butik skickad', JSON.stringify(skickat.butik));
  if (gem1 - gem0 !== 2) fel.push('besok: hjärtan från kompisar gav inte gem');
  if (gem2 - gem1 !== 1) fel.push('besok: att ge ett hjärta gav inte 1 gem');
  if (skickat.hjarta !== 1) fel.push('besok: hjärtat gick att ge två gånger');
  if (!skickat.butik || skickat.butik.lay.length !== 3 || skickat.butik.yta !== 2) fel.push('besok: butiken skickades inte till servern');
  await p.close();
}
// r2-s6: Snattarveckan: lappen när veckan börjar, larmbågen till halva priset, bockar för fångade och gem i Mål
if (ska('snatt')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 7, r: 8 }];
  const s = spar({ avd: ['frukt', 'brod'], niva: 4, yta: 2, lay, station: false });
  s.b[0].dag.n = 5;
  const p = await sida('snatt', s, '&snatt=1');
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  for (let i = 0; i < 30 && (await p.evaluate(() => window.__D.namn)) !== 'belon'; i++) { await p.evaluate(() => { if (window.__D.namn === 'handelse') window.__stang(); }); await vanta(p, 250); }   // en slumpad händelse kan komma före
  const ruta = await p.evaluate(() => window.__D.namn);
  await vanta(p, 500); await bild(p, '20-snatt-vecka');
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); }); await vanta(p, 400);
  const larm = await p.evaluate(() => window.__snatt.larm());
  // fånga två smitare
  let fangade = 0;
  for (let i = 0; i < 200 && fangade < 2; i++) {
    if (i % 8 === 0) await p.evaluate(() => { for (const k of window.__SIM.kunder) if (k.fas === 'in' || k.fas === 'handla') k.tjuv = true; if (!window.__SIM.kunder.some((k) => k.fas === 'in' || k.fas === 'handla')) window.__nyKund?.(); });
    await p.evaluate(() => { if (window.__D.namn) window.__stang(); });   // en händelseruta pausar butiken
    await vanta(p, 200);
    // kassan ska inte hinna före provets tryck
    const id = await p.evaluate(() => { for (const k of window.__SIM.kunder) if (k.sedd) k.sedd = { 0: true, 1: true, 2: true }; return window.__SIM.kunder.find((k) => k.fas === 'smyger')?.id; });
    if (id != null && (await tryck(p, 'smit_' + id, true))) { fangade++; await vanta(p, 300); if (fangade === 1) await bild(p, '20b-snatt-bock'); }
  }
  const n = await p.evaluate(() => window.__S.snatt?.n || 0);
  await p.evaluate(() => { window.__S.snatt.n = 5; for (let i = 0; i < 5; i++) window.__stang(); }); await vanta(p, 400);
  await tryck(p, 'nav_mal'); await vanta(p, 900); await bild(p, '20c-snatt-mal');
  const gem0 = await p.evaluate(() => window.__S.gem);
  await tryck(p, 'snatt_hamta'); await vanta(p, 500);
  const gem1 = await p.evaluate(() => window.__S.gem);
  console.log('snatt ruta', ruta, 'larm', larm, 'fångade', fangade, 'bockar', n, 'gem', gem0, '→', gem1);
  if (ruta !== 'belon') fel.push('snatt: lappen om Snattarveckan kom inte');
  if (larm !== 600) fel.push('snatt: larmbågen kostar inte halva priset (' + larm + ')');
  if (fangade < 2 || n !== fangade) fel.push('snatt: fångade gav inte bockar');
  if (gem1 - gem0 !== 10) fel.push('snatt: kortet gav inte 10 gem');
  await p.close();
}
// r2-p5: Bygg ut-veckan: rutan en gång, ×2 efter nivån och dubbel erfarenhet
if (ska('byggut')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }];
  const s = spar({ avd: ['frukt'], niva: 3, yta: 0, lay, station: false });
  const p = await sida('byggut', s, '&byggut=1');
  for (let i = 0; i < 30 && (await p.evaluate(() => window.__D.namn)) !== 'belon'; i++) { await p.evaluate(() => { if (window.__D.namn && window.__D.namn !== 'belon') window.__stang(); }); await vanta(p, 250); }
  const ruta = await p.evaluate(() => window.__D.namn);
  await vanta(p, 400); await bild(p, '22-byggut-ruta');
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); }); await vanta(p, 500); await bild(p, '22b-byggut-hud');
  const xpF = await p.evaluate(() => window.__byggut.xpF());
  console.log('byggut ruta', ruta, 'xpF', xpF);
  if (ruta !== 'belon') fel.push('byggut: rutan om Bygg ut-veckan kom inte');
  if (xpF !== 2) fel.push('byggut: erfarenheten är inte dubbel');
  await p.close();
  const p2 = await sida('byggut0', s, '&byggut=0');
  if ((await p2.evaluate(() => window.__byggut.xpF())) !== 1) fel.push('byggut: dubbel erfarenhet utanför veckan');
  await p2.close();
}
// r2-p2: räcker inte mynten till nästa storlek visar Bygg ut-rutan Startkorgen så länge erbjudandet gäller
if (ska('startkorg')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }];
  for (const [mynt, ska_synas] of [[100, true], [90000, false]]) {
    const s = spar({ avd: ['frukt', 'brod'], yta: 0, niva: 4, lay, station: false, mynt });
    s.erbj = { ...(s.erbj || {}), start: Date.now(), startSedd: true, startDag: idag() };
    const p = await sida('startkorg', s);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); }); await vanta(p, 600);
    await tryck(p, 'utbygg'); await vanta(p, 900);
    const syns = await p.evaluate(() => !!window.__yta('utbygg_startkorg'));
    if (ska_synas) await bild(p, '21-utbygg-startkorg');
    console.log('startkorg mynt', mynt, 'syns', syns);
    if (syns !== ska_synas) fel.push('startkorg: raden ' + (ska_synas ? 'saknas' : 'syns fast mynten räcker'));
    await p.close();
  }
}
if (ska('kanslor')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 5 }, { id: 'avd:brod', c: 5, r: 5 }, { id: 'avd:mejeri', c: 2, r: 7 }, { id: 'avd:frys', c: 5, r: 7 }, { id: 'kassa:0', c: 7, r: 8 }, { id: 'station', c: 7, r: 5 }];
  const p = await sida('kanslor', spar({ lay }));
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  for (let i = 0; i < 16; i++) { await vanta(p, 1000); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
  await bild(p, '9-kanslor');
  // en smitare: tvinga nästa kund att smita och ta bilden när han smyger
  // bara en kund som fortfarande handlar går mot dörren i stället för kassan (den som står i kön har redan valt)
  let sag = false;
  for (let i = 0; i < 120; i++) {
    if (i % 8 === 0) await p.evaluate(() => { for (const k of window.__SIM.kunder) if (k.fas === 'in' || k.fas === 'handla') k.tjuv = true; if (!window.__SIM.kunder.some((k) => k.fas === 'in' || k.fas === 'handla')) window.__nyKund?.(); });
    await vanta(p, 250);
    const s = await p.evaluate(() => window.__SIM.kunder.some((k) => k.fas === 'smyger'));
    if (s) { await vanta(p, 500); await bild(p, '10-smitare'); const k = await p.evaluate(() => { const k = window.__SIM.kunder.find((k) => k.fas === 'smyger'); return k && { x: k.x, y: k.y }; }); if (k) await narbild(p, '10n-smitare-nara', k.x, k.y - 12); sag = true; break; }
  }
  if (!sag) fel.push('kanslor: ingen kund smög');
  else {
    const id = await p.evaluate(() => window.__SIM.kunder.find((k) => k.fas === 'smyger')?.id);
    // r2-a2: tryckytan är inte bredare än figuren (hyllan bakom ska gå att trycka på)
    const z = await p.evaluate((id) => window.__yta('smit_' + id), id); if (z && z.w > 20) fel.push('smit: tryckytan är ' + z.w + ' bred');
    const kp = await p.evaluate((id) => { const k = window.__SIM.kunder.find((k) => k.id === id); return { x: k.x, y: k.y }; }, id);
    const ok = await tryck(p, 'smit_' + id, true);
    await vanta(p, 250); await bild(p, '10b-fangad');
    { const k = await p.evaluate((id) => { const k = window.__SIM.kunder.find((k) => k.id === id); return k && { x: k.x, y: k.y }; }, id); if (k) await narbild(p, '10m-fangad-nara', k.x, k.y - 12); }
    await vanta(p, 150);
    console.log('fångad', ok, await p.evaluate(() => window.__SIM.kunder.filter((k) => k.fas === 'smyger').length));
  }
  await p.close();
}

// ---------- 3. utbyggnad ----------
if (ska('utbygg')) {
  const lay = [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'avd:brod', c: 5, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }];
  const p = await sida('utbygg', spar({ avd: ['frukt', 'brod'], yta: 0, niva: 4, lay, station: false }));
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  await vanta(p, 800); await bild(p, '11-fore-utbyggnad');
  await tryck(p, 'utbygg'); await vanta(p, 400);
  for (let i = 0; i < 15 && !(await p.evaluate(() => !!window.__yta('utbygg_kop'))); i++) await vanta(p, 200);
  await bild(p, '12-utbygg-ruta');
  await tryck(p, 'utbygg_kop'); for (const n of ['a', 'b', 'c', 'd', 'e', 'f']) { await bild(p, '12' + n + '-utbygger'); await vanta(p, 150); } await vanta(p, 2500);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  for (let i = 0; i < 6; i++) { await vanta(p, 1000); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
  console.log('yta efter', await p.evaluate(() => window.__S.b[0].yta));
  await bild(p, '13-efter-utbyggnad');
  // ställ ut mejeriet ur Bygg och flytta det
  await p.evaluate(() => { window.__S.b[0].niva = 6; });
  await tryck(p, 'nav_bygg'); await vanta(p, 500); await bild(p, '14-bygg-lista');
  await p.close();
}

// ---------- 4. gamla sparfiler ----------
if (ska('gammal')) {
  for (const [namn, avd, kassor] of [['gammal-2', ['frukt', 'brod'], 1], ['gammal-6', ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'], 3], ['gammal-10', ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'], 3]]) {
    const s = spar({ avd, niva: avd.length * 2 + 2, kassor, station: undefined });
    delete s.b[0].yta; delete s.b[0].station; delete s.sett.bygg9; s.b[0].steg = avd.length >= 10 ? 3 : avd.length >= 6 ? 2 : 0;
    const p = await sida(namn, s);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
    for (let i = 0; i < 8; i++) { await vanta(p, 1000); await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); window.__nyKund?.(); }); }
    console.log(namn, JSON.stringify(await p.evaluate(() => ({ yta: window.__S.b[0].yta, n: window.__S.b[0].lay?.length, forrad: window.__S.b[0].lay && Object.keys(window.__S.b[0].avd).length - window.__S.b[0].lay.filter((s) => s.id.startsWith('avd:')).length }))));
    await bild(p, namn);
    await p.close();
  }
}
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
