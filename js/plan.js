// Supermarket Tycoon – butikens planlösning. Räknar ut var väggen, hyllorna, gångarna, kassabanorna och dörrarna
// ligger för den skärm som finns. Kassorna står lodrätt längst ner till vänster med en bana bredvid varje disk:
// kön ringlar uppåt, kunden betalar vid kassaapparaten och går sedan ner och ut. Entrén ligger nere till höger.
import { AVD_ORDNING } from './data.js';
import { HYLLA_H } from './ritverk.js';

export const L = { klar: false };
export const VAGG_H = 30, DORR_H = 22, KASSA_LW = 16, KASSA_LH = 34, BANA = 12, STAND_W = 28;
export function planera(top, w, h) {
  const m = 9, g = 12, sw = Math.floor((w - 2 * m - 2 * g) / 3);
  Object.assign(L, { klar: true, top, w, h, bot: top + h, m, g, sw });
  L.radY0 = top + VAGG_H + 6;
  // raderna sprids ut över höjden som finns ovanför kön (en hög telefon får bredare gångar, inte ett tomt golv)
  const kassaY = top + h - DORR_H - KASSA_LH - 4;
  L.rad = Math.max(HYLLA_H + 14, Math.min(HYLLA_H + 34, Math.floor((kassaY - 48 - HYLLA_H - L.radY0) / 3)));
  // tio platser för avdelningarna: tre per rad, den tionde mitt på fjärde raden
  L.plats = {};
  AVD_ORDNING.forEach((d, i) => {
    const r = Math.floor(i / 3), k = i === 9 ? 1 : i % 3;
    const x = m + k * (sw + g), y = L.radY0 + r * L.rad;
    L.plats[d] = { x, y, w: sw, h: HYLLA_H, gangY: y + HYLLA_H + 8 };
  });
  // korridorerna man går upp och ner i; de yttersta ligger så långt in att hela figuren (16 bred) syns på skärmen (a3)
  L.korr = [KANT + 2, m + sw + g / 2, m + 2 * sw + 1.5 * g, w - KANT - 3];
  // s1: veckans stånd står på fjärde raden till höger (platsen bredvid delikatessen är alltid tom), mitt emellan de två
  // högra korridorerna, så att ingen som går upp eller ner går genom vagnen. Kön och kassorna ligger till vänster om
  // x = 128 på alla skärmar, så ståndet krockar aldrig med dem. Kunderna ställer sig framför vagnen (lappX = högerkanten).
  const sx = Math.round((L.korr[2] + L.korr[3]) / 2 - STAND_W / 2), sy = L.radY0 + 3 * L.rad;
  L.plats.stand = { x: sx, y: sy, w: STAND_W, h: HYLLA_H, gangY: sy + HYLLA_H + 8, lappX: sx + STAND_W + 4 };
  // kassorna: disk + bana, från vänster
  L.dorrY = L.bot - DORR_H;
  L.kassaY = L.dorrY - KASSA_LH - 4;
  L.kassor = [0, 1, 2, 3].map((i) => {
    const x = m + i * (KASSA_LW + BANA + 4) + BANA;
    return { x, y: L.kassaY, w: KASSA_LW, h: KASSA_LH, banaX: x - BANA / 2, betalY: L.kassaY + KASSA_LH - 4, koY: L.kassaY - 3 };
  });
  L.utY = L.dorrY + 12;
  L.in = { x: w - 18, y: L.dorrY + 14 };
  L.ut = { x: L.kassor[0].banaX, y: L.bot + 6 };
  L.lagerDorr = { x: w - m - 26, y: top + 2, w: 24, h: 28, fot: { x: w - m - 14, y: top + VAGG_H + 4 } };
  L.anslag = { x: m + 2, y: top + 6, w: 24, h: 16 };
  L.klocka = { x: Math.round(w / 2) - 7, y: top + 3, w: 15, h: 15 };
  L.fonster = { x: m + 34, y: top + 3 };
  L.gava = { x: w - 30, y: L.dorrY - 18, w: 14, h: 13 };
}
// en väg mellan två punkter: genom den korridor som ligger närmast mitten om man byter rad
export function vagMellan(a, b) {
  if (Math.abs(a.y - b.y) < 3) return [{ x: b.x, y: b.y }];
  const mitt = (a.x + b.x) / 2;
  let k = L.korr[0];
  for (const x of L.korr) if (Math.abs(x - mitt) < Math.abs(k - mitt)) k = x;
  // var och en går i sin egen fil, så att kunderna inte staplas på varandra, men filen trycker aldrig ut någon utanför kanten
  k = Math.max(KANT, Math.min(L.w - KANT, k + (a.fil || 0)));
  return [{ x: k, y: a.y }, { x: k, y: b.y }, { x: b.x, y: b.y }];
}
// figurerna är 16 bildpunkter breda och ritas från x − 8: närmare kanten än så går ingen
export const KANT = 9;
// var en kund (eller Olle) ställer sig vid hyllan: till vänster om prislappen, inte framför den (a3). Prislappens
// vänsterkant (lappX) skrivs av scen.js när hyllan ritas; figurens huvud och kropp är 8–10 bildpunkter breda.
export function vidHyllan(p, r = Math.random()) {
  const lappX = p.lappX ?? p.x + p.w - 40, x0 = Math.max(KANT, p.x + 3), x1 = Math.max(x0, lappX - 6);
  return { x: Math.round(x0 + r * (x1 - x0)), y: p.gangY };
}
