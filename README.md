# Alchemist's Hand — 3-card combos ×3, ward break +50%, chain rotation +50%, perfect brew +10, 140 HP boss duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/Kazutor/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/Kazutor/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Three fire cards in the cauldron. Morvane's earth ward is up, and last
turn you brewed water. That brew doesn't do 11 damage — the equation bar
reads **(5+4+2)×3 ×1.5 ward ×1.25 chain = 62 DMG**.

**Alchemist's Hand** is a complete card duel against Morvane the Brewer:
a **7-card hand** of **20 ingredients** across **4 elements** (fire, water,
earth, air; power-5 cards are gold-bordered ★ rares), and four stacked
multipliers that make every turn a maths decision:

- **Combo ×cards** — brew **1–3 cards of a single element**; damage is
  total power × cards brewed, so a pair hits double and a triple hits triple
- **Ward break +50%** — each turn Morvane raises a ward; brew the element
  that beats it (🔥 > 🌿 > 🌪️ > 💧 > 🔥) for **×1.5 damage**
- **Chain rotation +25%/level** — brew a *different* element than last
  turn and the chain climbs (×2 = +25%, ×3 = +50% cap); repeat an element
  or discard and it resets. The ward, the chain and your hand pull in
  three different directions every turn
- **Perfect Brew +10** — a triple whose powers form a staircase
  (5-4-3, 4-3-2) adds a flat +10 on top of every multiplier

Morvane brews his best pair back every turn, tosses a weak hand once for a
fresh draw, and **enrages at 35 HP** — his brews gain **+5 rage damage**
and the whole table turns red. Morvane is a boss with **140 HP** against
your **60** — the multipliers are the equaliser, and even a greedy triple
every turn needs 4–6 brews while his pairs land for ~16 a turn
(playtested headless, 3 seeds: greedy wins in 4 turns with 9–17 HP
left, careless play loses). First cauldron to 0 cracks. The win/loss screen grades the duel: best brew, total
damage, ward breaks, max chain, perfect brews, turns.

## How to play

Open `game/index.html` in any desktop browser — no build, no network, no
libraries. Or serve the folder: `npx serve game`.

- **Click cards** (or keys **1–7**) — pick up to 3 of one element; the
  equation bar shows the exact maths before you commit
- **BREW! / Enter** — deal the combo, draw back up to 7, Morvane replies
- **DISCARD & DRAW / D** — toss the selected cards (or 1) for fresh ones,
  at the cost of your turn *and* your chain
- **M** mute · **R** restart · `?seed=N` for a deterministic shuffle

## What's inside

- `game/index.html` + `game/src/` — the whole game: `config.js` (20
  ingredients, ward cycle, chain/perfect/enrage constants), `audio.js`
  (WebAudio synth: bubbling picks, brew boom, ward chime, perfect-brew
  arpeggio, win/lose stings), `main.js` (combo/chain/perfect maths with
  a live equation bar, Morvane's best-combo AI with weak-hand toss and
  enrage phase, keyboard play, seeded shot states, graded end screen)
- `screenshots/` — 4 real renders: the 62-damage cover brew with its
  equation bar, the title screen with its 4 multiplier tiles, an enraged
  Morvane at 22 HP facing a chain-×3 ward break, the Master Alchemist
  win with its 6-stat grade
- `main.ts` + `vendor/makefun-game.ts` — hands the game and dossier in
