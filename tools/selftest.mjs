// PANEL PANIC! self-test: simulated play, combo rules, AI legality,
// render coverage and offline purity. Run: node tools/selftest.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PP } from './load-game.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { engine, render, ai, cards, art } = PP;
let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('FAIL  ' + name); }
}

/* --- catalogue sanity --- */
check('12 original cards, 4 suits', cards.CARDS.length === 12 && Object.keys(cards.SUITS).length === 4);
check('deck recipe is 26 known cards', cards.DECK_RECIPE.length === 26 &&
  cards.DECK_RECIPE.every(id => cards.BY_ID[id]));

/* --- opening state --- */
let s = engine.newGame(42);
check('opening hands of 5, HP 30 vs her 36', s.player.hand.length === 5 && s.rival.hand.length === 5 &&
  s.player.hp === 30 && s.rival.hp === 36);
check('intent telegraphed from turn 1', typeof s.intent.text === 'string' && s.intent.text.length > 5);
check('ink grows 3 -> 6', engine.inkForTurn(1) === 3 && engine.inkForTurn(9) === 6);

/* --- illegal plays rejected --- */
s = engine.newGame(7);
s.player.ink = 0;
const pricey = s.player.hand.findIndex(c => c.cost > 0);
check('cannot play a card without ink', pricey === -1 || engine.playCard(s, s.player, s.rival, pricey) === null);

/* --- INK LINK and PANEL BURST, forced hands --- */
s = engine.newGame(11);
s.screen = 'table';
const mk = id => ({ ...cards.BY_ID[id], uid: 'test-' + id + Math.random() });
s.player.hand = [mk('jab'), mk('uppercut'), mk('speedline'), mk('bubble')];
s.player.ink = 9; s.rival.hp = 30; s.rival.shield = 0;
let ev = engine.playCard(s, s.player, s.rival, 0); // jab 4
check('plain strike deals printed power', ev.damage === 4 && s.rival.hp === 26);
ev = engine.playCard(s, s.player, s.rival, 0); // uppercut, linked +2 = 9
check('INK LINK adds +2', ev.linked && ev.damage === 9 && s.rival.hp === 17);
ev = engine.playCard(s, s.player, s.rival, 0); // speedline (zip) 3, draw 1
check('zip strike + draw', ev.damage === 3);
ev = engine.playCard(s, s.player, s.rival, 0); // bubble (guard) = 3rd suit -> burst 4
check('PANEL BURST fires on 3rd suit', ev.burst && s.rival.hp === 17 - 3 - 4);

/* --- shield, pierce, heal caps --- */
s = engine.newGame(13);
s.player.hand = [mk('ricochet'), mk('jab')]; s.player.ink = 9;
s.rival.shield = 10; s.rival.hp = 30;
ev = engine.playCard(s, s.player, s.rival, 0);
check('pierce ignores shield', ev.damage === 5 && s.rival.shield === 10);
ev = engine.playCard(s, s.player, s.rival, 0);
check('shield absorbs normal hits', ev.damage === 0 && ev.blocked === 4 && s.rival.shield === 6);
s.player.hand = [mk('retcon')]; s.player.ink = 9; s.player.hp = 29;
ev = engine.playCard(s, s.player, s.rival, 0);
check('heal caps at max HP', s.player.hp === 30 && ev.healed === 1);

/* --- AI: readable, legal, lethal-aware --- */
const plan = ai.planTurn([mk('finisher'), mk('jab')], 3,
  { hp: 30, shield: 0 }, { hp: 10, shield: 0, hand: [] });
check('AI takes the lethal line', plan.indexes[0] === 0);
const healPlan = ai.planTurn([mk('retcon'), mk('jab')], 3,
  { hp: 6, shield: 0 }, { hp: 30, shield: 0, hand: [] });
check('AI heals when hurt', healPlan.indexes[0] === 0);

