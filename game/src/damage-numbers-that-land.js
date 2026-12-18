// Damage numbers that land: floating burn/heal numerals, table shake
// on a deck-burn, and procedural WebAudio — paper snap on play, a low
// thump when your deck burns, a warm chord when blood shuffles back.
// No audio files, no network; M mutes.
(function (g) {
  'use strict';
  const LD = g.LD || (g.LD = {});
  let audioCtx = null;

  function tone(freq, dur, type, gainValue, when) {
    if (!audioCtx) return;
    const t = audioCtx.currentTime + (when || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(gainValue || 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function ensureAudio(state) {
    if (state.muted) return false;
    try {
      if (!audioCtx) audioCtx = new (g.AudioContext || g.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return true;
    } catch (e) {
      return false;
    }
  }

  function playSound(state, kind) {
    if (!ensureAudio(state)) return;
    if (kind === 'play') { tone(660, 0.09, 'triangle', 0.09); tone(990, 0.07, 'triangle', 0.05, 0.04); }
    else if (kind === 'burn') { tone(110, 0.28, 'sawtooth', 0.10); tone(73, 0.34, 'sine', 0.12, 0.03); }
    else if (kind === 'heal') { tone(523, 0.16, 'sine', 0.07); tone(659, 0.16, 'sine', 0.07, 0.09); tone(784, 0.22, 'sine', 0.07, 0.18); }
    else if (kind === 'ripen') { tone(440, 0.12, 'triangle', 0.06); tone(587, 0.14, 'triangle', 0.06, 0.07); }
    else if (kind === 'clash') { tone(196, 0.14, 'square', 0.06); tone(147, 0.18, 'square', 0.05, 0.05); }
    else if (kind === 'win') { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.13)); }
    else if (kind === 'lose') { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'sine', 0.09, i * 0.16)); }
    else if (kind === 'select') { tone(880, 0.05, 'sine', 0.04); }
  }

  // Drain queued fx events into floating numerals over the table.
  function renderFx(state, stage) {
    if (!stage || !state.fx.length) return;
    const events = state.fx.splice(0);
    for (const ev of events) {
      const el = document.createElement('div');
      el.className = 'dmgnum' + (ev.kind === 'heal' ? ' heal' : '');
      el.textContent = ev.kind === 'burn' ? `−${ev.amount} DECK`
        : ev.kind === 'heal' ? `+${ev.amount} BACK`
        : ev.kind === 'rivalHit' ? `−${ev.amount}`
        : `+${ev.amount}/+${ev.amount}`;
      el.style.left = ev.kind === 'burn' ? '300px' : ev.kind === 'heal' ? '300px' : '760px';
      el.style.top = ev.kind === 'rivalHit' ? '120px' : '300px';
      stage.appendChild(el);
      setTimeout(() => el.remove(), 1150);
      if (ev.kind === 'burn') {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
        playSound(state, 'burn');
      } else if (ev.kind === 'heal') playSound(state, 'heal');
      else if (ev.kind === 'rivalHit') playSound(state, 'clash');
      else if (ev.kind === 'ripen') playSound(state, 'ripen');
    }
  }

  LD.playSound = playSound;
  LD.renderFx = renderFx;
})(typeof window !== 'undefined' ? window : globalThis);
