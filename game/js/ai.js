/* PANEL PANIC! — the rivals' readable brain (shared by all five faces).
   The rival plays an OPEN hand: their plan for next turn is computed with
   the exact function below and shown to the player as a telegraphed
   intent, so every choice they make can be read and countered. Their
   priorities, in order:
   1. Heal when hurt.  2. Pierce a big shield.  3. Guard against a visible
   heavy strike.  4. Otherwise hit as hard as their ink allows, preferring
   same-suit INK LINKs and finishing a three-suit PANEL BURST. */
(function (root) {
  'use strict';

  function scoreCard(card, ctx) {
    var s = 0;
    if (card.kind === 'strike' || card.kind === 'pierce' || card.kind === 'drain' || card.kind === 'surge') {
      s = card.power * 2;
      if (card.kind === 'pierce') s += ctx.foeShield > 4 ? 7 : -2;
      if (card.kind === 'drain') s += ctx.selfHp <= 16 ? 5 : 1;
      if (card.draw) s += 3;
      if (card.power + ctx.bonus >= ctx.foeHp + ctx.foeShield) s += 100; // lethal
    } else if (card.kind === 'heal') {
      s = ctx.selfHp <= 12 ? 26 : (ctx.selfHp <= 20 ? 10 : -6);
    } else if (card.kind === 'guard') {
      s = ctx.foeThreat >= 7 && ctx.selfShield < 5 ? 15 : (ctx.selfShield < 3 ? 6 : -3);
    } else if (card.kind === 'draw') {
      s = ctx.handSize <= 3 ? 11 : 5;
    } else if (card.kind === 'ink') {
      s = 8; // always worth dipping the pen
    }
    if (ctx.lastSuit === card.suit) s += 4;                       // INK LINK
    if (ctx.suitsPlayed.indexOf(card.suit) === -1 && ctx.suitsPlayed.length === 2) s += 6; // burst setup
    s -= card.cost; // mild efficiency tie-break
    return s;
  }

  /* Plan a whole turn from a snapshot. Returns ordered hand indexes plus a
     plain-language intent line for the speech bubble. Pure: no mutation. */
  function planTurn(hand, ink, self, foe) {
    var foeThreat = 0;
    foe.hand.forEach(function (c) {
      if ((c.kind === 'strike' || c.kind === 'surge') && c.power > foeThreat) foeThreat = c.power;
    });
    var remaining = hand.map(function (card, i) { return { card: card, index: i }; });
    var plan = [], suitsPlayed = [], lastSuit = null, inkLeft = ink, guard = 0;
    while (true) {
      var best = null, bestScore = 0;
      remaining.forEach(function (entry) {
        if (entry.card.cost > inkLeft) return;
        var sc = scoreCard(entry.card, {
          selfHp: self.hp, selfShield: self.shield + guard,
          foeHp: foe.hp, foeShield: foe.shield, foeThreat: foeThreat,
          handSize: remaining.length, lastSuit: lastSuit,
          suitsPlayed: suitsPlayed, bonus: lastSuit === entry.card.suit ? 2 : 0
        });
        if (sc > bestScore) { bestScore = sc; best = entry; }
      });
      if (!best) break;
      plan.push(best.index);
      inkLeft -= best.card.cost;
      if (best.card.kind === 'ink') inkLeft += best.card.power;
      if (best.card.kind === 'guard') guard += best.card.power;
      if (suitsPlayed.indexOf(best.card.suit) === -1) suitsPlayed.push(best.card.suit);
      lastSuit = best.card.suit;
      remaining = remaining.filter(function (e) { return e !== best; });
      if (plan.length >= 6) break;
    }
    return { indexes: plan, text: describe(plan.map(function (i) { return hand[i]; })) };
  }

  function describe(cards) {
    if (!cards.length) return 'They are saving their ink…';
    var dmg = 0, shield = 0, heal = 0;
    cards.forEach(function (c) {
      if (c.kind === 'strike' || c.kind === 'pierce' || c.kind === 'drain' || c.kind === 'surge') dmg += c.power;
      if (c.kind === 'guard') shield += c.power;
      if (c.kind === 'heal') heal += c.power;
    });
    var parts = [];
    if (dmg) parts.push('hit you for about ' + dmg);
    if (shield) parts.push('raise ' + shield + ' shield');
    if (heal) parts.push('heal ' + heal);
    if (!parts.length) parts.push('refill their hand');
    return 'Next turn they will ' + parts.join(' and ') + '.';
  }

  var api = { planTurn: planTurn, scoreCard: scoreCard };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.ai = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
