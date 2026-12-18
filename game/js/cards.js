/* PANEL PANIC! — card catalogue.
   Every card belongs to one of four comic "suits". Playing two cards of the
   same suit in a row triggers an INK LINK bonus; playing three different
   suits in one turn triggers a PANEL BURST. All names and art are original. */
(function (root) {
  'use strict';

  var SUITS = {
    pow:   { id: 'pow',   name: 'POW',   color: '#e63946', dark: '#8f1d2c', sfx: 'POW!' },
    zip:   { id: 'zip',   name: 'ZIP',   color: '#f4a900', dark: '#9a6800', sfx: 'THWIP!' },
    guard: { id: 'guard', name: 'GUARD', color: '#0096a6', dark: '#005f6b', sfx: 'CLANG!' },
    ink:   { id: 'ink',   name: 'INK',   color: '#7b2d8b', dark: '#4a1857', sfx: 'SPLAT!' }
  };

  /* kind: strike | pierce | drain | guard | heal | draw | ink | surge */
  var CARDS = [
    { id: 'jab',        name: 'Panel Jab',      suit: 'pow',   cost: 1, power: 4, kind: 'strike', lines: ['Deal 4 damage.'] },
    { id: 'uppercut',   name: 'Splash Uppercut',suit: 'pow',   cost: 2, power: 7, kind: 'strike', lines: ['Deal 7 damage.'] },
    { id: 'finisher',   name: 'Final-Page Fist',suit: 'pow',   cost: 3, power: 11, kind: 'strike', lines: ['Deal 11 damage.', 'The last panel hurts.'] },
    { id: 'speedline',  name: 'Speedline Dash', suit: 'zip',   cost: 1, power: 3, kind: 'strike', lines: ['Deal 3 damage.', 'Draw 1 card.'], draw: 1 },
    { id: 'ricochet',   name: 'Ricochet Panel', suit: 'zip',   cost: 2, power: 5, kind: 'pierce', lines: ['Deal 5 damage.', 'Ignores shield.'] },
    { id: 'doublepage', name: 'Double-Page Spread', suit: 'zip', cost: 2, power: 2, kind: 'draw', lines: ['Draw 2 cards.'] },
    { id: 'bubble',     name: 'Speech Bubble',  suit: 'guard', cost: 1, power: 5, kind: 'guard',  lines: ['Gain 5 shield.'] },
    { id: 'gutter',     name: 'Gutter Wall',    suit: 'guard', cost: 2, power: 9, kind: 'guard',  lines: ['Gain 9 shield.'] },
    { id: 'retcon',     name: 'Retcon!',        suit: 'guard', cost: 2, power: 6, kind: 'heal',   lines: ['Heal 6 HP.', 'It never happened.'] },
    { id: 'inkwell',    name: 'Inkwell Dip',    suit: 'ink',   cost: 0, power: 1, kind: 'ink',    lines: ['Gain 1 ink.'] },
    { id: 'splat',      name: 'Ink Splat',      suit: 'ink',   cost: 2, power: 6, kind: 'drain',  lines: ['Deal 6 damage.', 'Heal 3 HP.'] },
    { id: 'cliffhanger',name: 'Cliffhanger',    suit: 'ink',   cost: 3, power: 8, kind: 'surge',  lines: ['Deal 8 damage.', 'Draw 1 card.'], draw: 1 }
  ];

  var BY_ID = {};
  CARDS.forEach(function (c) { BY_ID[c.id] = c; });

  /* One 26-card deck recipe, shared by both duelists. */
  var DECK_RECIPE = [
    'jab', 'jab', 'jab', 'uppercut', 'uppercut', 'finisher',
    'speedline', 'speedline', 'speedline', 'ricochet', 'ricochet', 'doublepage', 'doublepage',
    'bubble', 'bubble', 'bubble', 'gutter', 'gutter', 'retcon', 'retcon',
    'inkwell', 'inkwell', 'splat', 'splat', 'cliffhanger', 'cliffhanger'
  ];

  var api = { SUITS: SUITS, CARDS: CARDS, BY_ID: BY_ID, DECK_RECIPE: DECK_RECIPE };
  root.PanelPanic = root.PanelPanic || {};
  root.PanelPanic.cards = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
