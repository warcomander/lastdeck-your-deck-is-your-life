// LASTDECK logic tests: depth numbers are real, deck-is-life burns
// and transfuses exactly as forecast, lanes clash as previewed, and a
// full run can be won and lost without softlock.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, '..', 'game', 'src');
const sandbox = { console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of [
  '72-designs-288-card-forms.js',
  '24-rivals-who-read-your-deck.js',
  '40-tables-60-charms-36-house-rules.js',
  'your-deck-is-your-life.js',
  'lanes-clash-and-rival-acts.js',
]) {
  vm.runInContext(readFileSync(join(srcDir, file), 'utf8'), sandbox, { filename: file });
}
const LD = sandbox.LD;

let failures = 0;
function check(label, ok) {
  console.log(ok ? 'PASS' : 'FAIL', label);
  if (!ok) failures++;
}

check('288 card forms', LD.ALL_FORMS.length === 288);
check('72 designs', LD.DESIGN_COUNT === 72);
check('24 rivals', LD.RIVALS.length === 24);
check('40 tables', LD.TABLES.length === 40);
check('60 charms', LD.CHARMS.length === 60);
check('36 house rules', LD.HOUSE_RULES.length === 36);
check('counter wheel ember>thorn', LD.counterBonus('ember', 'thorn') === 2);
check('counter wheel tide>ember', LD.counterBonus('tide', 'ember') === 2);
check('no counter thorn>ember', LD.counterBonus('thorn', 'ember') === 0);

const state = LD.newRun(42);
LD.startTable(state, 1);
check('duel starts table 1', state.screen === 'duel' && state.table === 1);
check('hand dealt, rival face-up 4', state.hand.length >= 5 && state.rivalHand.length === 4);
check('deck-life is the deck', state.deck.length === 30 - state.hand.length);

// Damage burns deck exactly (neutral house rule: no burn modifier).
state.houseRule = LD.HOUSE_RULES.find((r) => r.id === 'generous-house-1');
const before = state.deck.length;
const burned = LD.burnDeckForDamage(state, 5, 'test strike');
check('damage burns 5 deck cards', burned === 5 && state.deck.length === before - 5 && state.burnPile.length === 5);

// Transfuse shuffles blood back.
const healed = LD.transfuseHeal(state, 3, 'test transfuse');
check('transfuse shuffles 3 back', healed === 3 && state.deck.length === before - 2);

// Play / hold / transfuse a hand card.
state.energy = 9;
const handBefore = state.hand.length;
const play = LD.playCard(state, 0, 0);
check('play card into lane', play.ok && state.lanes[0] && state.hand.length === handBefore - 1);
const holdTarget = state.hand[0];
const atkBefore = holdTarget.atk;
check('hold ripens +1/+1', LD.holdCard(state, 0).ok && holdTarget.atk === atkBefore + 1);
const deckBeforeTransfuse = state.deck.length;
const tr = LD.transfuseCard(state, 0);
check('transfuse spends card, deck grows or pile empty', tr.ok && state.deck.length >= deckBeforeTransfuse);

// Forecast matches clash for an unblocked rival beast.
const s2 = LD.newRun(7);
LD.startTable(s2, 3);
s2.houseRule = LD.HOUSE_RULES.find((r) => r.id === 'generous-house-1');
s2.rival = LD.RIVALS[0]; // MABEL QUILL: TAX trait adds +1 to unblocked strikes
s2.rivalLanes[1] = LD.freshInstance('ember-nightjar-adult'); // atk 8
s2.lanes[1] = null;
const forecast = LD.forecastLane(s2, 1);
const deckBeforeClash = s2.deck.length;
LD.resolveClash(s2);
check('forecast burn equals clash burn (8 atk + 1 TAX)', forecast.deckBurns === 9 &&
  deckBeforeClash - s2.deck.length === 9);

// Intent is readable: NEXT/THEN from face-up hand.
const intent = LD.rivalIntent(s2);
check('rival intent declared', intent.length >= 1 && intent[0].card && intent[0].lane >= 0);

// Full simulated run: greedy bot must reach draft/victory/defeat, no softlock.
const sim = LD.newRun(20261219);
LD.startTable(sim, 1);
let guard = 0;
while (!['victory', 'defeat'].includes(sim.screen) && guard < 4000) {
  guard++;
  if (sim.screen === 'draft') { LD.takeDraft(sim, guard % 3); continue; }
  if (sim.screen !== 'duel') break;
  // Play everything affordable into empty lanes, transfuse when low.
  let acted = true;
  while (acted && sim.screen === 'duel') {
    acted = false;
    const idx = sim.hand.findIndex((c) => c.form.cost <= sim.energy);
    const lane = [0, 1, 2].find((i) => !sim.lanes[i]);
    if (sim.deck.length <= 8 && sim.hand.length > 2) {
      LD.transfuseCard(sim, sim.hand.length - 1);
      acted = true;
    } else if (idx >= 0 && lane !== undefined) {
      acted = LD.playCard(sim, idx, lane).ok;
    }
  }
  if (sim.screen === 'duel') LD.endTurn(sim);
}
check(`simulated run terminates (${sim.screen}, table ${sim.table}, ${guard} steps)`,
  ['victory', 'defeat'].includes(sim.screen));

// Empty deck + empty hand is defeat.
const s3 = LD.newRun(9);
LD.startTable(s3, 5);
s3.deck = [];
s3.hand = [];
LD.checkEnd(s3);
check('empty deck is death', s3.screen === 'defeat');

// Rival life zero opens draft, table 40 wins.
const s4 = LD.newRun(11);
LD.startTable(s4, 2);
s4.rivalLife = 0;
LD.checkEnd(s4);
check('clearing a table opens draft', s4.screen === 'draft' && s4.draft.options.length === 3);
const s5 = LD.newRun(13);
LD.startTable(s5, 40);
check('table 40 seats THE HOUSE', s5.rival.name === 'THE HOUSE');
s5.rivalLife = 0;
LD.checkEnd(s5);
check('beating THE HOUSE wins', s5.screen === 'victory');

console.log(failures === 0 ? 'ALL LOGIC TESTS PASS' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
