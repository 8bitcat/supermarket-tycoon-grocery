// Supermarket Tycoon – butikens rutnät (s9: spelaren bygger butiken själv). Vilka rutor som är golv, vad som står var,
// var kunderna kan gå, om en sak får ställas på en ruta och kortaste vägen mellan två rutor. Räknar bara i rutor;
// plan.js gör om till bildpunkter. Ritar ingenting.
// En sak får inte stänga vägen: från dörren ska kunderna nå framsidan på varje hylla, banan vid varje kassa och
// lagerdörren (Olle). Ingången och utgången (i nedersta raden, 22 dec) och rutan framför lagerdörren (uppe till höger)
// hålls alltid fria, och utgången ska gå att nå.
import { SAKER, MAX_K, MAX_R, AVD_ORDNING, KASSOR, GRANNAR } from './data.js';
import { B, lay, sakTyp, sakArg, ytaRekt, layVer, agerSak, staller, layAndrad, spara } from './spar.js';

export const N = MAX_K * MAX_R;
const idx = (c, r) => r * MAX_K + c;
// rutornas sorter: 0 utanför butiken, 1 golv, 2 upptagen (hylla, disk), 3 hålls fri (dörren, lagret), 4 kassabana (går att gå på)
export const UTE = 0, GOLV = 1, UPPTAGEN = 2, FRI = 3, BANA = 4;
// ---------- 22 dec: ingång och utgång ----------
// Carl: «det måste finnas en utgång och ingång i affären». B().dorrar = { in, ut } är kolumner i nedersta raden.
// Saknas de (ny butik eller sparfil från förut) sitter ingången nere till höger som förut, och utgången på första
// lediga ruta bredvid kassa 1 (vänster först), så att kunderna går förbi kassorna på väg ut; utan kassa längst till
// vänster. Får ingenting plats blir ingången också utgång. Spelaren flyttar dörrarna i byggläget.
let tvinga = null;                                   // dörrarna som prövas (kanStallaDorr, standardDorrar)
const dd = () => tvinga || dorrar();
export function dorrar() {
  const b = B(), R = ytaRekt();
  if (!b.dorrar || typeof b.dorrar.in !== 'number' || typeof b.dorrar.ut !== 'number') b.dorrar = standardDorrar();
  const kl = (c) => Math.max(R.c0, Math.min(R.c1, c));
  return { in: kl(b.dorrar.in), ut: kl(b.dorrar.ut) };
}
function medDorrar(d, f) { const f0 = tvinga; tvinga = d; try { return f(); } finally { tvinga = f0; } }
function standardDorrar() {
  const R = ytaRekt(), inC = R.c1, k0 = staller('kassa:0');
  const kol = [];
  for (let c = R.c0; c <= R.c1; c++) if (c !== inC) kol.push(c);
  if (k0) kol.sort((a, b) => Math.abs(a - k0.c + 0.5) - Math.abs(b - k0.c + 0.5));
  for (const c of kol) {
    const d = { in: inC, ut: c };
    if (medDorrar(d, () => { const k = karta(); return ruta(k, c, R.r1) === FRI && allaNas(k, lay()); })) return d;
  }
  return { in: inC, ut: inC };
}
export const dorrRuta = () => ({ c: dd().in, r: ytaRekt().r1 });
export const utRuta = () => ({ c: dd().ut, r: ytaRekt().r1 });
// får dörren (vilken = 'in' | 'ut') sitta i kolumn c? → 'ok', 'utanfor', 'upptaget' (något står där eller den andra
// dörren) eller 'vag' (kunderna når inte allt)
export function kanStallaDorr(vilken, c) {
  const R = ytaRekt(), nu = dorrar();
  if (c < R.c0 || c > R.c1) return 'utanfor';
  if (c === (vilken === 'in' ? nu.ut : nu.in)) return 'upptaget';
  const d = { ...nu, [vilken]: c };
  return medDorrar(d, () => { const k = karta(); return ruta(k, c, R.r1) !== FRI ? 'upptaget' : allaNas(k, lay()) ? 'ok' : 'vag'; });
}
export function flyttaDorr(vilken, c) { const b = B(); b.dorrar = { ...dorrar(), [vilken]: c }; layAndrad(); }
export const lagerRuta = () => { const R = ytaRekt(); return { c: R.c1, r: R.r0 }; };
export const iButiken = (c, r) => { const R = ytaRekt(); return c >= R.c0 && c <= R.c1 && r >= R.r0 && r <= R.r1; };
export const gar = (v) => v === GOLV || v === FRI || v === BANA;

