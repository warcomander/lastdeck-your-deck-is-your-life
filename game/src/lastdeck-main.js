// LASTDECK main: wires mouse and keyboard to the rules, renders the
// current screen, and restarts cleanly without a refresh. Your deck
// is your life — play the ace, transfuse it back to blood, or hold
// it and ripen while the rival burns your deck down.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});
  const stage = document.getElementById('stage');
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || 20261219;
  let state = LD.newRun(seed);
  const shot = params.get('shot');
  if (shot) LD.applyShotScene(state, shot);

  function render() {
    let html = '';
    if (state.screen === 'title') html = LD.titleScreen(state);
    else if (state.screen === 'duel') html = LD.duelScreen(state);
    else if (state.screen === 'draft') html = LD.draftScreen(state);
    else if (state.screen === 'victory') html = LD.victoryScreen(state);
    else if (state.screen === 'defeat') html = LD.defeatScreen(state);
    if (state.overlay) html += LD.overlayScreen(state);
    stage.innerHTML = html;
    LD.renderFx(state, stage);
    if (state.screen === 'victory') LD.playSound(state, 'win');
    if (state.screen === 'defeat') LD.playSound(state, 'lose');
  }

  function act(action, el) {
    if (action === 'start') {
      state = LD.newRun(seed);
      LD.startTable(state, 1);
      LD.playSound(state, 'play');
    } else if (action === 'restart') {
      state = LD.newRun(seed + Math.floor(Math.random() * 100000));
      LD.startTable(state, 1);
    } else if (action === 'play') {
      const lane = [0, 1, 2].find((i) => !state.lanes[i]);
      if (lane !== undefined && LD.playCard(state, state.selected, lane).ok) LD.playSound(state, 'play');
    } else if (action === 'transfuse') {
      LD.transfuseCard(state, state.selected);
    } else if (action === 'hold') {
      LD.holdCard(state, state.selected);
    } else if (action === 'end') {
      LD.endTurn(state);
      LD.playSound(state, 'clash');
    } else if (action === 'overlay') {
      state.overlay = el.dataset.overlay;
    } else if (action === 'close-overlay') {
      state.overlay = null;
    }
    render();
  }

  stage.addEventListener('click', (event) => {
    const draftEl = event.target.closest('[data-draft]');
    if (draftEl && state.screen === 'draft') {
      LD.takeDraft(state, Number(draftEl.dataset.draft));
      render();
      return;
    }
    const handEl = event.target.closest('[data-hand]');
    if (handEl) {
      state.selected = Number(handEl.dataset.hand);
      LD.playSound(state, 'select');
      render();
      return;
    }
    const laneEl = event.target.closest('[data-lane]');
    if (laneEl && state.screen === 'duel' && !event.target.closest('button')) {
      if (LD.playCard(state, state.selected, Number(laneEl.dataset.lane)).ok) {
        LD.playSound(state, 'play');
      }
      render();
      return;
    }
    const btn = event.target.closest('[data-act]');
    if (btn && !btn.disabled) act(btn.dataset.act, btn);
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (state.overlay) {
      if (key === 'escape' || key === 'p' || key === 'g' || key === 'd' || key === 'b') {
        state.overlay = null;
        render();
      }
      return;
    }
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) { act('start'); return; }
    if ((state.screen === 'victory' || state.screen === 'defeat') && key === 'enter') { act('restart'); return; }
    if (state.screen === 'draft' && ['1', '2', '3'].includes(key)) {
      LD.takeDraft(state, Number(key) - 1);
      render();
      return;
    }
    if (key === 'm') { state.muted = !state.muted; return; }
    if (key === 'd') { state.overlay = 'deck'; render(); return; }
    if (key === 'b') { state.overlay = 'burn'; render(); return; }
    if (key === 'g') { state.overlay = 'glossary'; render(); return; }
    if (key === 'c') { state.overlay = 'charms'; render(); return; }
    if (key === 'p') { state.overlay = 'pause'; render(); return; }
    if (state.screen !== 'duel') return;
    if (/^[1-7]$/.test(key)) {
      const idx = Number(key) - 1;
      if (idx < state.hand.length) { state.selected = idx; LD.playSound(state, 'select'); render(); }
    } else if (key === 'q' || key === 'w' || key === 'e') {
      const lane = { q: 0, w: 1, e: 2 }[key];
      if (LD.playCard(state, state.selected, lane).ok) LD.playSound(state, 'play');
      render();
    } else if (key === 't') { LD.transfuseCard(state, state.selected); render(); }
    else if (key === 'h') { LD.holdCard(state, state.selected); render(); }
    else if (key === ' ' || key === 'enter') { event.preventDefault(); LD.endTurn(state); LD.playSound(state, 'clash'); render(); }
  });

  function fitStage() {
    const scale = Math.min(innerWidth / 1280, innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
    stage.style.transformOrigin = 'top center';
  }
  addEventListener('resize', fitStage);
  fitStage();
  render();

  // Exposed for the wintest harness: real state, real input only.
  g.__lastdeck = { get state() { return state; }, LD };
})(window);
