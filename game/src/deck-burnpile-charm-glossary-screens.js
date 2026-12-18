// Deck viewer, burn pile, charm collection, glossary and pause —
// every pile your life is split across, one key away, because in
// LASTDECK knowing exactly where your cards are is knowing your HP.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});
  const esc = LD.esc;

  function cardList(cards) {
    if (!cards.length) return '<p>Empty.</p>';
    const counts = {};
    for (const c of cards) counts[c.form.name] = (counts[c.form.name] || 0) + 1;
    return `<div class="grid">${Object.entries(counts).sort().map(([name, n]) =>
      `<div>${esc(name)}${n > 1 ? ` ×${n}` : ''}</div>`).join('')}</div>`;
  }

  function overlayScreen(state) {
    const kind = state.overlay;
    let title = '';
    let body = '';
    if (kind === 'deck') {
      title = `YOUR DECK — LIFE ${state.deck.length}`;
      body = `<p style="margin-bottom:10px">Every card here is a heartbeat. Damage burns from the top.</p>${cardList(state.deck)}`;
    } else if (kind === 'burn') {
      title = `BURN PILE — ${state.burnPile.length} CARDS`;
      body = `<p style="margin-bottom:10px">Transfuse and SALVAGE shuffle these back into your life.</p>${cardList(state.burnPile)}`;
    } else if (kind === 'charms') {
      title = `CHARMS — ${state.charms.length} EQUIPPED OF 60`;
      const owned = new Set(state.charms.map((c) => c.id));
      body = `<div class="grid">${LD.CHARMS.map((c) =>
        `<div style="${owned.has(c.id) ? 'font-weight:900;color:#0e7c86' : 'color:#8a7a5c'}">${owned.has(c.id) ? '✦' : '·'} ${esc(c.name)}</div>`).join('')}</div>`;
    } else if (kind === 'glossary') {
      title = 'HOW TO PLAY';
      body = `<div style="text-align:left;font-size:16px;line-height:1.55;max-width:760px;margin:0 auto">
        <p><b>Your deck is your life.</b> Damage burns cards off your deck; healing shuffles burned cards back. Empty deck and empty hand is death.</p>
        <p style="margin-top:8px"><b>Each turn:</b> play beasts into 3 lanes (Q/W/E), TRANSFUSE a card to shuffle blood back (T), or HOLD it to ripen +1/+1 (H). End turn (Space) and lanes clash left to right.</p>
        <p style="margin-top:8px"><b>Read the rival:</b> her hand is face-up and NEXT/THEN intent is declared. Unblocked rival beasts burn your deck; yours strike her life.</p>
        <p style="margin-top:8px"><b>Suits:</b> ▲ EMBER burns ✦ THORN, ✦ THORN drinks ● TIDE, ● TIDE douses ▲ EMBER, ◆ GALE scatters ✦ THORN — counter is +2 ATK.</p>
        ${Object.entries(LD.KEYWORDS).map(([k, v]) => `<p style="margin-top:5px"><b>${k}:</b> ${esc(v)}</p>`).join('')}
        <p style="margin-top:8px">Clear 40 tables, draft beasts and charms, and beat THE HOUSE with cards still beating.</p></div>`;
    } else if (kind === 'pause') {
      title = 'PAUSED';
      body = `<p style="font-size:17px">Table ${state.table} of 40 · deck-life ${state.deck.length} · rival life ${Math.max(0, state.rivalLife)}</p>
        <div class="menu"><button class="btn play" data-act="close-overlay">RESUME</button>
        <button class="btn hold" data-act="restart">RESTART RUN</button></div>`;
    }
    return `<div class="overlay"><button class="btn close" data-act="close-overlay" style="width:auto">✕ CLOSE</button>
      <h2>${title}</h2>${body}</div>`;
  }

  LD.overlayScreen = overlayScreen;
})(typeof window !== 'undefined' ? window : globalThis);
