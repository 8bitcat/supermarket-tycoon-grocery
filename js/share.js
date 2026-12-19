// Bjud in en kompis: texten med min kod och appens riktiga App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './oversatt.js';
import { APP_STORE_ID, NAMN } from './config.js';

export async function bjudIn(kod) {
  const text = T(['Come and run a corner shop next to mine in Supermarket Tycoon! My friend code is {0}. Who serves the most customers this week?', 'Kom och driv en hörnbutik bredvid min i Supermarket Tycoon! Min kompiskod är {0}. Vem tar emot flest kunder den här veckan?'], kod);
  try { return (await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: NAMN })) !== 'avbruten'; } catch { return false; }
}
