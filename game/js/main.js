/* PANEL PANIC! — browser shell. Owns input, animation timing and sound;
   all rules live in engine.js and all drawing in render.js / art.js. */
(function () {
  'use strict';
  var PP = window.PanelPanic;
  var stage = document.getElementById('stage');
  /* Rival roster rotates match to match: Halftone first, then the rest. */
  var enemyIndex = 0;
  var state = PP.engine.newGame(undefined, enemyIndex);
  var ui = { screen: 'title', selected: -1, floaters: [], dealAnim: false };
  var busy = false;

  function draw() { stage.innerHTML = PP.render.render(state, ui); }

  function floater(text, x, y, color, size) {
    ui.floaters = [{ text: text, x: x, y: y, color: color, size: size }];
    setTimeout(function () { ui.floaters = []; if (!busy) draw(); }, 850);
  }

  function announce(ev) {
    PP.audio.playForEvent(ev);
    if (ev.burst) floater('PANEL BURST!', 640, 250, '#e63946', 52);
    else if (ev.damage > 0) floater('-' + ev.damage + (ev.blocked ? ' (' + ev.blocked + ' blocked)' : ''),
      ev.by === 'player' ? 210 : 210, ev.by === 'player' ? 120 : 560, '#e63946', 42);
    else if (ev.shield > 0) floater('+' + ev.shield + ' SHIELD', ev.by === 'player' ? 210 : 210,
      ev.by === 'player' ? 560 : 120, '#0096a6', 36);
    else if (ev.healed > 0) floater('+' + ev.healed + ' HP', 210, ev.by === 'player' ? 560 : 120, '#2e9e4f', 38);
    else if (ev.linked) floater('INK LINK +2!', 640, 250, '#7b2d8b', 40);
  }

  function finishIfOver() {
    if (!state.winner) return false;
    ui.screen = 'end'; ui.selected = -1;
    PP.audio.sfx[state.winner === 'player' ? 'win' : 'lose']();
    draw();
    return true;
  }

  function startGame() {
    state = PP.engine.newGame(undefined, enemyIndex);
    enemyIndex = (enemyIndex + 1) % PP.art.ENEMIES.length;
    ui = { screen: 'table', selected: -1, floaters: [], dealAnim: true };
    PP.audio.sfx.deal();
    draw();
    setTimeout(function () { ui.dealAnim = false; }, 900);
  }

  function playIndex(index) {
    if (busy || ui.screen !== 'table' || state.phase !== 'player') return;
    var card = state.player.hand[index];
    if (!card) return;
    if (card.cost > state.player.ink) {
      PP.audio.sfx.denied();
      floater('NOT ENOUGH INK!', 812, 500, '#7b2d8b', 36);
      draw();
      return;
    }
    ui.selected = index; draw();
    busy = true;
    setTimeout(function () {
      var ev = PP.engine.playCard(state, state.player, state.rival, index);
      ui.selected = -1; busy = false;
      if (ev) announce(ev);
      draw();
      finishIfOver();
    }, 180);
  }

  function endTurn() {
    if (busy || ui.screen !== 'table' || state.phase !== 'player' || state.winner) return;
    busy = true;
    /* Run their whole turn in the engine, then replay its events as animation
       beats. The state already reflects the outcome; we only pace the show
       by re-rendering the log line each beat. */
    var events = PP.engine.endPlayerTurn(state);
    var finalLog = state.log;
    var i = 0;
    ui.dealAnim = false;
    function beat() {
      if (i < events.length) {
        var ev = events[i++];
        state.lastPlayed = { card: ev.card, by: 'rival' };
        state.log = state.rival.name + ' plays ' + ev.card.name + '!';
        announce(ev);
        draw();
        setTimeout(beat, 780);
      } else {
        busy = false;
        state.log = finalLog;
        ui.dealAnim = true;
        PP.audio.sfx.deal();
        draw();
        setTimeout(function () { ui.dealAnim = false; }, 900);
        finishIfOver();
      }
    }
    if (events.length) { draw(); setTimeout(beat, 420); }
    else { busy = false; draw(); finishIfOver(); }
  }

  stage.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'start' || action === 'restart') startGame();
    else if (action === 'play') playIndex(parseInt(el.getAttribute('data-index'), 10));
    else if (action === 'end') endTurn();
  });

  stage.addEventListener('mouseover', function (e) {
    if (busy || ui.screen !== 'table') return;
    var el = e.target.closest ? e.target.closest('[data-action="play"]') : null;
    var idx = el ? parseInt(el.getAttribute('data-index'), 10) : -1;
    if (idx !== ui.selected) { ui.selected = idx; draw(); }
  });

  document.addEventListener('keydown', function (e) {
    var key = e.key.toLowerCase();
    if (key === 'm') { floater(PP.audio.toggleMute() ? 'MUTED' : 'SOUND ON', 640, 120, '#16130e', 32); draw(); return; }
    if (ui.screen === 'title' && (key === 'enter' || key === ' ')) { e.preventDefault(); startGame(); return; }
    if (ui.screen === 'end' && (key === 'r' || key === 'enter')) { startGame(); return; }
    if (ui.screen !== 'table') return;
    if (key >= '1' && key <= '7') playIndex(parseInt(key, 10) - 1);
    else if (key === 'enter' || key === ' ') { e.preventDefault(); endTurn(); }
    else if (key === 'r') startGame();
  });

  draw();
})();