/* --- full simulated games: always terminate, both outcomes possible --- */
let wins = 0, losses = 0, longest = 0;
for (let seed = 1; seed <= 120; seed++) {
  const g = engine.newGame(seed);
  g.screen = 'table';
  let guard = 0;
  while (!g.winner && guard++ < 80) {
    let inner = 0;
    while (!g.winner && inner++ < 8) {
      const p = ai.planTurn(g.player.hand, g.player.ink,
        { hp: g.player.hp, shield: g.player.shield },
        { hp: g.rival.hp, shield: g.rival.shield, hand: g.rival.hand });
      if (!p.indexes.length) break;
      if (!engine.playCard(g, g.player, g.rival, p.indexes[0])) break;
    }
    if (!g.winner) engine.endPlayerTurn(g);
    if (g.player.hp < 0 || g.rival.hp < 0) break;
  }
  if (g.winner === 'player') wins++;
  else if (g.winner === 'rival') losses++;
  longest = Math.max(longest, g.turn);
  if (g.player.hand.length > engine.HAND_LIMIT || g.rival.hand.length > engine.HAND_LIMIT) {
    check('hand limit respected (seed ' + seed + ')', false);
  }
}
check('120 simulated games all terminate (' + wins + 'W / ' + losses + 'L, longest ' + longest + ' turns)',
  wins + losses === 120 && wins > 0 && losses > 0);

/* --- rendering: every required screen, readable values --- */
s = engine.newGame(20261218);
const title = render.render(s, { screen: 'title' });
check('title screen renders logo + start', title.includes('PANIC!') && title.includes('START DUEL'));
const table = render.render(s, { screen: 'table' });
check('table shows both hands, HP, ink, intent',
  table.includes('MADAME HALFTONE') && table.includes('PIP PANEL') &&
  table.includes('HP 30 / 30') && table.includes('INK') && table.includes('NEXT!'));
check('cards show cost, power, suit, rules',
  /Deal \d+ damage/.test(table) && table.includes('POW') || table.includes('ZIP'));
s.winner = 'player';
check('victory screen renders', render.render(s, { screen: 'end' }).includes('VICTORY!'));
s.winner = 'rival';
check('defeat screen renders', render.render(s, { screen: 'end' }).includes('DEFEAT'));
check('all renders are 1280x800 SVG', [title, table].every(x => x.includes('viewBox="0 0 1280 800"')));

/* --- rival roster: five faces, cosmetic rotation, same balance --- */
check('roster has 5 uniquely named rivals',
  art.ENEMIES.length === 5 && new Set(art.ENEMIES.map(e => e.name)).size === 5);
let rosterOk = true;
art.ENEMIES.forEach((foe, i) => {
  const g = engine.newGame(100 + i, i);
  g.screen = 'table';
  const svg = render.render(g, { screen: 'table' });
  if (g.enemyIndex !== i || g.rival.name !== foe.name || g.rival.title !== foe.title ||
      g.rival.hp !== 36 || g.rival.maxHp !== 36 || !svg.includes(foe.name)) rosterOk = false;
  g.winner = 'rival';
  if (!render.render(g, { screen: 'end' }).includes(foe.name)) rosterOk = false;
  if (!render.render(g, { screen: 'title' }).includes(foe.name)) rosterOk = false;
});
check('every rival renders on title/table/defeat at 36 HP', rosterOk);
check('enemy index wraps both ways',
  engine.newGame(1, 5).enemyIndex === 0 && engine.newGame(1, -1).enemyIndex === 4 &&
  engine.newGame(1).enemyIndex === 0);

/* --- offline purity: no external references anywhere in game/ --- */
function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const gameFiles = walk(join(root, 'game'));
// The SVG xmlns namespace identifier is not a network reference; strip it.
const external = gameFiles.filter(f =>
  /https?:\/\/|src="\/\//.test(readFileSync(f, 'utf8').replaceAll('http://www.w3.org/2000/svg', '')));
check('game/ has zero external references (' + gameFiles.length + ' files)', external.length === 0);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
