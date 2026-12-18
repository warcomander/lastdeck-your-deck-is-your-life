// Bright paper card faces and the duel table: giant cards with suit
// colour AND shape, cost/ATK/HP readable at thumbnail size, the rival's
// face-up hand, three lanes with exact forecasts, frozen damage
// numbers, and the priced YOUR CALL panel beside your hand.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});

  function esc(text) {
    return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function monogram(card) {
    return card.form.beast.split(' ').map((w) => w[0]).slice(0, 2).join('');
  }

  function cardFace(card, size, opts) {
    const o = opts || {};
    const f = card.form;
    const classes = ['card', size || 'lg'];
    if (o.selected) classes.push('selected');
    if (o.unaffordable) classes.push('unaffordable');
    return `<div class="${classes.join(' ')}" ${o.attrs || ''} title="${esc(f.name)} — ${esc(LD.KEYWORDS[f.keyword])}">
      <div class="band" style="background:${f.color}"><span>${f.shape} ${f.suitName}</span><span>${f.gradeName}</span></div>
      <div class="cost">${f.cost}</div>
      <div class="art"><span class="shape" style="color:${f.color}">${f.shape}</span>
        <span class="mono">${monogram(card)}</span></div>
      <div class="cname">${esc(f.name)}</div>
      <div class="kw">${f.keyword}</div>
      <div class="stats"><span class="atk">${card.atk} ATK</span><span class="hp">${card.hp} HP</span></div>
    </div>`;
  }

  function unitFace(card, side) {
    if (!card) {
      return `<div class="unit empty"><div class="uface">empty</div>
        <div class="uname">${side === 'mine' ? 'your lane' : 'no rival beast'}</div>
        <div class="ustats">&nbsp;</div></div>`;
    }
    const f = card.form;
    return `<div class="unit"><div class="uface" style="background:${f.color}">${f.shape}</div>
      <div class="uname">${esc(f.name)}</div>
      <div class="ustats"><span class="a">${card.atk} ATK</span> · <span class="h">${card.hp} HP</span></div></div>`;
  }

  function forecastText(state, lane) {
    const f = LD.forecastLane(state, lane);
    const mine = state.lanes[lane];
    const theirs = state.rivalLanes[lane];
    if (!mine && !theirs) return 'open lane';
    if (mine && !theirs) return `<span class="good">strikes rival for ${f.myHit}</span>`;
    if (!mine && theirs) return `<b>burns ${f.deckBurns} of your deck</b>`;
    const counter = f.counter > 0 ? ` counter +${f.counter}` : '';
    return `clash ${f.myHit} vs ${f.theirHit}${counter}${f.theirsDies ? ' · <span class="good">theirs falls</span>' : ''}${f.mineDies ? ' · <b>yours falls</b>' : ''}`;
  }

  function topBar(state) {
    const table = LD.TABLES[state.table - 1];
    const pips = Array.from({ length: state.maxEnergy }, (_, i) =>
      `<span class="pip${i < state.energy ? ' on' : ''}"></span>`).join('');
    return `<div id="topbar">
      <div class="logo">LASTDECK</div>
      <div class="tableinfo">TABLE ${state.table} OF 40 · ${esc(table.name)}<small>turn ${state.turn} · house rule ${esc(state.houseRule ? state.houseRule.name : '—')}</small></div>
      <div class="lifebox">
        <div class="life rival"><div class="num">${Math.max(0, state.rivalLife)}</div><div class="lab">RIVAL LIFE</div></div>
        <div class="life decklife${state.deck.length <= 12 ? ' low' : ''}"><div class="num">♥ ${state.deck.length}</div><div class="lab">YOUR DECK = YOUR LIFE</div></div>
        <div class="energy" title="energy">${pips}</div>
      </div></div>
      <div id="banner">YOUR DECK IS YOUR LIFE — <b>EVERY HIT BURNS CARDS</b>, EVERY HEAL SHUFFLES THEM BACK</div>`;
  }

  function strip() {
    return `<div id="strip"><span>288 CARD FORMS</span>·<span>24 RIVALS</span>·<span>40 TABLES</span>·<span>60 CHARMS</span>·<span>36 HOUSE RULES</span></div>`;
  }

  function rivalPanel(state) {
    const rival = state.rival;
    const suit = LD.SUITS.find((s) => s.id === rival.suit);
    const plan = LD.rivalIntent(state);
    const next = plan[0];
    const then = plan[1];
    const charms = state.charms.length
      ? state.charms.map((c) => `<span class="charm">${esc(c.name)}</span>`).join('')
      : '<span style="color:#8a6d3b">no charms yet — clear a table</span>';
    return `<div>
      <div class="panel">
        <div class="rival-head">
          <div class="medallion" style="background:${suit.color}">${rival.initials}</div>
          <div><div class="rival-name">${esc(rival.name)}</div>
          <div class="rival-title">${esc(rival.title)} · ${suit.shape} ${suit.name}</div></div>
        </div>
        <div class="trait"><b>${rival.trait}:</b> ${esc(rival.traitText)}</div>
        <div class="intent">
          <div class="next">NEXT <span class="arrow">➜</span> ${next ? `${esc(next.card.form.name)} <span>lane ${next.lane + 1}</span>` : 'holds her hand'}</div>
          <div class="then">THEN ${then ? `${esc(then.card.form.name)} lane ${then.lane + 1}` : '—'} · her hand is face-up, counter it</div>
        </div>
        <div class="deckstack">
          <div class="stackvisual"><i></i><i></i><i></i><b>${state.deck.length}</b></div>
          <div class="txt"><b>Deck-life ${state.deck.length}</b><br>damage burns cards off this stack. Empty deck = death.</div>
        </div>
        <div class="piles"><div>🔥 BURN PILE<br>${state.burnPile.length}</div>
          <div>DISCARD<br>${state.discard.length}</div><div>HAND<br>${state.hand.length}</div></div>
        <div class="charms-row"><h3>CHARMS EQUIPPED ${state.charms.length} OF 60</h3>${charms}</div>
      </div>
    </div>`;
  }

  function yourCall(state) {
    const card = state.hand[state.selected];
    const log = state.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('');
    if (!card) {
      return `<div class="panel" id="yourcall"><h3>YOUR CALL</h3>
        <div class="fc">Your hand is empty. End the turn and draw — if your deck still beats.</div>
        <button class="btn end" data-act="end">END TURN ⏎</button>
        <div id="log">${log}</div>
        <div class="wheel">▲ EMBER burns ✦ THORN drinks ● TIDE douses ▲ · ◆ GALE scatters ✦ (+2 ATK)</div></div>`;
    }
    const f = card.form;
    const affordable = f.cost <= state.energy;
    const bestLane = [0, 1, 2].find((i) => !state.lanes[i]);
    const laneForecast = bestLane !== undefined
      ? LD.forecastLane(state, bestLane, card) : null;
    const playText = !affordable
      ? `costs ${f.cost}, you hold ${state.energy} energy`
      : bestLane === undefined ? 'all lanes full'
      : laneForecast.rivalTakes > 0
        ? `lane ${bestLane + 1} open: strikes rival for ${laneForecast.rivalTakes}`
        : `lane ${bestLane + 1}: clash ${laneForecast.myHit} vs ${laneForecast.theirHit}${laneForecast.theirsDies ? ', theirs falls' : ''}`;
    const transfuse = LD.transfuseAmount(state, card);
    const unblockedBurn = [0, 1, 2].reduce((sum, i) =>
      sum + (!state.lanes[i] && state.rivalLanes[i] ? LD.forecastLane(state, i).deckBurns : 0), 0);
    const lethal = unblockedBurn >= state.deck.length && unblockedBurn > 0
      ? `<div class="fc" style="background:#d93a2b;color:#fff;border-radius:8px;padding:5px 8px;font-weight:900">⚠ UNBLOCKED BURN ${unblockedBurn} = YOUR WHOLE DECK — block it or transfuse now</div>`
      : unblockedBurn > 0
        ? `<div class="fc"><b>Next clash burns ${unblockedBurn}</b> of your ${state.deck.length} deck-life if unblocked.</div>` : '';
    return `<div class="panel" id="yourcall">
      <h3>YOUR CALL — deck-life ${state.deck.length}, rival ${Math.max(0, state.rivalLife)}</h3>
      <div class="sel">${esc(f.name)} · ${card.atk}/${card.hp} · cost ${f.cost}</div>
      <div class="fc">${esc(LD.KEYWORDS[f.keyword])} Forecast before you commit:</div>
      ${lethal}
      <button class="btn play" data-act="play" ${affordable && bestLane !== undefined ? '' : 'disabled'}>PLAY IT — ${f.cost} energy<small>${playText} (or click a lane / Q W E)</small></button>
      <button class="btn transfuse" data-act="transfuse">TRANSFUSE IT — shuffle ${transfuse} back<small>deck-life ${state.deck.length} → ${state.deck.length + Math.min(transfuse, state.burnPile.length + state.discard.length)}; the card itself is spent</small></button>
      <button class="btn hold" data-act="hold" ${state.energy >= 1 ? '' : 'disabled'}>HOLD &amp; RIPEN — 1 energy<small>${card.atk}/${card.hp} → ${card.atk + 1}/${card.hp + 1}; risk the burn meanwhile</small></button>
      <button class="btn end" data-act="end">END TURN — lanes clash ⏎</button>
      <div id="log">${log}</div>
      <div class="wheel">▲ EMBER burns ✦ THORN drinks ● TIDE douses ▲ · ◆ GALE scatters ✦ (+2 ATK)</div>
    </div>`;
  }

  function duelScreen(state) {
    const rivalHand = state.rivalHand.map((c) => cardFace(c, 'sm')).join('');
    const lanes = [0, 1, 2].map((i) => `
      <div class="lane" data-lane="${i}">
        <div class="lanehead"><span>LANE ${i + 1}</span><span class="forecast">${forecastText(state, i)}</span></div>
        <div class="units">${unitFace(state.lanes[i], 'mine')}<div class="vs">VS</div>${unitFace(state.rivalLanes[i], 'theirs')}</div>
      </div>`).join('');
    const hand = state.hand.map((c, i) => cardFace(c, 'lg', {
      selected: i === state.selected,
      unaffordable: c.form.cost > state.energy,
      attrs: `data-hand="${i}"`,
    })).join('');
    return `${topBar(state)}
      <div id="duel">
        ${rivalPanel(state)}
        <div>
          <div class="handrow" aria-label="rival hand face up">${rivalHand}</div>
          <div id="lanes">${lanes}</div>
          <div class="handrow" aria-label="your hand">${hand || '<div class="panel">Hand empty — end the turn.</div>'}</div>
        </div>
        ${yourCall(state)}
      </div>
      ${strip()}`;
  }

  LD.esc = esc;
  LD.cardFace = cardFace;
  LD.unitFace = unitFace;
  LD.topBar = topBar;
  LD.strip = strip;
  LD.duelScreen = duelScreen;
})(typeof window !== 'undefined' ? window : globalThis);
