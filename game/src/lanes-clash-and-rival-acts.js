// End of turn: lanes clash left to right, then the rival acts on the
// intent she declared face-up. Unblocked rival beasts strike YOU —
// which means they burn your deck. Your unblocked beasts strike her
// life. Forecast numbers and clash numbers are the same function.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  function resolveClash(state) {
    const events = [];
    for (let lane = 0; lane < 3; lane++) {
      const mine = state.lanes[lane];
      const theirs = state.rivalLanes[lane];
      const f = LD.forecastLane(state, lane);
      if (mine && theirs) {
        mine.bonusHp -= f.theirHit;
        theirs.bonusHp -= f.myHit;
        events.push({ lane, kind: 'clash', myHit: f.myHit, theirHit: f.theirHit });
        LD.logLine(state, `Lane ${lane + 1} clash: ${mine.form.name} hits ${f.myHit}, ${theirs.form.name} hits back ${f.theirHit}.`);
        if (mine.hp <= 0) {
          state.discard.push(mine);
          state.lanes[lane] = null;
          LD.logLine(state, `${mine.form.name} falls to your discard.`);
        }
        if (theirs.hp <= 0) {
          state.rivalLanes[lane] = null;
          LD.logLine(state, `${theirs.form.name} is beaten.`);
          if (state.rival.trait === 'THORNS') LD.burnDeckForDamage(state, 1, 'BRAMBLE JACK thorns');
        }
        if (mine.form.keyword === 'BROADSIDE' && state.lanes[lane]) {
          const splash = 1 + LD.charmValue(state, 'broadside');
          state.rivalLife -= splash;
          events.push({ lane, kind: 'broadside', amount: splash });
        }
      } else if (mine && !theirs) {
        state.rivalLife -= f.myHit;
        events.push({ lane, kind: 'strikeRival', amount: f.myHit });
        LD.logLine(state, `${mine.form.name} strikes ${state.rival.name} for ${f.myHit} (life ${Math.max(0, state.rivalLife)}).`);
        state.fx.push({ kind: 'rivalHit', amount: f.myHit });
      } else if (theirs && !mine) {
        let strike = f.theirHit;
        if (state.rival.trait === 'MILL') strike += 2;
        if (state.rival.trait === 'TAX') strike += 1;
        if (state.rival.trait === 'BELL' && state.turn % 3 === 0) strike *= 2;
        if (state.rival.trait === 'CLOSE') strike += 3;
        if (state.rival.trait === 'EMPTY' && state.hand.length <= 2) strike += 3;
        const burned = LD.burnDeckForDamage(state, strike, `${theirs.form.name} strikes you`);
        events.push({ lane, kind: 'strikeYou', amount: strike, burned });
      }
    }
    // RIPEN beasts grow wherever they stand.
    for (const unit of [...state.lanes, ...state.hand]) {
      if (unit && unit.form.keyword === 'RIPEN') {
        const grow = 1 + LD.charmValue(state, 'ripen');
        unit.bonusAtk += grow;
        unit.bonusHp += grow;
      }
    }
    return events;
  }

  function rivalIntent(state) {
    // NEXT / THEN declared from her face-up hand: readable, counterable.
    const hand = state.rivalHand.slice().sort((a, b) => b.atk - a.atk);
    const plan = [];
    for (const card of hand) {
      const lane = pickLane(state, card);
      if (lane !== null && !plan.some((p) => p.lane === lane)) {
        plan.push({ card, lane });
      }
      if (plan.length >= 2) break;
    }
    return plan;
  }

  function pickLane(state, card) {
    if (state.rival.trait === 'MAP') {
      let best = null; let bestHp = Infinity;
      for (let i = 0; i < 3; i++) {
        if (state.rivalLanes[i]) continue;
        const hp = state.lanes[i] ? state.lanes[i].hp : 0;
        if (hp < bestHp) { bestHp = hp; best = i; }
      }
      return best;
    }
    for (let i = 0; i < 3; i++) if (!state.rivalLanes[i]) return i;
    return null;
  }

  function rivalActs(state) {
    state.rivalTurnCount++;
    const plan = rivalIntent(state);
    const moves = state.rival.trait === 'SWIFT' && state.rivalTurnCount % 2 === 0 ? 2 : 1;
    for (let m = 0; m < Math.min(moves, plan.length); m++) {
      const { card, lane } = plan[m];
      state.rivalHand = state.rivalHand.filter((c) => c.uid !== card.uid);
      state.rivalLanes[lane] = card;
      LD.logLine(state, `${state.rival.name} plays ${card.form.name} (${card.atk}/${card.hp}) into lane ${lane + 1}.`);
      if (card.form.keyword === 'SURGE') {
        const hits = state.rival.trait === 'BURN' ? 2 : 1;
        for (let h = 0; h < hits; h++) LD.burnDeckForDamage(state, 2, `${card.form.name} SURGE`);
      }
    }
    if (state.rival.trait === 'STEAL' && state.deck.length > 0) {
      const stolen = state.deck.pop();
      state.rivalHand.push(stolen);
      LD.logLine(state, `PIPPA VANE steals your top card: ${stolen.form.name}. Deck-life ${state.deck.length}.`);
    }
    if (state.rival.trait === 'EAT' && state.hand.length > 0) {
      const eaten = state.hand.splice(Math.floor(state.rng() * state.hand.length), 1)[0];
      state.burnPile.push(eaten);
      LD.logLine(state, `DOCTOR MOTH eats ${eaten.form.name} from your hand.`);
    }
    while (state.rivalHand.length < 4) {
      const pool = LD.ALL_FORMS.filter((f) => f.suit === state.rival.suit || state.rng() < 0.25);
      state.rivalHand.push(LD.freshInstance(pool[Math.floor(state.rng() * pool.length)].id));
    }
  }

  function endTurn(state) {
    if (state.screen !== 'duel') return [];
    const events = resolveClash(state);
    LD.checkEnd(state);
    if (state.screen !== 'duel') return events;
    rivalActs(state);
    state.turn++;
    state.maxEnergy = Math.max(2, Math.min(8, 3 + Math.floor(state.turn / 3) +
      LD.charmValue(state, 'energy') + LD.ruleDelta(state, 'energy')));
    state.energy = state.maxEnergy;
    LD.drawCards(state, Math.max(1, 2 + LD.charmValue(state, 'draw') + LD.ruleDelta(state, 'draw')));
    state.selected = Math.min(state.selected, Math.max(0, state.hand.length - 1));
    LD.checkEnd(state);
    if (state.deck.length <= 0 && state.screen === 'duel') {
      // Empty deck with cards in hand: one last hand to win with.
      LD.logLine(state, 'DECK EMPTY — win with the hand you hold, or fall.');
      if (state.hand.length === 0) {
        state.screen = 'defeat';
      }
    }
    return events;
  }

  LD.resolveClash = resolveClash;
  LD.rivalIntent = rivalIntent;
  LD.rivalActs = rivalActs;
  LD.endTurn = endTurn;
})(typeof window !== 'undefined' ? window : globalThis);
