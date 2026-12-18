/* PANEL PANIC! — procedural WebAudio SFX. No audio files: every thwip, pow
   and clang is synthesized from oscillators and filtered noise. */
(function (root) {
  'use strict';
  var ctx = null, muted = false;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    var ac = ensure(); if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq, delay) {
    var ac = ensure(); if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buffer = ac.createBuffer(1, len, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource(); src.buffer = buffer;
    var filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq || 1200;
    var gain = ac.createGain(); gain.gain.value = vol || 0.18;
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    src.start(t);
  }

  var sfx = {
    deal:   function () { noise(0.09, 0.08, 3200); },
    select: function () { tone(660, 0.06, 'triangle', 0.08, 880); },
    strike: function () { noise(0.16, 0.22, 900); tone(150, 0.18, 'sine', 0.22, 55); },
    pierce: function () { tone(1400, 0.14, 'sawtooth', 0.07, 300); noise(0.1, 0.1, 4000); },
    guard:  function () { tone(520, 0.16, 'triangle', 0.14, 390); tone(780, 0.2, 'sine', 0.1, 585, 0.03); },
    heal:   function () { [523, 659, 784].forEach(function (f, i) { tone(f, 0.16, 'sine', 0.1, null, i * 0.07); }); },
    draw:   function () { noise(0.07, 0.07, 3600); noise(0.07, 0.07, 3000, 0.08); },
    ink:    function () { tone(300, 0.12, 'sine', 0.12, 620); },
    burst:  function () { noise(0.3, 0.26, 700); tone(110, 0.32, 'sine', 0.26, 45); tone(880, 0.2, 'square', 0.06, 1760, 0.05); },
    hurt:   function () { tone(220, 0.16, 'sawtooth', 0.1, 110); },
    win:    function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.24, 'triangle', 0.13, null, i * 0.12); }); },
    lose:   function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.26, 'triangle', 0.12, null, i * 0.14); }); },
    denied: function () { tone(160, 0.1, 'square', 0.07, 120); }
  };

  function playForEvent(ev) {
    if (!ev) return;
    if (ev.burst) { sfx.burst(); return; }
    var kind = ev.card.kind;
    if (kind === 'guard') sfx.guard();
    else if (kind === 'heal') sfx.heal();
    else if (kind === 'draw') sfx.draw();
    else if (kind === 'ink') sfx.ink();
    else if (kind === 'pierce') sfx.pierce();
    else sfx.strike();
    if (ev.by === 'rival' && ev.damage > 0) setTimeout(sfx.hurt, 90);
  }

  var api = { sfx: sfx, playForEvent: playForEvent,
              toggleMute: function () { muted = !muted; return muted; },
              isMuted: function () { return muted; } };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.audio = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
