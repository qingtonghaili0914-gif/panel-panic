/* PANEL PANIC! — pure duel engine. No DOM, no timers: the browser shell
   (main.js) and the Node self-test both drive this same state machine.
   Rules in one breath: both hands are face-up, the rival telegraphs
   their next turn, ink refills and grows, same-suit chains add +2
   (INK LINK), three different suits in a turn fire a PANEL BURST for 4
   and a card. Five rival faces rotate match to match (art.js roster);
   the face is cosmetic — deck, HP and brain are identical for all. */
(function (root) {
  'use strict';
  var Cards = root.PanelPanic.cards;
  var AI = root.PanelPanic.ai;

  var MAX_HP = 30, HAND_LIMIT = 7, OPENING_HAND = 5, DRAW_PER_TURN = 2;

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffledDeck(rng, owner) {
    var deck = Cards.DECK_RECIPE.map(function (id, i) {
      var base = Cards.BY_ID[id];
      var card = {};
      Object.keys(base).forEach(function (k) { card[k] = base[k]; });
      card.uid = owner + '-' + i + '-' + id;
      return card;
    });
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    return deck;
  }

  function makeDuelist(name, title, deck, maxHp) {
    return { name: name, title: title, hp: maxHp || MAX_HP, maxHp: maxHp || MAX_HP, shield: 0,
             ink: 0, maxInk: 3, hand: [], deck: deck, discard: [] };
  }

  /* Roster lives in art.js (loaded after this file, so look it up at
     call time); fall back to Madame Halftone if art is absent. */
  function rivalIdentity(enemyIndex) {
    var art = root.PanelPanic.art;
    if (art && art.enemyByIndex) {
      var foe = art.enemyByIndex(enemyIndex);
      return { index: art.ENEMIES.indexOf(foe), name: foe.name, title: foe.title };
    }
    return { index: 0, name: 'MADAME HALFTONE', title: 'Queen of the Gutter' };
  }

  function newGame(seed, enemyIndex) {
    var rng = mulberry32(seed == null ? (Math.random() * 1e9) : seed);
    var foe = rivalIdentity(enemyIndex);
    var state = {
      screen: 'title', seed: seed, rng: rng, turn: 1, phase: 'player',
      enemyIndex: foe.index,
      player: makeDuelist('PIP PANEL', 'Rookie Inker', shuffledDeck(rng, 'p')),
      /* The rival moves second and shows their hand, so they start at 36 HP. */
      rival: makeDuelist(foe.name, foe.title, shuffledDeck(rng, 'r'), 36),
      lastSuit: null, suitsThisTurn: [], burstFired: false,
      lastPlayed: null, log: 'The duel is drawn!', winner: null,
      stats: { cardsPlayed: 0, damageDealt: 0, links: 0, bursts: 0, biggestHit: 0 },
      intent: { indexes: [], text: '' }, events: []
    };
    draw(state, state.player, OPENING_HAND);
    draw(state, state.rival, OPENING_HAND);
    startTurn(state, state.player);
    refreshIntent(state);
    return state;
  }

  function inkForTurn(turn) { return Math.min(6, 3 + Math.floor((turn - 1) / 2)); }

  function draw(state, who, n) {
    var drawn = [];
    for (var i = 0; i < n; i++) {
      if (who.hand.length >= HAND_LIMIT) break;
      if (!who.deck.length) { // reshuffle the discard pile, comic-book style
        who.deck = who.discard; who.discard = [];
        for (var k = who.deck.length - 1; k > 0; k--) {
          var j = Math.floor(state.rng() * (k + 1));
          var t = who.deck[k]; who.deck[k] = who.deck[j]; who.deck[j] = t;
        }
        if (!who.deck.length) break;
      }
      var card = who.deck.pop();
      who.hand.push(card); drawn.push(card);
    }
    return drawn;
  }

  function startTurn(state, who) {
    who.maxInk = inkForTurn(state.turn);
    who.ink = who.maxInk;
    state.lastSuit = null; state.suitsThisTurn = []; state.burstFired = false;
  }

  function refreshIntent(state) {
    state.intent = AI.planTurn(state.rival.hand, inkForTurn(state.turn + 1),
      { hp: state.rival.hp, shield: state.rival.shield },
      { hp: state.player.hp, shield: state.player.shield, hand: state.player.hand });
  }

  function dealDamage(state, attacker, defender, amount, pierce) {
    var blocked = 0;
    if (!pierce && defender.shield > 0) {
      blocked = Math.min(defender.shield, amount);
      defender.shield -= blocked; amount -= blocked;
    }
    defender.hp = Math.max(0, defender.hp - amount);
    if (attacker === state.player) {
      state.stats.damageDealt += amount + blocked;
      if (amount + blocked > state.stats.biggestHit) state.stats.biggestHit = amount + blocked;
    }
    return { hpDamage: amount, blocked: blocked };
  }

  /* Play hand[index] for `who` against `foe`. Returns an event describing
     what happened (for animation/sound), or null if the play is illegal. */
  function playCard(state, who, foe, index) {
    if (state.winner) return null;
    var card = who.hand[index];
    if (!card || card.cost > who.ink) return null;
    who.hand.splice(index, 1);
    who.ink -= card.cost;
    who.discard.push(card);

    var linked = state.lastSuit === card.suit;
    var bonus = linked ? 2 : 0;
    if (linked && who === state.player) state.stats.links++;
    if (state.suitsThisTurn.indexOf(card.suit) === -1) state.suitsThisTurn.push(card.suit);
    state.lastSuit = card.suit;
    state.lastPlayed = { card: card, by: who === state.player ? 'player' : 'rival' };
    if (who === state.player) state.stats.cardsPlayed++;

    var ev = { card: card, by: who === state.player ? 'player' : 'rival',
               linked: linked, damage: 0, blocked: 0, healed: 0, shield: 0, burst: false };
    var power = card.power + bonus;
    if (card.kind === 'strike' || card.kind === 'pierce' || card.kind === 'drain' || card.kind === 'surge') {
      var r = dealDamage(state, who, foe, power, card.kind === 'pierce');
      ev.damage = r.hpDamage; ev.blocked = r.blocked;
      if (card.kind === 'drain') {
        var heal = Math.min(3 + (linked ? 1 : 0), who.maxHp - who.hp);
        who.hp += heal; ev.healed = heal;
      }
    } else if (card.kind === 'guard') {
      who.shield += power; ev.shield = power;
    } else if (card.kind === 'heal') {
      ev.healed = Math.min(power, who.maxHp - who.hp); who.hp += ev.healed;
    } else if (card.kind === 'ink') {
      who.ink += card.power;
    }
    if (card.kind === 'draw') draw(state, who, card.power);
    if (card.draw) draw(state, who, card.draw);

    /* PANEL BURST: third different suit this turn. */
    if (!state.burstFired && state.suitsThisTurn.length >= 3 && foe.hp > 0) {
      state.burstFired = true; ev.burst = true;
      var b = dealDamage(state, who, foe, 4, false);
      ev.damage += b.hpDamage; ev.blocked += b.blocked;
      draw(state, who, 1);
      if (who === state.player) state.stats.bursts++;
    }

    state.log = describePlay(who, card, ev);
    if (foe.hp <= 0) { state.winner = who === state.player ? 'player' : 'rival'; state.screen = 'end'; }
    state.events.push(ev);
    return ev;
  }

  function describePlay(who, card, ev) {
    var s = who.name + ' plays ' + card.name + '!';
    if (ev.linked) s += ' INK LINK +2!';
    if (ev.damage) s += ' ' + ev.damage + ' damage' + (ev.blocked ? ' (' + ev.blocked + ' blocked)' : '') + '.';
    else if (ev.blocked) s += ' Fully blocked!';
    if (ev.shield) s += ' +' + ev.shield + ' shield.';
    if (ev.healed) s += ' Heals ' + ev.healed + '.';
    if (ev.burst) s += ' PANEL BURST! +4 and a card!';
    return s;
  }

  function endPlayerTurn(state) {
    if (state.winner || state.phase !== 'player') return [];
    state.phase = 'rival';
    startTurn(state, state.rival);
    draw(state, state.rival, DRAW_PER_TURN);
    /* They follow the telegraphed plan, re-planning only because they drew. */
    var events = [];
    var guard = 0;
    while (!state.winner && guard++ < 8) {
      var plan = AI.planTurn(state.rival.hand, state.rival.ink,
        { hp: state.rival.hp, shield: state.rival.shield },
        { hp: state.player.hp, shield: state.player.shield, hand: state.player.hand });
      if (!plan.indexes.length) break;
      var ev = playCard(state, state.rival, state.player, plan.indexes[0]);
      if (!ev) break;
      events.push(ev);
    }
    if (!state.winner) {
      state.turn++;
      state.phase = 'player';
      startTurn(state, state.player);
      draw(state, state.player, DRAW_PER_TURN);
      refreshIntent(state);
      state.log = 'Your move, Pip! ' + state.intent.text;
    }
    return events;
  }

  var api = { newGame: newGame, playCard: playCard, endPlayerTurn: endPlayerTurn,
              draw: draw, inkForTurn: inkForTurn, refreshIntent: refreshIntent,
              MAX_HP: MAX_HP, HAND_LIMIT: HAND_LIMIT };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.engine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