// rutorna en sak tar: [{ c, r, bana }] (kassans vänstra kolumn är banan)
export function fot(id, c, r) {
  const s = SAKER[sakTyp(id)], ut = [];
  for (let dy = 0; dy < s.h; dy++) for (let dx = 0; dx < s.w; dx++) ut.push({ c: c + dx, r: r + dy, bana: sakTyp(id) === 'kassa' && dx === 0 });
  return ut;
}
// rutorna där kunderna plockar (raden under hyllan) och där de betalar (nedersta rutan i banan)
export const framRutor = (id, c, r) => (SAKER[sakTyp(id)].fram ? Array.from({ length: SAKER[sakTyp(id)].w }, (_, i) => ({ c: c + i, r: r + 1 })) : []);
export const betalRuta = (c, r) => ({ c, r: r + 1 });

// kartan över butiken; utan = en sak som inte räknas (den som flyttas), med = { id, c, r } som räknas med (förhandsvisningen)
export function karta(utan = null, med = null) {
  const k = new Uint8Array(N), R = ytaRekt();
  for (let r = R.r0; r <= R.r1; r++) for (let c = R.c0; c <= R.c1; c++) k[idx(c, r)] = GOLV;
  const d = dorrRuta(), u = utRuta(), l = lagerRuta();
  k[idx(d.c, d.r)] = FRI; k[idx(u.c, u.r)] = FRI; k[idx(l.c, l.r)] = FRI;
  const lista = lay().filter((s) => s.id !== utan && s.id !== med?.id);
  if (med) lista.push(med);
  for (const s of lista) for (const f of fot(s.id, s.c, s.r)) if (f.c >= 0 && f.c < MAX_K && f.r >= 0 && f.r < MAX_R && k[idx(f.c, f.r)]) k[idx(f.c, f.r)] = f.bana ? BANA : UPPTAGEN;
  return k;
}
export const ruta = (k, c, r) => (c < 0 || c >= MAX_K || r < 0 || r >= MAX_R ? UTE : k[idx(c, r)]);
// alla rutor som går att nå från dörren
export function nabara(k) {
  const sett = new Uint8Array(N), d = dorrRuta(), ko = [[d.c, d.r]];
  sett[idx(d.c, d.r)] = 1;
  while (ko.length) {
    const [c, r] = ko.shift();
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (!gar(ruta(k, nc, nr)) || sett[idx(nc, nr)]) continue;
      sett[idx(nc, nr)] = 1; ko.push([nc, nr]);
    }
  }
  return sett;
}
// når kunderna allt som de behöver nå med den här kartan?
function allaNas(k, lista) {
  const n = nabara(k), ok = (p) => p.c >= 0 && p.c < MAX_K && p.r >= 0 && p.r < MAX_R && gar(ruta(k, p.c, p.r)) && n[idx(p.c, p.r)];
  if (!ok(lagerRuta()) || !ok(utRuta())) return false;
  for (const s of lista) {
    const fr = framRutor(s.id, s.c, s.r);
    if (fr.length && !fr.some(ok)) return false;
    if (sakTyp(s.id) === 'kassa' && !ok(betalRuta(s.c, s.r))) return false;
  }
  return true;
}
// får saken stå där? → 'ok', 'utanfor' (utanför butiken), 'upptaget' (något står där, dörren eller lagret) eller 'vag'
// (den skulle stänga vägen till något)
export function kanStalla(id, c, r) {
  const k = karta(id);
  for (const f of fot(id, c, r)) {
    if (!iButiken(f.c, f.r)) return 'utanfor';
    if (ruta(k, f.c, f.r) !== GOLV) return 'upptaget';
  }
  const med = { id, c, r }, k2 = karta(id, med), lista = lay().filter((s) => s.id !== id).concat([med]);
  return allaNas(k2, lista) ? 'ok' : 'vag';
}
// r2-u4: kundernas vägar om saken stod på (c, r): från dörren till lagerdörren, varje hyllas framsida och varje kassas
// bana. → { vag: [{ c, r }] (rutorna kunderna går på, utan dubbletter), stangd: [{ c, r }] (det som inte går att nå) }
let vagMinne = { nyckel: '', ut: null };
export function vagarFor(id, c, r) {
  // 22 dec: en dörr som flyttas prövas med dörrarna ändrade i stället för som en sak på golvet
  if (sakTyp(id) === 'dorr') { const v = sakArg(id); return medDorrar({ ...dorrar(), [v]: c }, () => vagarFor0(null, 0, 0, `dorr:${v}:${c}`)); }
  return vagarFor0(id, c, r, `${id}:${c}:${r}`);
}
function vagarFor0(id, c, r, nyckel0) {
  const nyckel = `${nyckel0}:${ytaRekt().k}:${JSON.stringify(dorrar())}:${JSON.stringify(lay())}`;
  if (vagMinne.nyckel === nyckel) return vagMinne.ut;
  const med = id ? { id, c, r } : null, k = karta(id, med), lista = lay().filter((s) => s.id !== id).concat(med ? [med] : []);
  const d = dorrRuta(), start = idx(d.c, d.r), fran = new Int16Array(N).fill(-1), ko = [start];
  fran[start] = start;
  while (ko.length) {
    const i = ko.shift(), ic = i % MAX_K, ir = Math.floor(i / MAX_K);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = ic + dc, nr = ir + dr;
      if (!gar(ruta(k, nc, nr)) || fran[idx(nc, nr)] >= 0) continue;
      fran[idx(nc, nr)] = i; ko.push(idx(nc, nr));
    }
  }
  const nas = (p) => p.c >= 0 && p.c < MAX_K && p.r >= 0 && p.r < MAX_R && fran[idx(p.c, p.r)] >= 0;
  const mal = [[lagerRuta()], [utRuta()]];
  for (const s of lista) {
    const fr = framRutor(s.id, s.c, s.r);
    if (fr.length) mal.push(fr);
    if (sakTyp(s.id) === 'kassa') mal.push([betalRuta(s.c, s.r)]);
  }
  const vag = new Set(), stangd = [];
  for (const m of mal) {
    const p = m.find(nas);
    if (!p) { stangd.push(m[0]); continue; }
    for (let i = idx(p.c, p.r); i !== start; i = fran[i]) vag.add(i);
    vag.add(start);
  }
  const ut = { vag: [...vag].map((i) => ({ c: i % MAX_K, r: Math.floor(i / MAX_K) })), stangd };
  vagMinne = { nyckel, ut };
  return ut;
}
// första lediga platsen för en sak (hyllorna helst på varannan rad uppifrån, kassorna längst ner närmast utgången,
// som guiden säger, så att kunderna går förbi kassorna på väg ut)
export function hittaPlats(id) {
  const R = ytaRekt(), s = SAKER[sakTyp(id)], kassa = sakTyp(id) === 'kassa';
  const rader = [], kol = [];
  for (let r = R.r0; r <= R.r1 - s.h + 1; r++) rader.push(r);
  for (let c = R.c0; c <= R.c1 - s.w + 1; c++) kol.push(c);
  if (kassa) { rader.reverse(); const u = dd().ut; kol.sort((a, b) => Math.abs(a + 0.5 - u) - Math.abs(b + 0.5 - u) || b - a); }
  else rader.sort((a, b) => ((a - R.r0) % 2) - ((b - R.r0) % 2) || a - b);
  for (const r of rader) for (const c of kol) if (kanStalla(id, c, r) === 'ok') return { c, r };
  return null;
}

