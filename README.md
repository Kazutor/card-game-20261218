# Alchemist's Hand — brew 3-card element combos for ×3 damage, break Morvane's ward for +50%, 50 HP duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/Kazutor/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/Kazutor/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Three fire cards in the cauldron. Morvane's earth ward is up. That brew
doesn't do 12 damage — it does **54**.

**Alchemist's Hand** is a complete card duel against Morvane the Brewer:
a **7-card hand** of **16 ingredients** across **4 elements** (fire, water,
earth, air), and one rule that makes every turn a maths decision — brew
**1–3 cards of a single element** and the damage is **total power × cards
brewed**, so a pair hits double and a triple hits triple. Each turn
Morvane raises a **ward**; brew the element that beats it
(🔥 > 🌿 > 🌪️ > 💧 > 🔥) for **+50% damage**. He brews his best combo
back every turn (pairs at most — his recipe is incomplete). Both cauldrons
start at **50 HP**; first to 0 cracks.
The cover shot is the whole game in one frame: Dragon Scale 5 + Phoenix
Feather 4 + Ember Pepper 3, tripled and ward-broken, **54 damage** queued.

## How to play

Open `game/index.html` in any desktop browser — no build, no network, no
libraries. Or serve the folder: `npx serve game`.

- **Click cards** (or keys **1–7**) — pick up to 3 of one element; the
  cauldron shows the exact damage before you commit
- **BREW! / Enter** — deal the combo, draw back up to 7, Morvane replies
- **DISCARD & DRAW / D** — toss the selected cards (or 1) for fresh ones,
  at the cost of your turn
- **M** mute · **R** restart · `?seed=N` for a deterministic shuffle

## What's inside

- `game/index.html` + `game/src/` — the whole game: `config.js` (16
  ingredients, ward cycle), `audio.js` (WebAudio synth: bubbling picks,
  brew boom, ward chime, win/lose stings), `main.js` (combo maths, ward
  cycle, Morvane's best-combo AI, keyboard play, seeded shot states)
- `screenshots/` — 4 real renders: the 54-damage cover brew, title screen,
  a water triple breaking a fire ward at 14 HP, the Master Alchemist win
- `main.ts` + `vendor/makefun-game.ts` — hands the game and dossier in
