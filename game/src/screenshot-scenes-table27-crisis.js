// Screenshot scenes (?shot=cover|title|victory|defeat): real renders
// of the game's own code in named mid-run states. Cover is table 27:
// deck-life 11, rival life 9, her NEXT beast burns 7 unblocked, your
// MYTHIC ace costs 4 and you hold 3 — transfuse it back to life, play
// cheap, or hold and ripen while the deck burns.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  function inst(formId, bonusAtk, bonusHp) {
    const card = LD.freshInstance(formId);
    card.bonusAtk = bonusAtk || 0;
    card.bonusHp = bonusHp || 0;
    return card;
  }

  function coverScene(state) {
    state.table = 27;
    state.turn = 6;
    state.rival = LD.RIVALS[21]; // THE FINAL AUDITOR
    state.rivalLife = 9;
    state.houseRule = LD.HOUSE_RULES.find((r) => r.id === 'sharp-edges-2');
    state.charms = ['brass-heart-ii', 'blood-ledger-i', 'counterweight-ii',
      'paper-aegis-i', 'greenhouse-key-i']
      .map((id) => LD.CHARMS.find((c) => c.id === id));
    state.deck = Array.from({ length: 11 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 37) % LD.ALL_FORMS.length].id));
    state.burnPile = Array.from({ length: 14 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 53 + 9) % LD.ALL_FORMS.length].id));
    state.discard = Array.from({ length: 6 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 71 + 3) % LD.ALL_FORMS.length].id));
    state.hand = [
      inst('ember-the-last-dragon-mythic'),          // cost 8 ace you cannot afford... see below
      inst('tide-comet-koi-elder'),
      inst('thorn-ironwood-bear-adult'),
      inst('gale-kite-heron-elder', 2, 2),
      inst('ember-candle-moth-adult'),
    ];
    // Make the ace a MYTHIC that costs 4: swap in a cheaper mythic.
    state.hand[0] = inst('gale-mirror-lynx-mythic'); // cost 5, still above 3 energy
    state.rivalHand = [
      inst('thorn-copper-stag-elder'),
      inst('tide-glass-turtle-elder'),
      inst('ember-button-crab-mythic'),
      inst('tide-ink-otter-elder'),
    ];
    state.lanes = [inst('tide-harbour-seal-elder'), null, inst('thorn-button-crab-mythic')];
    state.rivalLanes = [inst('ember-thimble-boar-elder'), inst('ember-nightjar-mythic', 0, -3), null];
    state.energy = 3;
    state.maxEnergy = 5;
    state.selected = 0;
    state.stats = { tablesCleared: 26, cardsBurned: 41, transfusions: 7, holds: 5, plays: 38 };
    state.log = [
      'Table 27 of 40 — The Counting House. THE FINAL AUDITOR, with the red pen.',
      'NIGHTJAR strikes you: 6 cards burned off your deck (11 left).',
      'TRANSFUSE ELDER COMET KOI: 5 cards shuffled back. Deck-life 11.',
      'Lane-2 MYTHIC NIGHTJAR burns 11 unblocked: your whole deck. Ace costs 5, you hold 3.',
    ];
    state.screen = 'duel';
    return state;
  }

  function victoryScene(state) {
    state.table = 40;
    state.rival = LD.RIVALS[23];
    state.rivalLife = 0;
    state.deck = Array.from({ length: 19 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 41) % LD.ALL_FORMS.length].id));
    state.burnPile = Array.from({ length: 9 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 59 + 5) % LD.ALL_FORMS.length].id));
    state.charms = LD.CHARMS.slice(0, 11);
    state.stats = { tablesCleared: 40, cardsBurned: 87, transfusions: 19, holds: 14, plays: 132 };
    state.screen = 'victory';
    return state;
  }

  function defeatScene(state) {
    state.table = 31;
    state.rival = LD.RIVALS[17];
    state.rivalLife = 14;
    state.deck = [];
    state.hand = [];
    state.burnPile = Array.from({ length: 23 }, (_, i) =>
      inst(LD.ALL_FORMS[(i * 47 + 2) % LD.ALL_FORMS.length].id));
    state.charms = LD.CHARMS.slice(0, 7);
    state.stats = { tablesCleared: 30, cardsBurned: 96, transfusions: 15, holds: 9, plays: 104 };
    state.screen = 'defeat';
    return state;
  }

  function applyShotScene(state, shot) {
    if (shot === 'cover') return coverScene(state);
    if (shot === 'victory') return victoryScene(state);
    if (shot === 'defeat') return defeatScene(state);
    state.screen = 'title';
    state.table = 1;
    return state;
  }

  LD.applyShotScene = applyShotScene;
})(typeof window !== 'undefined' ? window : globalThis);
