// Supermarket Tycoon – guiden första gången (grundregel 1c: spelaren gör, guiden väntar på det riktiga trycket).
// Skärmen tonas ner utom det som ska tryckas på, en hand pekar och en lapp ur kassarullen säger vad man gör.
// «Hoppa över» finns alltid, och guiden kan startas igen från menyn.
import { F, Y, c, fyll, rita, genom, skriv, bredden, textblock, radbryt, tangent, nyaYtorMed, nyaYtor, endast, yta } from './yta.js';
import { T } from './oversatt.js';
import { S, spara } from './spar.js';
import { karta } from './ritverk.js';

// varje steg: mål = tryckytans id (prefix), text, och vad som för guiden vidare (händelse) eller «Nästa» (nasta).
// s9: spelaren bygger butiken själv: disken för frukt och grönt, kassan, påfyllningen och första kunden.
// ocksa = fler ytor som går att trycka på (golvet när något ställs ut), fri = ingen nedtoning, topp = lappen överst.
const STEG = [
  { id: 'start', nasta: true, text: ['Welcome to Hilda\'s old corner shop! It is empty: you build everything yourself. Let\'s start with fruit and veg.', 'Välkommen till Hildas gamla hörnbutik! Den är tom: du bygger upp allt själv. Vi börjar med frukt och grönt.'] },
  { id: 'bygg', mal: 'nav_bygg', text: ['Tap Build.', 'Tryck på Bygg.'], vidare: 'ruta_bygg' },
  { id: 'frukt', mal: 'stall_avd:frukt', text: ['Choose the fruit and veg counter.', 'Välj disken för frukt och grönt.'], vidare: 'stall_start_avd:frukt' },
  // golv = steget pekar först på golvet och väntar på ett tryck där (r2-m1), sedan på Ställ ut med text2
  { id: 'stallFrukt', mal: 'bygg_ok', ocksa: ['bygg_golv'], golv: true, fri: true, topp: true, text: ['Tap the floor where the counter should stand. Green means it fits. Then tap Place.', 'Tryck på golvet där disken ska stå. Grönt betyder att den får plats. Tryck sedan på Ställ ut.'], text2: ['Good spot! Now tap Place.', 'Bra plats! Tryck nu på Ställ ut.'], vidare: 'stallt_avd:frukt' },
  { id: 'bygg2', mal: 'nav_bygg', text: ['Customers need somewhere to pay. Tap Build again.', 'Kunderna måste kunna betala. Tryck på Bygg igen.'], vidare: 'ruta_bygg' },
  { id: 'kassa', mal: 'stall_kassa:0', text: ['Choose the till.', 'Välj kassan.'], vidare: 'stall_start_kassa:0' },
  { id: 'stallKassa', mal: 'bygg_ok', ocksa: ['bygg_golv'], golv: true, fri: true, topp: true, text: ['Put the till next to the exit (red). Customers queue in the lane on its left. Then tap Place.', 'Ställ kassan bredvid utgången (röd). Kunderna köar i banan till vänster om den. Tryck sedan på Ställ ut.'], text2: ['Good spot! Now tap Place.', 'Bra plats! Tryck nu på Ställ ut.'], vidare: 'stallt_kassa:0' },
  // 22 dec: ingången och utgången (Carl: «det måste finnas en utgång och ingång i affären»)
  { id: 'dorrar', mal: 'guide_dorrar', nasta: true, text: ['Customers come in through the green door and leave through the red one, past the till. You can move the doors and tills under Build.', 'Kunderna kommer in genom den gröna dörren och går ut genom den röda, förbi kassan. Dörrarna och kassorna flyttar du under Bygg.'] },
  { id: 'hylla', mal: 'hylla_frukt', text: ['The counter is almost empty. Tap it to fill it with fruit.', 'Disken är nästan tom. Tryck på den och fyll på med frukt.'], vidare: 'fyllt' },
  // vanta = texten medan steget väntar på att kunden går till kassan
  { id: 'kassaTryck', mal: 'kassa_0', text: ['A customer is waiting at the till! Tap the till to scan her shopping.', 'En kund väntar i kassan! Tryck på kassan för att scanna varorna.'], vidare: 'betalt',
    vanta: ['Your first customer is on the way!', 'Din första kund är på väg!'] },
  { id: 'klar', nasta: true, text: ['Well done! Under Build you place more shelves, baskets and tills. When the shop gets crowded, expand it.', 'Snyggt! Under Bygg ställer du ut fler hyllor, korgar och kassor. När det blir trångt bygger du ut butiken.'] },
];
let H = {};
export const guideHandelser = (h) => { H = h; };
export const guideAktiv = () => S.guide > 0 && S.guide <= STEG.length;
export const guideSteg = () => (guideAktiv() ? STEG[S.guide - 1].id : null);
export function guideStart(fran = 1) { S.guide = fran; spara(true); H.start?.(STEG[S.guide - 1].id); }
function vidare() {
  H.st8?.('guide_' + STEG[S.guide - 1].id);
  S.guide++;
  if (S.guide > STEG.length) { S.guide = -1; spara(true); H.klar?.(); return; }
  spara(true); H.start?.(STEG[S.guide - 1].id);
}
export function guideHandelse(namn) { if (guideAktiv() && STEG[S.guide - 1].vidare === namn) vidare(); }
// hoppa till ett steg (när det som steget ber om redan är gjort, t.ex. efter en omstart mitt i guiden)
export function guideHopp(id) { const i = STEG.findIndex((x) => x.id === id); if (i < 0 || !guideAktiv()) return; S.guide = i + 1; spara(true); H.start?.(id); }
export function hoppaOver() { S.guide = -1; spara(true); H.st8?.('guide_hoppad'); H.hoppad?.(); }

