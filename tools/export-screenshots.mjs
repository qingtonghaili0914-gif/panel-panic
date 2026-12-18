// Exports the four submission screenshots as real renders of the game.
// Each frame is the exact SVG markup render.js produces for a genuine game
// state reached by playing the engine; ffmpeg rasterises it to PNG.
// Usage: node tools/export-screenshots.mjs
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PP } from './load-game.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'screenshots');
mkdirSync(outDir, { recursive: true });
const { engine, render, ai } = PP;

// A sensible auto-player: reuse the rival's own planner for Pip.
function autoPlayTurn(state) {
  let guard = 0;
  while (!state.winner && guard++ < 8) {
    const plan = ai.planTurn(state.player.hand, state.player.ink,
      { hp: state.player.hp, shield: state.player.shield },
      { hp: state.rival.hp, shield: state.rival.shield, hand: state.rival.hand });
    if (!plan.indexes.length) break;
    if (!engine.playCard(state, state.player, state.rival, plan.indexes[0])) break;
  }
  if (!state.winner) engine.endPlayerTurn(state);
}

function playFullGame(seed, enemyIndex) {
  const state = engine.newGame(seed, enemyIndex);
  state.screen = 'table';
  let guard = 0;
  while (!state.winner && guard++ < 60) autoPlayTurn(state);
  return state;
}

// Mid-duel table frame: both duelists bloodied, full hands, intent showing.
// Baron von Blot (roster #4) fronts the table shot so a newer rival face
// is what judges see first; the defeat frame shows Princess Paste-Up.
function tableState() {
  for (let seed = 1; seed < 400; seed++) {
    const state = engine.newGame(seed, 3);
    state.screen = 'table';
    for (let t = 0; t < 4 && !state.winner; t++) autoPlayTurn(state);
    if (!state.winner && state.turn >= 4 &&
        state.player.hp >= 13 && state.player.hp <= 26 &&
        state.rival.hp >= 11 && state.rival.hp <= 25 &&
        state.player.hand.length >= 5 && state.rival.hand.length >= 4 &&
        state.intent.indexes.length >= 1 && state.lastPlayed) {
      return state;
    }
  }
  throw new Error('no photogenic table state found');
}

function endState(winner, enemyIndex) {
  for (let seed = 1; seed < 2000; seed++) {
    const state = playFullGame(seed, enemyIndex);
    if (state.winner === winner) return state;
  }
  throw new Error('no ' + winner + ' game found');
}

const title = engine.newGame(20261218);
const frames = [
  ['01-title.png', render.render(title, { screen: 'title' })],
  ['02-table.png', render.render(tableState(), { screen: 'table', selected: 1 })],
  ['03-victory.png', render.render(endState('player', 1), { screen: 'end' })],
  ['04-defeat.png', render.render(endState('rival', 4), { screen: 'end' })],
];

for (const [name, svg] of frames) {
  const svgPath = join(tmpdir(), 'panel-panic-' + name.replace('.png', '.svg'));
  writeFileSync(svgPath, svg);
  // Palette-quantise: flat comic colour compresses well under the 256 KiB cap.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', svgPath,
    '-filter_complex', '[0:v]split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=3',
    '-frames:v', '1', join(outDir, name)]);
  console.log('wrote screenshots/' + name);
}
