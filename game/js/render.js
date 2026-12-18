/* PANEL PANIC! — screen renderer. Turns game state into one full-screen
   inline SVG string (1280×800). The browser injects this markup and wires
   clicks/keys to the data-action hooks; the screenshot exporter renders the
   very same string to PNG, so screenshots are real frames of the game. */
(function (root) {
  'use strict';
  var Art = root.PanelPanic.art;
  var Cards = root.PanelPanic.cards;
  var INK = Art.INK, text = Art.text;

  function wrap(str, maxChars) {
    var words = String(str).split(' '), lines = [], line = '';
    words.forEach(function (w) {
      if ((line + ' ' + w).trim().length > maxChars && line) { lines.push(line); line = w; }
      else line = (line + ' ' + w).trim();
    });
    if (line) lines.push(line);
    return lines;
  }

  function backdrop() {
    var out = '<rect width="1280" height="800" fill="url(#sky)"/>';
    out += '<rect width="1280" height="800" fill="url(#dots-ink)"/>';
    /* city rooftops along the bottom edge, like a splash-page skyline */
    out += '<path d="M0 800 L0 742 L90 742 L90 712 L170 712 L170 756 L280 756 L280 724 L370 724 L370 800 Z" fill="#16130e" opacity="0.14"/>';
    out += '<path d="M1280 800 L1280 736 L1180 736 L1180 706 L1090 706 L1090 752 L990 752 L990 720 L910 720 L910 800 Z" fill="#16130e" opacity="0.14"/>';
    out += '<rect x="10" y="10" width="1260" height="780" fill="none" stroke="' + INK + '" stroke-width="6"/>';
    return out;
  }

  function hpBar(x, y, w, who, color) {
    var frac = Math.max(0, who.hp / who.maxHp);
    var out = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" fill="#fff" stroke="' + INK + '" stroke-width="4"/>';
    out += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + Math.max(0, (w - 6) * frac) + '" height="20" fill="' + color + '"/>';
    out += text(x + w / 2, y + 20, 'HP ' + who.hp + ' / ' + who.maxHp, 17, INK, 'middle', 900, 'stroke="#fff" stroke-width="3.5" paint-order="stroke"');
    if (who.shield > 0) {
      out += '<g transform="translate(' + (x + w + 26) + ' ' + (y + 13) + ')">' +
        '<path d="M0 -17 L14 -11 L14 2 Q14 13 0 19 Q-14 13 -14 2 L-14 -11 Z" fill="#0096a6" stroke="' + INK + '" stroke-width="3.5"/>' +
        text(0, 7, who.shield, 15, '#fff') + '</g>';
    }
    return out;
  }

  function inkPips(x, y, who) {
    var out = text(x, y + 6, 'INK', 15, INK, 'start');
    for (var i = 0; i < who.maxInk; i++) {
      var filled = i < who.ink;
      out += '<path d="M' + (x + 52 + i * 30) + ' ' + (y - 12) + ' C' + (x + 62 + i * 30) + ' ' + (y + 2) + ' ' +
        (x + 64 + i * 30) + ' ' + (y + 6) + ' ' + (x + 64 + i * 30) + ' ' + (y + 9) +
        ' A12 11 0 1 1 ' + (x + 40 + i * 30) + ' ' + (y + 9) + ' C' + (x + 40 + i * 30) + ' ' + (y + 6) + ' ' +
        (x + 42 + i * 30) + ' ' + (y + 2) + ' ' + (x + 52 + i * 30) + ' ' + (y - 12) + ' Z" fill="' +
        (filled ? '#7b2d8b' : '#e8dcc0') + '" stroke="' + INK + '" stroke-width="3"/>';
    }
    return out;
  }

  function button(x, y, w, h, label, action, fill, size) {
    return '<g data-action="' + action + '" class="btn" style="cursor:pointer">' +
      '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + w + '" height="' + h + '" fill="' + INK + '"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="5"/>' +
      text(x + w / 2, y + h / 2 + size * 0.36, label, size, '#fff', 'middle', 900,
        'stroke="' + INK + '" stroke-width="1.2" paint-order="stroke" letter-spacing="1"') + '</g>';
  }

  function handRow(hand, cx, y, cardW, opts) {
    opts = opts || {};
    var n = hand.length;
    if (!n) return text(cx, y + 60, '— empty hand —', 18, INK, 'middle', 800, 'font-style="italic"');
    var spacing = Math.min(cardW + 10, 900 / Math.max(1, n));
    var totalW = spacing * (n - 1) + cardW;
    var startX = cx - totalW / 2;
    var out = '';
    hand.forEach(function (card, i) {
      var rot = (i - (n - 1) / 2) * 2.2;
      var lift = opts.selected === i ? -26 : Math.abs(i - (n - 1) / 2) * 5;
      var inner = Art.cardFace(card, 0, 0, cardW, {
        rot: rot, hotkey: opts.hotkeys ? i + 1 : null,
        unplayable: opts.ink != null && card.cost > opts.ink,
        selected: opts.selected === i,
        tag: opts.tags && opts.tags.indexOf(i) !== -1 ? 'NEXT!' : null
      });
      var attrs = opts.clickable ? ' data-action="play" data-index="' + i + '" class="card" style="cursor:pointer"' : '';
      var cls = opts.dealAnim ? ' class="deal" style="animation-delay:' + (i * 70) + 'ms"' : '';
      out += '<g' + attrs + ' transform="translate(' + (startX + i * spacing) + ' ' + (y + lift) + ')"><g' + cls + '>' + inner + '</g></g>';
    });
    return out;
  }

  /* ------------------------------ TITLE ------------------------------ */
  function titleScreen(state) {
    var out = backdrop();
    out += Art.speedLines(640, 300, 210, 640, 42, '#e63946', 0.16);
    out += Art.panel(56, 120, 250, 330, '#fff', -3);
    out += '<g transform="rotate(-3 181 285)">' + Art.pip(66, 132, 230, 250) +
      text(181, 416, 'PIP PANEL', 27, INK) + text(181, 442, 'Rookie Inker', 16, '#8f1d2c', 'middle', 800) + '</g>';
    var foe = Art.enemyByIndex(state.enemyIndex);
    out += Art.panel(974, 120, 250, 330, '#fff', 3);
    out += '<g transform="rotate(3 1099 285)">' + foe.draw(984, 132, 230, 250) +
      text(1099, 416, foe.name, foe.name.length > 16 ? 17.5 : 20, INK) +
      text(1099, 442, foe.title, 16, foe.accent, 'middle', 800) + '</g>';

    out += '<g transform="rotate(-2 640 210)">' +
      text(646, 168, 'PANEL', 118, INK, 'middle', 900, 'letter-spacing="4"') +
      text(640, 160, 'PANEL', 118, '#e63946', 'middle', 900, 'letter-spacing="4" stroke="' + INK + '" stroke-width="3" paint-order="stroke"') +
      text(646, 278, 'PANIC!', 128, INK, 'middle', 900, 'letter-spacing="2"') +
      text(640, 270, 'PANIC!', 128, '#ffc300', 'middle', 900, 'letter-spacing="2" stroke="' + INK + '" stroke-width="3.5" paint-order="stroke"') + '</g>';
    out += Art.sfxBurst(884, 128, 74, 'POW!', '#e63946', '#fff', 12, 34);
    out += Art.sfxBurst(336, 306, 48, 'ZIP!', '#0096a6', '#fff', -14, 24);
    out += text(684, 336, 'Open-hand comic card duel — read their move, out-draw it.', 18, INK, 'middle', 800);

    var fan = ['uppercut', 'ricochet', 'gutter', 'splat'];
    fan.forEach(function (id, i) {
      out += Art.cardFace(Cards.BY_ID[id], 438 + i * 104, 368 + Math.abs(i - 1.5) * 14, 118, { rot: (i - 1.5) * 7 });
    });

    out += Art.panel(316, 566, 648, 104, '#fff', 0);
    var rules = ['Both hands face-up. They telegraph their next turn — counter it!',
      'Same suit twice = INK LINK +2.  Three suits = PANEL BURST!',
      'Five rivals rotate issue to issue. First to 0 HP loses!'];
    rules.forEach(function (line, i) { out += text(640, 600 + i * 27, line, 16.5, INK, 'middle', 800); });
    out += button(490, 690, 300, 64, 'START DUEL', 'start', '#e63946', 30);
    out += text(640, 782, 'Mouse: click a card   •   Keys 1–7: play   •   Enter: end turn   •   M: mute', 15, INK, 'middle', 700);
    return out;
  }

  /* ------------------------------ TABLE ------------------------------ */
  function tableScreen(state, ui) {
    var p = state.player, r = state.rival;
    var out = backdrop();

    /* Rival panel (top-left) */
    var foe = Art.enemyByIndex(state.enemyIndex);
    out += Art.panel(28, 26, 330, 168, '#fff', 0);
    out += foe.draw(38, 36, 104, 128);
    out += text(248, 62, foe.name, foe.name.length > 16 ? 16 : 18.5, INK);
    out += text(252, 86, foe.title, foe.title.length > 24 ? 12.5 : 14, foe.accent, 'middle', 800);
    out += hpBar(158, 100, 158, r, '#e63946');
    out += text(252, 156, 'Deck ' + r.deck.length + '   •   Discard ' + r.discard.length, 14.5, INK, 'middle', 700);
    out += text(252, 180, 'Their hand is face-up — plan around it!', 13.5, '#8f1d2c', 'middle', 800, 'font-style="italic"');

    /* Rival hand (top-centre), planned cards tagged NEXT! */
    out += handRow(r.hand, 672, 30, 100, { tags: state.phase === 'player' ? state.intent.indexes : [] });

    /* Intent + turn panel (top-right) */
    out += Art.panel(984, 26, 268, 168, '#fff8d6', 0);
    out += text(1118, 58, 'TURN ' + state.turn, 24, INK);
    out += text(1118, 86, state.phase === 'player' ? 'YOUR MOVE' : 'THEIR MOVE…', 16,
      state.phase === 'player' ? '#0096a6' : '#e63946', 'middle', 900, 'letter-spacing="2"');
    wrap(state.intent.text, 26).slice(0, 3).forEach(function (line, i) {
      out += text(1118, 118 + i * 23, line, 15.5, INK, 'middle', 800);
    });

    /* Arena (middle): combo tracker, last played, log bubble, end turn */
    out += Art.panel(28, 224, 300, 196, '#fff', -1);
    out += text(178, 258, 'COMBO TRACKER', 19, INK, 'middle', 900, 'letter-spacing="1"');
    ['pow', 'zip', 'guard', 'ink'].forEach(function (suitId, i) {
      var suit = Cards.SUITS[suitId];
      var lit = state.suitsThisTurn.indexOf(suitId) !== -1;
      var cx = 78 + i * 68;
      out += '<circle cx="' + cx + '" cy="300" r="27" fill="' + (lit ? suit.color : '#e8dcc0') +
        '" stroke="' + INK + '" stroke-width="4"/>';
      out += text(cx, 307, suit.name, 13, lit ? '#fff' : '#8a7a55');
    });
    out += text(178, 356, '3 suits = PANEL BURST (+4, draw 1)', 13.5, INK, 'middle', 800);
    out += text(178, 382, 'Same suit twice = INK LINK (+2)', 13.5, INK, 'middle', 800);
    out += text(178, 408, state.burstFired ? 'Burst fired this turn!' :
      (state.suitsThisTurn.length + ' / 3 suits this turn'), 15,
      state.burstFired ? '#e63946' : '#4a1857', 'middle', 900);

    out += '<rect x="356" y="224" width="560" height="196" fill="url(#dots-teal)" stroke="' + INK + '" stroke-width="5"/>';
    out += Art.speedLines(636, 322, 90, 300, 30, '#16130e', 0.12);
    if (state.lastPlayed) {
      out += Art.cardFace(state.lastPlayed.card, 452, 232, 112, { rot: -6 });
      out += Art.sfxBurst(716, 316, 86, Cards.SUITS[state.lastPlayed.card.suit].sfx,
        Cards.SUITS[state.lastPlayed.card.suit].color, '#fff', -10, 36);
      out += text(508, 412, state.lastPlayed.by === 'player' ? 'You played' : 'They played', 14, INK, 'middle', 900, 'stroke="#fff" stroke-width="3" paint-order="stroke"');
    } else {
      out += Art.sfxBurst(636, 322, 92, 'VS!', '#ffc300', INK, -8, 44);
    }

    var logLines = wrap(state.log, 30).slice(0, 4);
    out += Art.speechBubble(944, 238, 308, logLines, 1010, 196, '#fff');
    if (state.phase === 'player' && !state.winner) {
      out += button(972, 352, 252, 62, 'END TURN ▸', 'end', '#0096a6', 26);
    } else {
      out += text(1098, 392, 'They are inking their move…', 17, INK, 'middle', 800, 'font-style="italic"');
    }

    /* Player panel (bottom-left) */
    out += Art.panel(28, 452, 300, 322, '#fff', 0);
    out += Art.pip(44, 464, 128, 150);
    out += text(248, 500, 'PIP PANEL', 23, INK);
    out += text(248, 526, 'Rookie Inker', 14.5, '#8f1d2c', 'middle', 800);
    out += text(248, 560, 'Deck ' + p.deck.length, 15, INK, 'middle', 700);
    out += text(248, 584, 'Discard ' + p.discard.length, 15, INK, 'middle', 700);
    out += hpBar(48, 632, 190, p, '#0096a6');
    out += inkPips(48, 700, p);
    out += text(178, 752, 'Click a card or press 1–7', 14.5, INK, 'middle', 700, 'font-style="italic"');

    /* Player hand (bottom) */
    out += handRow(p.hand, 812, 548, 128, {
      clickable: state.phase === 'player', hotkeys: true,
      ink: state.phase === 'player' ? p.ink : null,
      selected: ui.selected, dealAnim: ui.dealAnim
    });

    (ui.floaters || []).forEach(function (f) {
      out += '<g class="floater">' + text(f.x, f.y, f.text, f.size || 40, f.color || '#e63946', 'middle', 900,
        'stroke="#fff" stroke-width="6" paint-order="stroke"') + '</g>';
    });
    return out;
  }

  /* ------------------------------ END ------------------------------ */
  function endScreen(state) {
    var won = state.winner === 'player';
    var out = backdrop();
    out += Art.speedLines(640, 330, 200, 680, 44, won ? '#f4a900' : '#7b2d8b', 0.18);
    out += Art.panel(120, 150, 300, 400, '#fff', won ? -3 : 3);
    var foe = Art.enemyByIndex(state.enemyIndex);
    out += '<g transform="rotate(' + (won ? -3 : 3) + ' 270 350)">' +
      (won ? Art.pip(140, 170, 260, 290) : foe.draw(140, 170, 260, 290)) +
      text(270, 500, won ? 'PIP PANEL' : foe.name, !won && foe.name.length > 16 ? 21 : 26, INK) +
      text(270, 528, won ? 'wins the issue!' : foe.winLine, 17, '#8f1d2c', 'middle', 800) + '</g>';
    out += Art.sfxBurst(1096, 158, 82, won ? 'K.O.!' : 'OUCH!', won ? '#e63946' : '#7b2d8b', '#fff', 10, 36);
    out += '<g transform="rotate(-2 760 300)">' +
      text(726, 268, won ? 'VICTORY!' : 'DEFEAT', 88, INK, 'middle', 900, 'letter-spacing="2"') +
      text(720, 260, won ? 'VICTORY!' : 'DEFEAT', 88, won ? '#ffc300' : '#b8a888', 'middle', 900,
        'letter-spacing="2" stroke="' + INK + '" stroke-width="3.5" paint-order="stroke"') + '</g>';
    out += text(760, 316, won ? 'The final panel is yours, Pip!'
      : 'They read your hand like an open comic.', 19, INK, 'middle', 800);

    out += Art.panel(520, 356, 480, 196, '#fff', 0);
    out += text(760, 396, 'ISSUE RECAP — ' + state.turn + ' TURNS', 20, INK, 'middle', 900, 'letter-spacing="1"');
    var rows = [
      ['Cards you played', state.stats.cardsPlayed],
      ['Damage you dealt', state.stats.damageDealt],
      ['Biggest single hit', state.stats.biggestHit],
      ['INK LINKs chained', state.stats.links],
      ['PANEL BURSTs fired', state.stats.bursts],
      ['Final HP — you / rival', state.player.hp + ' / ' + state.rival.hp]
    ];
    rows.forEach(function (row, i) {
      var y = 428 + i * 21;
      out += text(556, y, row[0], 16.5, INK, 'start', 700);
      out += text(964, y, row[1], 16.5, INK, 'end', 900);
    });
    out += button(580, 588, 360, 68, won ? 'NEXT ISSUE ▸' : 'REMATCH ▸', 'restart', '#e63946', 30);
    out += text(640, 716, 'Press R or Enter to play again', 15, INK, 'middle', 700);
    return out;
  }

  function render(state, ui) {
    ui = ui || {};
    var screen = ui.screen || state.screen;
    var body = screen === 'title' ? titleScreen(state)
      : screen === 'end' ? endScreen(state)
      : tableScreen(state, ui);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800" role="img" ' +
      'aria-label="Panel Panic card duel">' + Art.defs() + body + '</svg>';
  }

  var api = { render: render, wrap: wrap };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.render = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
