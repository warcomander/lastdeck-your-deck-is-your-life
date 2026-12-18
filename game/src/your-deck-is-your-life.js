// YOUR DECK IS YOUR LIFE. There is no life total beside the deck:
// every point of damage burns cards off the top of your deck into the
// burn pile, and healing is shuffling burned cards back in. An empty
// deck is death, however strong your hand. TRANSFUSE a hand card to
// shuffle blood back, HOLD it to ripen, or PLAY it and risk the burn.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  function seededRng(seed) {
    let a = seed >>> 0 || 1;
    return function rng() {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rng) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  let nextUid = 1;
  function freshInstance(formId) { return LD.makeCardInstance(formId, nextUid++); }

  function starterDeckForms(rng) {
    // 30 cards: a curve of CUB/ADULT beasts across all four suits.
    const pool = LD.ALL_FORMS.filter((f) => f.grade === 'cub' || f.grade === 'adult');
    const picked = [];
    const byCost = [[], [], [], []];
    for (const f of pool) byCost[Math.min(3, f.cost - 1)].push(f);
    const curve = [10, 10, 7, 3];
    curve.forEach((n, c) => {
      picked.push(...shuffle(byCost[c], rng).slice(0, n));
    });
    return picked.map((f) => f.id);
  }

  function charmValue(state, effect) {
    return state.charms.filter((c) => c.effect === effect)
      .reduce((sum, c) => sum + c.value, 0);
  }
  function ruleDelta(state, effect) {
    return state.houseRule && state.houseRule.effect === effect ? state.houseRule.delta : 0;
  }

  function newRun(seed) {
    const rng = seededRng(seed);
    const state = {
      seed, rng, screen: 'title', table: 1, turn: 1,
      deck: shuffle(starterDeckForms(rng).map(freshInstance), rng),
      hand: [], burnPile: [], discard: [],
      lanes: [null, null, null], rivalLanes: [null, null, null],
      rivalHand: [], rivalLife: 0, rival: null, houseRule: null,
      energy: 3, maxEnergy: 3, selected: 0, charms: [],
      log: [], stats: { tablesCleared: 0, cardsBurned: 0, transfusions: 0, holds: 0, plays: 0 },
      draft: null, overlay: null, muted: false, fx: [],
      burnGuardUsed: false, rivalTurnCount: 0,
    };
    return state;
  }

  function logLine(state, text) {
    state.log.push(text);
    if (state.log.length > 40) state.log.shift();
  }

  function drawCards(state, n) {
    let drawn = 0;
    while (drawn < n && state.deck.length > 0 && state.hand.length < 7) {
      state.hand.push(state.deck.pop());
      drawn++;
    }
    return drawn;
  }

  // The inversion, in one function: damage burns your deck.
  function burnDeckForDamage(state, amount, source) {
    let burn = Math.max(0, amount);
    const shield = charmValue(state, 'shield');
    if (burn > 0 && shield > 0) burn = Math.max(0, burn - shield);
    if (burn > 0 && charmValue(state, 'burnGuard') > 0 && !state.burnGuardUsed) {
      state.burnGuardUsed = true;
      logLine(state, 'Ash Glove: the first burn is free.');
      burn = 0;
    }
    burn += Math.max(0, ruleDelta(state, 'burn')) > 0 && amount > 0 ? ruleDelta(state, 'burn') : 0;
    if (ruleDelta(state, 'burn') < 0 && amount > 0) burn = Math.max(0, burn + ruleDelta(state, 'burn'));
    const burned = [];
    while (burn > 0 && state.deck.length > 0) {
      burned.push(state.deck.pop());
      burn--;
    }
    state.burnPile.push(...burned);
    state.stats.cardsBurned += burned.length;
    if (burned.length > 0) {
      logLine(state, `${source}: ${burned.length} card${burned.length === 1 ? '' : 's'} burned off your deck (${state.deck.length} left).`);
      state.fx.push({ kind: 'burn', amount: burned.length });
    }
    return burned.length;
  }

  // Healing is shuffling blood back: burn pile first, then discard.
  function transfuseHeal(state, amount, source) {
    const back = [];
    while (back.length < amount && state.burnPile.length > 0) back.push(state.burnPile.pop());
    while (back.length < amount && state.discard.length > 0) back.push(state.discard.pop());
    state.deck = shuffle(state.deck.concat(back), state.rng);
    if (back.length > 0) {
      logLine(state, `${source}: ${back.length} cards shuffled back. Deck-life ${state.deck.length}.`);
      state.fx.push({ kind: 'heal', amount: back.length });
    }
    return back.length;
  }

  function transfuseAmount(state, card) {
    return 3 + card.form.cost + charmValue(state, 'transfuse') * 2 + ruleDelta(state, 'transfuse');
  }

  function startTable(state, table) {
    state.table = table;
    state.rival = LD.rivalForTable(table);
    state.rivalLife = LD.rivalLifeForTable(table);
    state.houseRule = LD.houseRuleForTable(table, state.rng);
    state.lanes = [null, null, null];
    state.rivalLanes = [null, null, null];
    state.discard.push(...state.hand.splice(0));
    state.turn = 1;
    state.burnGuardUsed = false;
    state.rivalTurnCount = 0;
    state.maxEnergy = Math.max(2, 3 + charmValue(state, 'energy') + ruleDelta(state, 'energy'));
    state.energy = state.maxEnergy;
    dealRivalHand(state);
    drawCards(state, Math.max(3, 5 + charmValue(state, 'draw') + ruleDelta(state, 'draw')));
    state.selected = 0;
    state.screen = 'duel';
    logLine(state, `Table ${table} of 40 — ${LD.TABLES[table - 1].name}. ${state.rival.name}, ${state.rival.title}. House rule: ${state.houseRule.name}.`);
  }

  function dealRivalHand(state) {
    const suitForms = LD.ALL_FORMS.filter((f) =>
      (f.suit === state.rival.suit || state.rng() < 0.25) &&
      (state.table < 10 ? f.grade !== 'mythic' : true));
    state.rivalHand = shuffle(suitForms, state.rng).slice(0, 4)
      .map((f) => freshInstance(f.id));
  }

  function laneShield(unit) {
    return unit && unit.form.keyword === 'ANCHOR' ? 2 : 0;
  }

  // Exact forecast before you commit: what a lane clash will do.
  function forecastLane(state, laneIndex, candidate) {
    const mine = candidate || state.lanes[laneIndex];
    const theirs = state.rivalLanes[laneIndex];
    const counter = mine && theirs ? LD.counterBonus(mine.form.suit, theirs.form.suit) +
      (LD.counterBonus(mine.form.suit, theirs.form.suit) > 0 ? charmValue(state, 'counter') + ruleDelta(state, 'counter') : 0) : 0;
    const myHit = mine ? mine.atk + counter : 0;
    const theirHit = theirs ? theirs.atk + (mine ? LD.counterBonus(theirs.form.suit, mine.form.suit) : 0) : 0;
    // Unblocked strikes carry the rival's trait extras, exactly as
    // the clash will apply them — forecast and outcome never differ.
    let unblocked = theirHit;
    if (!mine && theirs && state.rival) {
      if (state.rival.trait === 'MILL') unblocked += 2;
      if (state.rival.trait === 'TAX') unblocked += 1;
      if (state.rival.trait === 'CLOSE') unblocked += 3;
      if (state.rival.trait === 'BELL' && state.turn % 3 === 0) unblocked *= 2;
      if (state.rival.trait === 'EMPTY' && state.hand.length <= 2) unblocked += 3;
    }
    return {
      myHit, theirHit, counter,
      rivalTakes: theirs ? 0 : myHit,
      deckBurns: mine ? Math.max(0, theirHit - laneShield(mine)) : unblocked,
      mineDies: !!(mine && theirs && theirHit >= mine.hp),
      theirsDies: !!(mine && theirs && myHit >= theirs.hp),
    };
  }

  function forecastAll(state) {
    return [0, 1, 2].map((i) => forecastLane(state, i));
  }

  function playCard(state, handIndex, laneIndex) {
    const card = state.hand[handIndex];
    if (!card || state.lanes[laneIndex]) return { ok: false, why: 'Lane occupied.' };
    if (card.form.cost > state.energy) return { ok: false, why: `Needs ${card.form.cost} energy, you hold ${state.energy}.` };
    state.energy -= card.form.cost;
    state.hand.splice(handIndex, 1);
    state.lanes[laneIndex] = card;
    state.stats.plays++;
    logLine(state, `You play ${card.form.name} (${card.atk}/${card.hp}) into lane ${laneIndex + 1}.`);
    if (card.form.keyword === 'SURGE') {
      const dmg = 2 + charmValue(state, 'surge') * 2;
      state.rivalLife -= dmg;
      state.fx.push({ kind: 'rivalHit', amount: dmg });
      logLine(state, `SURGE strikes ${state.rival.name} for ${dmg}.`);
    }
    if (card.form.keyword === 'SALVAGE') {
      transfuseHeal(state, 2 + charmValue(state, 'salvage') * 2, 'SALVAGE');
    }
    state.selected = Math.min(state.selected, Math.max(0, state.hand.length - 1));
    checkEnd(state);
    return { ok: true };
  }

  function transfuseCard(state, handIndex) {
    const card = state.hand[handIndex];
    if (!card) return { ok: false };
    const amount = transfuseAmount(state, card);
    state.hand.splice(handIndex, 1);
    state.discard.push(card);
    state.stats.transfusions++;
    const healed = transfuseHeal(state, amount, `TRANSFUSE ${card.form.name}`);
    if (state.rival.trait === 'CLOSE') {
      state.rivalLife += 2;
      logLine(state, 'MOTHER OF ENDINGS heals 2 from your transfusion.');
    }
    state.selected = Math.min(state.selected, Math.max(0, state.hand.length - 1));
    return { ok: true, healed };
  }

  function holdCard(state, handIndex) {
    const card = state.hand[handIndex];
    if (!card || state.energy < 1) return { ok: false, why: 'HOLD costs 1 energy.' };
    state.energy -= 1;
    const grow = 1 + charmValue(state, 'ripen') + Math.max(0, ruleDelta(state, 'ripen'));
    card.bonusAtk += grow;
    card.bonusHp += grow;
    state.stats.holds++;
    if (charmValue(state, 'holdShield') > 0) {
      transfuseHeal(state, 2, 'Held Breath');
    }
    logLine(state, `HOLD: ${card.form.name} ripens to ${card.atk}/${card.hp}.`);
    state.fx.push({ kind: 'ripen', amount: grow });
    return { ok: true };
  }

  function checkEnd(state) {
    if (state.screen !== 'duel') return;
    if (state.rivalLife <= 0) {
      if (state.rival.trait === 'FOLD' && !state.foldUsed) {
        state.foldUsed = true;
        state.rivalLife = 1;
        logLine(state, 'THE PAPER SAINT folds — and stays at 1 life.');
        return;
      }
      state.stats.tablesCleared = Math.max(state.stats.tablesCleared, state.table);
      if (state.table >= 40) {
        state.screen = 'victory';
        logLine(state, 'THE HOUSE is beaten. Your deck still beats.');
      } else {
        openDraft(state);
      }
    } else if (state.deck.length <= 0 && state.hand.length === 0) {
      state.screen = 'defeat';
      logLine(state, 'Your deck is empty. The table collects you.');
    }
  }

  function openDraft(state) {
    const rares = shuffle(LD.ALL_FORMS.filter((f) => f.grade === 'elder' || f.grade === 'mythic'), state.rng);
    const charms = shuffle(LD.CHARMS.filter((c) => !state.charms.some((o) => o.id === c.id)), state.rng);
    state.draft = {
      options: [
        { kind: 'card', form: rares[0], label: `Draft ${rares[0].name}` },
        { kind: 'charm', charm: charms[0], label: `Take charm ${charms[0].name}` },
        { kind: 'transfuse', amount: 8, label: 'Transfuse: shuffle 8 cards back' },
      ],
    };
    state.screen = 'draft';
    logLine(state, `Table ${state.table} cleared. Choose your reward.`);
  }

  function takeDraft(state, index) {
    const option = state.draft && state.draft.options[index];
    if (!option) return { ok: false };
    if (option.kind === 'card') {
      state.deck = shuffle(state.deck.concat([freshInstance(option.form.id)]), state.rng);
      logLine(state, `${option.form.name} joins your deck — and your life.`);
    } else if (option.kind === 'charm') {
      state.charms.push(option.charm);
      logLine(state, `Charm equipped: ${option.charm.name}.`);
    } else {
      transfuseHeal(state, option.amount, 'Draft transfusion');
    }
    state.draft = null;
    startTable(state, state.table + 1);
    return { ok: true };
  }

  LD.seededRng = seededRng;
  LD.shuffle = shuffle;
  LD.freshInstance = freshInstance;
  LD.newRun = newRun;
  LD.logLine = logLine;
  LD.drawCards = drawCards;
  LD.burnDeckForDamage = burnDeckForDamage;
  LD.transfuseHeal = transfuseHeal;
  LD.transfuseAmount = transfuseAmount;
  LD.startTable = startTable;
  LD.dealRivalHand = dealRivalHand;
  LD.forecastLane = forecastLane;
  LD.forecastAll = forecastAll;
  LD.playCard = playCard;
  LD.transfuseCard = transfuseCard;
  LD.holdCard = holdCard;
  LD.checkEnd = checkEnd;
  LD.openDraft = openDraft;
  LD.takeDraft = takeDraft;
  LD.charmValue = charmValue;
  LD.ruleDelta = ruleDelta;
})(typeof window !== 'undefined' ? window : globalThis);
