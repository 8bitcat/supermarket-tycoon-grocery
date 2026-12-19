// Supermarket Tycoon – guiden första gången (grundregel 1c: spelaren gör, guiden väntar på det riktiga trycket).
// Skärmen tonas ner utom det som ska tryckas på, en hand pekar och en lapp ur kassarullen säger vad man gör.
// «Hoppa över» finns alltid, och guiden kan startas igen från menyn.
import { F, Y, c, fyll, rita, genom, skriv, bredden, textblock, radbryt, tangent, nyaYtorMed, endast, yta } from './yta.js';
import { T } from './oversatt.js';
import { S, spara } from './spar.js';
import { karta } from './ritverk.js';

// varje steg: mål = tryckytans id (prefix), text, och vad som för guiden vidare (händelse) eller «Nästa»
const STEG = [
  // vanta = texten medan steget väntar på något i butiken (kunden går till kassan); guiden syns direkt från start
  { id: 'kassa', mal: 'kassa_0', text: ['A customer is waiting at the till! Tap the till to scan her shopping.', 'En kund väntar i kassan! Tryck på kassan för att scanna varorna.'], vidare: 'betalt',
    vanta: ['Your first customer is on the way to the till!', 'Din första kund är på väg till kassan!'] },
  { id: 'hylla', mal: 'hylla_frukt', text: ['The fruit shelf is almost empty. Tap it to refill it from the stockroom.', 'Frukthyllan är nästan tom. Tryck på den för att fylla på från lagret.'], vidare: 'fyllt' },
  { id: 'bygg', mal: 'nav_bygg', text: ['Bertil wants fresh bread. Tap Build.', 'Bertil vill ha nybakat bröd. Tryck på Bygg.'], vidare: 'ruta_bygg' },
  { id: 'brod', mal: 'bygg_brod', text: ['Build the bakery. More departments bring more customers.', 'Bygg bageriet. Fler avdelningar ger fler kunder.'], vidare: 'byggt' },
  { id: 'mal', mal: 'nav_mal', text: ['The regulars give you jobs every day. Tap Goals.', 'Stamkunderna ger dig uppdrag varje dag. Tryck på Mål.'], vidare: 'ruta_mal' },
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
export function hoppaOver() { S.guide = -1; spara(true); H.st8?.('guide_hoppad'); H.hoppad?.(); }

const HAND = ['...ff.....', '...fFf....', '...fFf....', '...fFfff..', '.fffFfFfff', 'fFfFFFFFFf', 'fFFFFFFFFf', '.fFFFFFFf.', '..fFFFFf..', '...ffff...'];
export function ritaGuide(t) {
  if (!guideAktiv()) return;
  const s = STEG[S.guide - 1];
  if (H.redo && !H.redo(s.id)) return;
  const mal = nyaYtorMed(s.mal).at(-1);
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
  if (!vantar) genom(0.55, () => {
    if (!m) { fyll(0, 0, Y.b, Y.h, '#140c0a'); return; }
    fyll(0, 0, Y.b, m.y, '#140c0a'); fyll(0, m.y + m.h, Y.b, Y.h - m.y - m.h, '#140c0a');
    fyll(0, m.y, m.x, m.h, '#140c0a'); fyll(m.x + m.w, m.y, Y.b - m.x - m.w, m.h, '#140c0a');
  });
  if (m) {
    const p = Math.floor(t * 4) % 2 ? F.gul : F.blek;
    fyll(m.x - 1, m.y - 1, m.w + 2, 1, p); fyll(m.x - 1, m.y + m.h, m.w + 2, 1, p); fyll(m.x - 1, m.y, 1, m.h, p); fyll(m.x + m.w, m.y, 1, m.h, p);
    const hy = Math.round(Math.abs(Math.sin(t * 5)) * 4), hand = karta('hand', HAND);
    if (!vantar) rita(hand, m.x + Math.round(m.w / 2) - 4, m.y + m.h - 4 + hy);
  }
  // lappen med texten ovanför eller under målet, och «Hoppa över» direkt under lappen (inte uppe på gem och menyn)
  const w = Math.min(Y.b - 16, 200), rader = radbryt(T(vantar ? s.vanta : s.text), w - 30), h = rader.length * 10 + 10, blockH = h + 4 + HOPPA_H;
  let ly = m ? (m.y > Y.h / 2 ? m.y - blockH - 12 : m.y + m.h + 18) : Y.h / 2 - blockH / 2;
  ly = Math.max(Y.ovan + 26, Math.min(Y.h - Y.nedan - blockH - 6, ly));
  const lx = Math.round((Y.b - w) / 2);
  fyll(lx + 2, ly + 2, w, h, 'rgba(20,10,8,0.5)'); fyll(lx, ly, w, h, F.blek);
  for (let i = 0; i < w; i += 4) { fyll(lx + i, ly - 1, 2, 1, F.blek); fyll(lx + i + 2, ly + h, 2, 1, F.blek); }
  skriv(`${S.guide}/${STEG.length}`, lx + w - 6, ly + 3, { hoger: true, f: F.text2 });
  rader.forEach((r, i) => skriv(r, lx + 6, ly + 4 + i * 10, { f: F.text }));
  // bara målet går att trycka på, och «Hoppa över»
  const lista = mal && !vantar ? [mal] : [];
  endast(lista, null);
  const hs = T(['Skip', 'Hoppa över']), hw = Math.max(62, bredden(hs) + 16);
  tangent('guide_hoppa', lx + w - hw, ly + h + 4, hw, HOPPA_H, hs, () => hoppaOver(), { farg: 'gradde' });
}
const HOPPA_H = 20;
