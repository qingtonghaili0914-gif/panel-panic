# PANEL PANIC! — an open-hand comic card duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/qingtonghaili0914-gif/panel-panic/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/qingtonghaili0914-gif/panel-panic/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game drawn as a living comic book: halftone dot
screens, speed lines, jagged SFX bursts and speech bubbles, all generated as
inline SVG by the game's own code. No images, no fonts, no network — it plays
offline in a desktop browser straight from its files.

You are **Pip Panel**, rookie inker. Across the gutter sits a rotating
rogues' gallery of five original rivals — **Madame Halftone**, Queen of the
Gutter; **Captain Crosshatch**, Terror of the Margin Seas; **Dr. Doodle**,
Mad Margin Scientist; **Baron von Blot**, the Living Inkstain; and
**Princess Paste-Up**, Royalty of the Scrapbook — a new face every issue.
The twist: **both hands are face-up**, and your rival telegraphs their next
turn before you move — their planned cards are tagged `NEXT!` and their
intent is spelled out in the turn panel. Read their move, then out-draw it.

## How to play

- Open `game/index.html` in a desktop browser. That's it — fully offline.
- **Mouse:** click a card to play it, click **END TURN** when done.
- **Keyboard:** `1`–`7` play cards, `Enter` ends the turn, `R` restarts,
  `M` mutes the procedural WebAudio sound effects.
- Each turn your **ink** refills and grows (3 → 6). Cards cost ink; the
  yellow drop is the cost, the starburst is the power.
- Four suits: **POW** (heavy strikes), **ZIP** (fast, draws, pierces shield),
  **GUARD** (shield and healing retcons), **INK** (ink gain, draining splats).
- **INK LINK:** play two cards of the same suit in a row for +2 power.
- **PANEL BURST:** play three different suits in one turn to deal 4 bonus
  damage and draw a card.
- Shield absorbs damage (piercing cards ignore it). First duelist reduced
  to 0 HP loses the issue. The rival moves second and shows their hand,
  so every rival starts with 36 HP to your 30 — the rotating face is
  cosmetic; deck, HP and brain never change.

The rivals' shared brain is deliberately readable: it heals when hurt,
pierces big shields, guards against your visible heavy strikes, and
otherwise hits as hard as its ink allows, chasing INK LINKs and PANEL
BURSTs. Because the plan is telegraphed, every loss is a panel you misread.

## Screenshots

Real renders of the game's own SVG output, exported from genuine game states
reached by playing the engine (`tools/export-screenshots.mjs`):

- `screenshots/01-title.png` — title screen
- `screenshots/02-table.png` — mid-duel table, both hands face-up, intent tagged
- `screenshots/03-victory.png` — victory screen with issue recap
- `screenshots/04-defeat.png` — defeat screen

## Project layout

```
game/index.html        thin shell: stage, CSS animation, script order
game/js/cards.js       card catalogue, suits, deck recipe
game/js/ai.js          the rivals' readable planner + intent text
game/js/engine.js      pure duel state machine (no DOM) — rules, combos, turns
game/js/art.js         comic art kit: halftones, bursts, hero + 5 rivals, cards
game/js/render.js      state -> full-screen SVG (title / table / end screens)
game/js/audio.js       procedural WebAudio SFX (no audio files)
game/js/main.js        browser shell: input, animation pacing, sound hooks
tools/selftest.mjs     simulated-play test suite (node tools/selftest.mjs)
tools/export-screenshots.mjs  screenshot exporter (SVG -> PNG via ffmpeg)
main.ts                Node 22 entry point: hands game/ + screenshots/ to out/
```

Classic scripts (not ES modules) are used inside `game/` so the game opens
directly from `file://` with no server and no build step.

## Verify it yourself

```sh
node tools/selftest.mjs            # rules, combos, AI, 120 simulated games
node tools/export-screenshots.mjs  # re-render the four screenshots
node main.ts                       # copy the entry into ./out
```

## License

MIT — see `LICENSE`. All characters, card names, art and sounds are original
to this entry.