// ---------- vägarna ----------
// kortaste vägen från ruta a till ruta b på gångbara rutor (a och b räknas alltid som gångbara) → [{ c, r }] utan a
let minne = { ver: '', k: null };
export function gangKarta() {
  const v = `${layVer}:${ytaRekt().k}:${dd().in}:${dd().ut}`;
  if (minne.ver !== v) minne = { ver: v, k: karta() };
  return minne.k;
}
export function vagRutor(a, b) {
  const k = gangKarta(), start = idx(a.c, a.r), mal = idx(b.c, b.r);
  if (start === mal) return [];
  const fran = new Int16Array(N).fill(-1), ko = [start];
  fran[start] = start;
  while (ko.length) {
    const i = ko.shift();
    if (i === mal) break;
    const c = i % MAX_K, r = Math.floor(i / MAX_K);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nc >= MAX_K || nr < 0 || nr >= MAX_R) continue;
      const j = idx(nc, nr);
      if (fran[j] >= 0 || (j !== mal && !gar(k[j]))) continue;
      fran[j] = i; ko.push(j);
    }
  }
  if (fran[mal] < 0) return null;
  const ut = [];
  for (let i = mal; i !== start; i = fran[i]) ut.push({ c: i % MAX_K, r: Math.floor(i / MAX_K) });
  return ut.reverse();
}

