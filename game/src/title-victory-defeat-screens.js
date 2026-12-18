// Title, draft, victory and defeat screens — each a complete frame
// on its own: the 40-table road, the grade chart, the final ledger,
// and the empty deck that killed you, all readable at thumbnail size.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});
  const esc = LD.esc;

  function roadmap(state) {
    return `<div class="roadmap">${LD.TABLES.map((t) => {
      const cls = t.number <= state.stats.tablesCleared ? 'done'
        : t.number === state.table ? 'now'
        : t.kind === 'ELITE' || t.kind === 'FINAL' ? 'elite' : '';
      return `<i class="${cls}" title="${esc(t.name)}">${t.number}</i>`;
    }).join('')}</div>`;
  }

  function fanCards() {
    const picks = ['ember-the-last-dragon-mythic', 'tide-comet-koi-elder', 'thorn-ironwood-bear-mythic'];
    return `<div class="fan">${picks.map((id) =>
      LD.cardFace(LD.makeCardInstance(id, 0), 'lg')).join('')}</div>`;
  }

  function titleScreen(state) {
    return `<div class="screen">
      <h1>LAST<span class="red">DECK</span></h1>
      <div class="tagline">YOUR DECK IS YOUR LIFE — <b>EVERY HIT BURNS CARDS</b>, EVERY HEAL SHUFFLES THEM BACK</div>
      <p class="sub">Play the ace and risk the burn, transfuse it to shuffle blood back into your deck,
      or hold it and let it ripen. 24 rivals play face-up across 40 tables. Empty deck, empty grave.</p>
      ${fanCards()}
      <div class="menu">
        <button class="btn play" data-act="start">▶ PLAY — TABLE 1 OF 40</button>
        <button class="btn hold" data-act="overlay" data-overlay="glossary">HOW TO PLAY</button>
        <button class="btn" data-act="overlay" data-overlay="charms">60 CHARMS</button>
      </div>
      ${roadmap(state)}
      <div class="keys">Mouse or keys: 1–7 select · Q/W/E play lane · T transfuse · H hold · Space end turn · D deck · B burn pile · G glossary · P pause · M mute</div>
    </div>${LD.strip()}`;
  }

  function draftScreen(state) {
    const opts = state.draft.options.map((o, i) => {
      if (o.kind === 'card') {
        return `<div class="draftopt" data-draft="${i}"><h4>Draft the beast</h4>
          <div class="fan" style="margin:8px 0">${LD.cardFace(LD.makeCardInstance(o.form.id, 0), 'md')}</div>
          <p>${esc(o.form.name)} joins your deck — one more card of life, one more weapon.</p></div>`;
      }
      if (o.kind === 'charm') {
        return `<div class="draftopt" data-draft="${i}"><h4>Take the charm</h4>
          <p style="font-size:44px">✦</p><p><b>${esc(o.charm.name)}</b><br>${esc(o.charm.text)}</p>
          <p>Charms equipped: ${state.charms.length} of 60.</p></div>`;
      }
      return `<div class="draftopt" data-draft="${i}"><h4>Transfuse</h4>
        <p style="font-size:44px;color:#d93a2b;font-weight:900">♥ +8</p>
        <p>Shuffle 8 burned cards back. Deck-life ${state.deck.length} → ${state.deck.length + Math.min(8, state.burnPile.length + state.discard.length)}.</p></div>`;
    }).join('');
    return `<div class="screen">
      <h1 style="font-size:64px">TABLE ${state.table} <span class="red">CLEARED</span></h1>
      <div class="tagline">${esc(state.rival.name)} folds. Your deck still beats at <b>${state.deck.length}</b>.</div>
      <div class="draftopts">${opts}</div>
      ${roadmap(state)}
    </div>${LD.strip()}`;
  }

  function gradeFor(state) {
    const score = state.stats.tablesCleared * 10 + state.deck.length - state.stats.cardsBurned;
    if (state.screen === 'victory' && state.deck.length >= 18) return 'S';
    if (score >= 330) return 'A';
    if (score >= 240) return 'B';
    if (score >= 140) return 'C';
    return 'D';
  }

  function ledgerCells(state) {
    const s = state.stats;
    return `<div class="ledger">
      <div class="cell"><div class="num">${s.tablesCleared}/40</div><div class="lab">TABLES CLEARED</div></div>
      <div class="cell"><div class="num" style="color:#d93a2b">♥ ${state.deck.length}</div><div class="lab">DECK-LIFE LEFT</div></div>
      <div class="cell"><div class="num">${s.cardsBurned}</div><div class="lab">CARDS BURNED</div></div>
      <div class="cell"><div class="num">${s.transfusions}</div><div class="lab">TRANSFUSIONS</div></div>
      <div class="cell"><div class="num">${state.charms.length}/60</div><div class="lab">CHARMS</div></div>
    </div>`;
  }

  function victoryScreen(state) {
    const grade = gradeFor(state);
    const bars = [
      ['TABLES', state.stats.tablesCleared / 40, '#2e8b3a', `${state.stats.tablesCleared}/40`],
      ['DECK-LIFE', Math.min(1, state.deck.length / 30), '#d93a2b', `♥ ${state.deck.length}`],
      ['CHARMS', Math.min(1, state.charms.length / 12), '#0e7c86', `${state.charms.length}`],
      ['GRADE', grade === 'S' ? 1 : grade === 'A' ? .85 : grade === 'B' ? .65 : .45, '#c98a12', grade],
    ].map(([lab, frac, color, big]) =>
      `<div class="bar" style="height:${Math.max(46, Math.round(frac * 185))}px;background:${color}">
        <div class="big">${big}</div><div class="lab">${lab}</div></div>`).join('');
    return `<div class="screen">
      <h1 style="font-size:84px">VICTORY <span class="red">♥</span></h1>
      <div class="tagline">THE HOUSE IS BEATEN — YOUR DECK STILL BEATS</div>
      <div class="gradechart">${bars}</div>
      ${ledgerCells(state)}
      <div class="menu"><button class="btn play" data-act="restart">↻ PLAY AGAIN</button></div>
    </div>${LD.strip()}`;
  }

  function defeatScreen(state) {
    return `<div class="screen">
      <h1 style="font-size:84px">DEFEAT</h1>
      <div class="tagline">YOUR DECK RAN OUT — <b>THE TABLE COLLECTS YOU</b></div>
      <p class="sub">Fell at table ${state.table} of 40, ${esc(LD.TABLES[state.table - 1].name)},
      against ${esc(state.rival ? state.rival.name : 'the house')}. ${state.burnPile.length} cards in the burn pile tell the story.</p>
      <div class="fan">${['ember-candle-moth-cub', 'tide-ink-otter-cub', 'gale-kite-heron-cub'].map((id) =>
        LD.cardFace(LD.makeCardInstance(id, 0), 'md', { unaffordable: true })).join('')}</div>
      ${ledgerCells(state)}
      ${roadmap(state)}
      <div class="menu"><button class="btn play" data-act="restart">↻ DEAL AGAIN</button></div>
    </div>${LD.strip()}`;
  }

  LD.titleScreen = titleScreen;
  LD.draftScreen = draftScreen;
  LD.victoryScreen = victoryScreen;
  LD.defeatScreen = defeatScreen;
  LD.gradeFor = gradeFor;
})(typeof window !== 'undefined' ? window : globalThis);