const HAND = ['...ff.....', '...fFf....', '...fFf....', '...fFfff..', '.fffFfFfff', 'fFfFFFFFFf', 'fFFFFFFFFf', '.fFFFFFFf.', '..fFFFFf..', '...ffff...'];
// r2-m2: efter guiden, första dagen: handen guppar vid det spelaren ska trycka på, utan nedtoning och lapp
export function ritaTipsHand(t, id) {
  const z = nyaYtorMed(id).at(-1); if (!z) return false;
  const hy = Math.round(Math.abs(Math.sin(t * 5)) * 4);
  rita(karta('hand', HAND), z.x + Math.round(z.w / 2) - 4, z.y + z.h - 4 + hy);
  return true;
}
export function ritaGuide(t) {
  if (!guideAktiv()) return;
  const s = STEG[S.guide - 1];
  if (H.redo && !H.redo(s.id)) return;
  // r2-m1: steget med golv pekar på golvet tills spelaren har tryckt där, och först sedan på Ställ ut
  const golvFas = !!(s.golv && !H.golvRord?.());
  const mal = golvFas ? nyaYtorMed('bygg_golv').at(-1) : s.mal ? nyaYtorMed(s.mal).at(-1) : null;
  // medan steget väntar: ingen nedtoning (spelaren ser kunden gå), bara en ram runt målet, lappen och «Hoppa över»
  const vantar = !!(s.vanta && H.vantar?.(s.id));
  // tona ner allt utom målet
  let m = null;
  if (mal) {
    // ytan och det som hör till den (t.ex. «Tryck!» ovanför kassan) lyses upp tillsammans
    let x0 = mal.x, y0 = mal.y, x1 = mal.x + mal.w, y1 = mal.y + mal.h;
    if (mal.lys) { x0 = Math.min(x0, mal.lys.x); y0 = Math.min(y0, mal.lys.y); x1 = Math.max(x1, mal.lys.x + mal.lys.w); y1 = Math.max(y1, mal.lys.y + mal.lys.h); }
    m = { x: Math.round(x0) - 2, y: Math.round(y0) - 2, w: Math.round(x1 - x0) + 4, h: Math.round(y1 - y0) + 4 };
  }
  if (!vantar && !s.fri) genom(0.55, () => {
    if (!m) { fyll(0, 0, Y.b, Y.h, '#140c0a'); return; }
    fyll(0, 0, Y.b, m.y, '#140c0a'); fyll(0, m.y + m.h, Y.b, Y.h - m.y - m.h, '#140c0a');
    fyll(0, m.y, m.x, m.h, '#140c0a'); fyll(m.x + m.w, m.y, Y.b - m.x - m.w, m.h, '#140c0a');
  });
  if (m) {
    const p = Math.floor(t * 4) % 2 ? F.gul : F.blek;
    fyll(m.x - 1, m.y - 1, m.w + 2, 1, p); fyll(m.x - 1, m.y + m.h, m.w + 2, 1, p); fyll(m.x - 1, m.y, 1, m.h, p); fyll(m.x + m.w, m.y, 1, m.h, p);
    const hy = Math.round(Math.abs(Math.sin(t * 5)) * 4), hand = karta('hand', HAND);
    if (!vantar) rita(hand, m.x + Math.round(m.w / 2) - 4, (golvFas ? m.y + Math.round(m.h / 2) : m.y + m.h - 4) + hy);
  }
  // lappen med texten ovanför eller under målet, och «Hoppa över» direkt under lappen (inte uppe på gem och menyn)
  // r2-u3: texten får hela bredden (räknaren sitter i en egen lapp på kanten), och lappen läggs där den täcker minst av
  // det som går att trycka på (aldrig målet): ovanför eller under målet, högst upp under siffrorna eller längst ner
  const w = Math.min(Y.b - 16, 200), rader = radbryt(T(vantar ? s.vanta : s.text2 && !golvFas ? s.text2 : s.text), w - 12), h = rader.length * 10 + 10, nastaH = s.nasta ? 24 : 0, blockH = h + 4 + HOPPA_H + nastaH;
  const lx = Math.round((Y.b - w) / 2), ovanst = Y.ovan + 34, nederst = Y.h - Y.nedan - blockH - 6;
  const forslag = [];
  if (s.topp) forslag.push(ovanst);
  if (m) { const ovanfor = m.y - blockH - 12, under = m.y + m.h + 18; forslag.push(...(m.y > Y.h / 2 ? [ovanfor, under] : [under, ovanfor])); }
  forslag.push(ovanst, nederst, Y.h / 2 - blockH / 2, Y.ovan + 12);
  // siffrorna överst och flikarna nertill går inte att trycka på under guiden (bara målet), så lappen får täcka dem
  const hinder = nyaYtor().filter((z) => z.gor && (z === mal || !/^(guide_|_spärr|hud_|nav_|mynt|gem|meny)/.test(z.id)) && z.w * z.h < Y.b * Y.h * 0.3);
  const tacker = (y) => {
    let p = 0;
    for (const z of hinder) {
      const ox = Math.max(0, Math.min(lx + w, z.x + z.w) - Math.max(lx, z.x)), oy = Math.max(0, Math.min(y + blockH, z.y + z.h) - Math.max(y - 10, z.y));
      p += ox * oy * (mal && z === mal ? 1000 : 1);
    }
    return p;
  };
  let ly = null, bast = Infinity;
  for (const f of forslag) { const y = Math.round(Math.max(Y.ovan + 12, Math.min(nederst, f))), p = tacker(y); if (p < bast) { bast = p; ly = y; } }
  fyll(lx + 2, ly + 2, w, h, 'rgba(20,10,8,0.5)'); fyll(lx, ly, w, h, F.blek);
  for (let i = 0; i < w; i += 4) { fyll(lx + i, ly - 1, 2, 1, F.blek); fyll(lx + i + 2, ly + h, 2, 1, F.blek); }
  // räknaren i en egen liten lapp som sticker upp över lappens högra hörn
  const rs = `${S.guide}/${STEG.length}`, rw = bredden(rs) + 8, rx0 = lx + w - rw - 4;
  fyll(rx0 + 1, ly - 9, rw, 9, 'rgba(20,10,8,0.5)'); fyll(rx0, ly - 10, rw, 10, F.kant); fyll(rx0 + 1, ly - 9, rw - 2, 9, F.gul0);
  skriv(rs, rx0 + rw / 2, ly - 8, { mitt: true, f: F.text2 });
  rader.forEach((r, i) => skriv(r, lx + 6, ly + 4 + i * 10, { f: F.text }));
  // bara målet går att trycka på, och «Hoppa över»
  const lista = mal && !vantar ? [mal] : [];
  if (!golvFas) for (const o of s.ocksa || []) lista.unshift(...nyaYtorMed(o));
  endast(lista, null);
  // förklarande steg: «Nästa» under lappen
  if (s.nasta) { const ns = T(['Next', 'Nästa']), nw = Math.max(70, bredden(ns) + 20); tangent('guide_nasta', Math.round((Y.b - nw) / 2), ly + h + 6 + HOPPA_H + 4, nw, 20, ns, () => vidare(), { farg: 'gul' }); }
  const hs = T(['Skip', 'Hoppa över']), hw = Math.max(62, bredden(hs) + 16);
  tangent('guide_hoppa', lx + w - hw, ly + h + 4, hw, HOPPA_H, hs, () => hoppaOver(), { farg: 'gradde' });
}
const HOPPA_H = 20;