// ---------- gamla sparfiler: butiken ställs upp automatiskt ----------
// Storleken blir den minsta där allt får plats, och minst den som motsvarar det utseende spelaren redan har sett
// (steg 1 → storlek 1, steg 2 → 2, steg 3 → 4). Kassorna ställs längst ner närmast dörren, avdelningarna i ordning på
// varannan rad uppifrån, sedan korgstationen och ståndet. Det som inte får plats hamnar i förrådet.
export function stallUppGammal(b, i) {
  if (Array.isArray(b.lay)) return false;
  const n = AVD_ORDNING.filter((d) => b.avd[d]).length + (b.bygge ? 1 : 0);
  const minsta = b.steg == null ? 0 : [0, 1, 2, 4][b.steg] || 0;
  b.station = true;                                       // de gamla butikerna hade alltid korgar
  const ids = [];
  for (let k = 0; k < Math.min(b.kassor || 1, KASSOR.length); k++) ids.push('kassa:' + k);
  for (const d of AVD_ORDNING) if (b.avd[d] || b.bygge?.avd === d) ids.push('avd:' + d);
  ids.push('station');
  if (b.avd.brod) ids.push('stand');
  return { ids, minsta: Math.max(minsta, n > 8 ? 3 : n > 5 ? 2 : n > 3 ? 1 : 0), i };
}
// körs med butiken vald (B() = b): prövar storlek för storlek tills allt står ute
export function ordnaGammal(plan, extra = []) {
  const b = B(), ids = plan.ids.concat(extra.filter((x) => !plan.ids.includes(x)));
  for (let y = plan.minsta; y <= 4; y++) {
    b.yta = y; b.lay = [];
    let ok = true;
    for (const id of ids) { const p = hittaPlats(id); if (p) b.lay.push({ id, c: p.c, r: p.r }); else { ok = false; break; } }
    if (ok) return true;
  }
  // allt fick inte plats ens i den största butiken: det som står ute får stå, resten ligger i förrådet
  b.yta = 4; b.lay = [];
  for (const id of ids) { const p = hittaPlats(id); if (p) b.lay.push({ id, c: p.c, r: p.r }); }
  return false;
}
// ---------- r2-s4: «Ordna åt mig» och tre sparade upplägg ----------
// Ordningen: kassorna först (närmast dörren), avdelningarna i spelets ordning med grannparen intill varandra, sist
// korgstationen, ståndet och inredningen. hittaPlats ger varannan rad uppifrån, så två i rad hamnar bredvid varandra.
const RESTEN = { station: 0, stand: 1, dekor: 2 };
function ordningFor(ids) {
  const avd = AVD_ORDNING.filter((d) => ids.includes('avd:' + d)), ut = [];
  for (const d of avd) {
    if (ut.includes('avd:' + d)) continue;
    ut.push('avd:' + d);
    const g = GRANNAR.find((x) => x.a === d || x.b === d), o = g && (g.a === d ? g.b : g.a);
    if (o && avd.includes(o) && !ut.includes('avd:' + o)) ut.push('avd:' + o);
  }
  const kassor = ids.filter((i) => sakTyp(i) === 'kassa').sort();
  const resten = ids.filter((i) => sakTyp(i) !== 'kassa' && sakTyp(i) !== 'avd').sort((a, b) => (RESTEN[sakTyp(a)] ?? 9) - (RESTEN[sakTyp(b)] ?? 9));
  return kassor.concat(ut, resten);
}
// avdelningarna med en ruta emellan (så att lapparna inte krockar; grannar räknas ändå), annars första lediga plats
function snyggPlats(id) {
  if (sakTyp(id) === 'avd') {
    const R = ytaRekt(), s = SAKER.avd, rader = [];
    for (let r = R.r0; r <= R.r1 - s.h + 1; r++) rader.push(r);
    rader.sort((a, b) => ((a - R.r0) % 2) - ((b - R.r0) % 2) || a - b);
    for (const r of rader) for (let c = R.c0; c <= R.c1 - s.w + 1; c += s.w + 1) if (kanStalla(id, c, r) === 'ok') return { c, r };
  }
  return hittaPlats(id);
}
// ställer ut allt som står i butiken i ordning → det gamla upplägget (för Ångra), eller null om allt inte fick plats
// ställer ut ids i ordning på tom butik med platsvalet f → true om allt fick plats
function stallAlla(ids, f) {
  const b = B(); b.lay = [];
  for (const id of ids) { const p = f(id); if (!p) return false; b.lay.push({ id, c: p.c, r: p.r }); }
  return true;
}
// först med en ruta mellan hyllorna, sedan tätt, sist med kassorna efter hyllorna; går inget står butiken kvar
function stallUppBast(ids) {
  const o = ordningFor(ids), kassorSist = o.filter((i) => sakTyp(i) !== 'kassa').concat(o.filter((i) => sakTyp(i) === 'kassa'));
  return stallAlla(o, snyggPlats) || stallAlla(o, hittaPlats) || stallAlla(kassorSist, hittaPlats);
}
export function ordnaAt() {
  const b = B(), fore = lay().map((s) => ({ ...s }));
  if (!stallUppBast(fore.map((s) => s.id))) { b.lay = fore; return null; }
  layAndrad();
  return fore;
}
export function tillbaka(fore) { B().lay = fore.map((s) => ({ ...s })); layAndrad(); }
export const upplagg = () => { const b = B(); if (!Array.isArray(b.upplagg)) b.upplagg = [null, null, null]; return b.upplagg; };
export function sparaUpplagg(i) { upplagg()[i] = { lay: lay().map((s) => ({ ...s })), n: lay().length }; spara(true); }
// ställer upp ett sparat upplägg. Bara det som står i butiken nu flyttas; det som inte får stå där det stod (butiken
// har vuxit, något nytt står i vägen) och det som är nytt sedan dess ställs ut på första lediga plats. → true/false
export function anvandUpplagg(i) {
  const u = upplagg()[i]; if (!u) return false;
  const b = B(), fore = lay().map((s) => ({ ...s })), nu = new Set(fore.map((s) => s.id)), rest = [];
  b.lay = [];
  for (const s of u.lay) {
    if (!nu.has(s.id)) continue;
    if (kanStalla(s.id, s.c, s.r) === 'ok') b.lay.push({ id: s.id, c: s.c, r: s.r }); else rest.push(s.id);
  }
  for (const s of fore) if (!b.lay.some((x) => x.id === s.id) && !rest.includes(s.id)) rest.push(s.id);
  for (const id of ordningFor(rest)) {
    const p = snyggPlats(id);
    if (!p) { b.lay = fore; return false; }
    b.lay.push({ id, c: p.c, r: p.r });
  }
  layAndrad();
  return true;
}
export { agerSak, staller };
