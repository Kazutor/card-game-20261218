// Alchemist's Hand v2 — brew 1–3 same-element ingredient cards into damage.
// Damage = round((sum of power) × cards × ward × chain) + perfect bonus.
// Ward break +50%; rotating elements builds a chain (+25%/level, max +50%);
// a staircase triple (5-4-3) is a Perfect Brew (+10). Morvane brews his
// best pair back, tosses weak hands, and enrages at 35 HP (+5).
// Morvane is a 140 HP boss against your 60 — multipliers are the equaliser.
import {
  INGREDIENTS, ELEMENT_ICON, BEATS, START_HP, HAND_SIZE, MAX_COMBO,
  MORVANE_MAX_COMBO, MORVANE_HP, WARD_BONUS, CHAIN_STEP, CHAIN_MAX, PERFECT_BONUS,
  ENRAGE_HP, RAGE_BONUS,
} from './config.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
let seed = +params.get('seed') || 18;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const $ = id => document.getElementById(id);

const draw = n => Array.from({ length: n }, () => {
  const a = INGREDIENTS[Math.floor(rnd() * INGREDIENTS.length)];
  return { nm: a[0], art: a[1], el: a[2], pow: a[3] };
});
const comboDamage = cards => cards.reduce((s, c) => s + c.pow, 0) * cards.length;
const beatsWard = cards => cards.length && BEATS[cards[0].el] === ward;
const isPerfect = cards => {
  if (cards.length !== 3) return false;
  const p = cards.map(c => c.pow).sort((a, b) => b - a);
  return p[0] - p[1] === 1 && p[1] - p[2] === 1;
};
// The chain this brew would land at: rotating off last turn's element
// climbs one level (capped), repeating it falls back to chain 1.
const chainFor = cards => !cards.length ? chain
  : (lastEl && cards[0].el !== lastEl) ? Math.min(CHAIN_MAX, chain + 1) : 1;
const chainMult = level => 1 + (level - 1) * CHAIN_STEP;
const dealtDamage = cards => Math.round(comboDamage(cards) *
  (beatsWard(cards) ? WARD_BONUS : 1) * chainMult(chainFor(cards))) +
  (isPerfect(cards) ? PERFECT_BONUS : 0);
const equation = cards => {
  const parts = [`(${cards.map(c => c.pow).join('+')})×${cards.length}`];
  if (beatsWard(cards)) parts.push('×1.5 ward');
  const level = chainFor(cards);
  if (level > 1) parts.push(`×${chainMult(level)} chain`);
  if (isPerfect(cards)) parts.push(`+${PERFECT_BONUS} perfect`);
  return parts.join(' ');
};

let P = { hp: START_HP, hand: draw(HAND_SIZE) };
let E = { hp: MORVANE_HP, hand: draw(HAND_SIZE) };
let sel = new Set(), over = false, turn = 1, busy = false;
let ward = ['fire', 'water', 'earth', 'air'][Math.floor(rnd() * 4)];
let chain = 1, lastEl = null;
let bestHit = 0, totalDealt = 0, wardBreaks = 0, maxChain = 1, perfects = 0;

function cardEl(c, cls, fn) {
  const d = document.createElement('div');
  d.className = 'card ' + c.el + (c.pow === 5 ? ' rare' : '') + ' ' + cls;
  d.innerHTML = `<div class="pow">${c.pow}</div>` +
    (c.pow === 5 ? '<div class="rare-tag">★</div>' : '') +
    `<div class="art">${c.art}</div><div class="nm">${c.nm}</div>` +
    `<div class="el">${ELEMENT_ICON[c.el]} ${c.el.toUpperCase()}</div>`;
  if (fn) d.onclick = fn;
  return d;
}

function render(message) {
  const enraged = E.hp <= ENRAGE_HP && E.hp > 0;
  document.body.className = enraged ? 'enraged' : '';
  $('phase').style.display = enraged ? 'inline-block' : 'none';
  $('ehp').textContent = Math.max(0, E.hp);
  $('php').textContent = Math.max(0, P.hp);
  $('ehpbar').style.width = Math.max(0, E.hp / MORVANE_HP * 100) + '%';
  $('phpbar').style.width = Math.max(0, P.hp / START_HP * 100) + '%';
  $('einfo').textContent = `Turn ${turn} · Morvane brews after you · first to 0 HP loses` +
    (enraged ? ' · ENRAGED: his brews hit +5' : '');
  $('ebacks').innerHTML = E.hand.map(() => '<div class="back"></div>').join('');
  $('wardel').textContent = `${ELEMENT_ICON[ward]} ${ward.toUpperCase()}`;
  const breaker = Object.keys(BEATS).find(el => BEATS[el] === ward);
  $('wardhint').textContent = `brew ${ELEMENT_ICON[breaker]} ${breaker} for +50%`;
  const chosen = [...sel].map(i => P.hand[i]);
  const level = chainFor(chosen);
  $('chainel').textContent = `×${level} · +${Math.round((level - 1) * CHAIN_STEP * 100)}%`;
  $('chainhint').textContent = lastEl
    ? `last brew ${ELEMENT_ICON[lastEl]} ${lastEl} — rotate for +25%`
    : 'rotate element: +25% per level';
  $('combo').innerHTML = '';
  chosen.forEach(c => $('combo').appendChild(cardEl(c, '')));
  if (message !== undefined) $('brew').innerHTML = message;
  else if (chosen.length) {
    $('brew').innerHTML = `${equation(chosen)} = <b>${dealtDamage(chosen)} DMG</b>` +
      (beatsWard(chosen) ? ' ✨ ward broken!' : '') +
      (isPerfect(chosen) ? ' 🏅 PERFECT BREW!' : '');
  } else $('brew').textContent = 'Select 1–3 ingredients of one element…';
  $('brewbtn').disabled = !chosen.length || over || busy;
  $('discard').disabled = over || busy;
  $('hand').innerHTML = '';
  P.hand.forEach((c, i) => $('hand').appendChild(
    cardEl(c, sel.has(i) ? 'sel' : '', () => toggle(i))));
}

function toggle(i) {
  if (over || busy) return;
  if (sel.has(i)) { sel.delete(i); sfx.unpick(); }
  else {
    const chosen = [...sel].map(j => P.hand[j]);
    if (chosen.length && chosen[0].el !== P.hand[i].el) sel.clear();
    if (sel.size < MAX_COMBO) { sel.add(i); sfx.pick(sel.size); }
  }
  render();
}

function checkEnd() {
  if (E.hp > 0 && P.hp > 0) return false;
  over = true;
  $('end').style.display = 'flex';
  const win = E.hp <= 0;
  $('etitle').textContent = win ? '🏆 MASTER ALCHEMIST' : '💀 THE BREW WINS';
  $('esub').textContent = win
    ? `Morvane's cauldron cracks on turn ${turn}. The Philosopher's Recipe is yours.`
    : `Morvane cackles over your smoking boots on turn ${turn}. Rotate elements, break his ward, land a perfect staircase.`;
  $('estats').innerHTML = [
    [`${bestHit}`, 'BEST BREW (DMG)'], [`${totalDealt}`, 'TOTAL DAMAGE'],
    [`${wardBreaks}`, 'WARD BREAKS'], [`×${maxChain}`, 'MAX CHAIN'],
    [`${perfects}`, 'PERFECT BREWS'], [`${turn}`, 'TURNS'],
  ].map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('');
  win ? sfx.win() : sfx.lose();
  return true;
}

function refill(side) { while (side.hand.length < HAND_SIZE) side.hand.push(...draw(1)); }

function morvaneBest() {
  const byEl = {};
  E.hand.forEach(c => { (byEl[c.el] = byEl[c.el] || []).push(c); });
  let best = [];
  Object.values(byEl).forEach(group => {
    group.sort((a, b) => b.pow - a.pow);
    for (let n = 1; n <= Math.min(MORVANE_MAX_COMBO, group.length); n++) {
      const cand = group.slice(0, n);
      if (comboDamage(cand) > comboDamage(best)) best = cand;
    }
  });
  return best;
}

function morvaneBrews() {
  let best = morvaneBest(), tossed = false;
  // Morvane is no fool: a weak hand gets tossed once for a fresh draw.
  if (comboDamage(best) < 10) { E.hand = draw(HAND_SIZE); best = morvaneBest(); tossed = true; }
  const enraged = E.hp <= ENRAGE_HP;
  const dmg = comboDamage(best) + (enraged ? RAGE_BONUS : 0);
  P.hp -= dmg;
  best.forEach(c => E.hand.splice(E.hand.indexOf(c), 1));
  refill(E);
  ward = ['fire', 'water', 'earth', 'air'][Math.floor(rnd() * 4)];
  turn++;
  busy = false;
  sfx.hurt();
  render(`${tossed ? 'Morvane tosses a weak hand! ' : ''}` +
    `Morvane brews ${best.length}× ${best[0].el}${enraged ? ' + rage' : ''} — ` +
    `<b>${dmg} DMG</b> to you! New ward: ${ELEMENT_ICON[ward]} ${ward}.`);
  checkEnd();
}

function afterPlayer(message) {
  render(message);
  if (checkEnd()) return;
  busy = true; render(message);
  setTimeout(morvaneBrews, 950);
}

$('brewbtn').onclick = () => {
  if (over || busy || !sel.size) return;
  const chosen = [...sel].map(i => P.hand[i]);
  const dmg = dealtDamage(chosen), broke = beatsWard(chosen), perfect = isPerfect(chosen);
  chain = chainFor(chosen); lastEl = chosen[0].el;
  maxChain = Math.max(maxChain, chain);
  if (broke) wardBreaks++;
  if (perfect) perfects++;
  E.hp -= dmg; bestHit = Math.max(bestHit, dmg); totalDealt += dmg;
  [...sel].sort((a, b) => b - a).forEach(i => P.hand.splice(i, 1));
  sel.clear(); refill(P);
  sfx.brew(chosen.length === 3); if (broke) setTimeout(() => sfx.ward(), 180);
  if (perfect) setTimeout(() => sfx.perfect(), 320);
  afterPlayer(`You brew ${chosen.length}× ${chosen[0].el} — <b>${dmg} DMG</b> to Morvane!` +
    (broke ? ' Ward broken! ✨' : '') + (perfect ? ' 🏅 Perfect brew!' : '') +
    (chain > 1 ? ` Chain ×${chain}!` : ''));
};

$('discard').onclick = () => {
  if (over || busy) return;
  const n = sel.size || 1;
  [...sel].sort((a, b) => b - a).forEach(i => P.hand.splice(i, 1));
  sel.clear(); P.hand.push(...draw(n));
  chain = 1; lastEl = null;
  afterPlayer('You toss ingredients and draw fresh — chain broken, Morvane brews!');
};

document.addEventListener('keydown', e => {
  if (e.key >= '1' && e.key <= '7') toggle(+e.key - 1);
  else if (e.key === 'Enter') $('brewbtn').click();
  else if (e.key === 'd' || e.key === 'D') $('discard').click();
  else if (e.key === 'm' || e.key === 'M') sfx.toggleMute();
  else if (e.key === 'r' || e.key === 'R') location.reload();
});

// Deterministic screenshot states for the dossier (real renders, seeded).
const shot = params.get('shot');
if (!shot || shot === 'start') {
  $('title').style.display = 'flex';
} else if (shot === 'brew') {
  // Turn 8: enraged Morvane (22 HP), chain ×3 water triple breaks his
  // fire ward — (3+2+2)×3 ×1.5 ×1.5 = 47 DMG, the finishing blow.
  P.hand = [
    { nm: 'Moonwater', art: '🌙', el: 'water', pow: 3 },
    { nm: 'River Pearl', art: '🦪', el: 'water', pow: 2 },
    { nm: 'Tidal Shell', art: '🐚', el: 'water', pow: 2 },
    { nm: 'Dragon Scale', art: '🐉', el: 'fire', pow: 5 },
    { nm: 'Mushroom Cap', art: '🍄', el: 'earth', pow: 4 },
    { nm: 'Cloud Silk', art: '☁️', el: 'air', pow: 3 },
    { nm: 'Sulfur Chunk', art: '🪨', el: 'fire', pow: 2 },
  ];
  ward = 'fire'; turn = 8; E.hp = 22; P.hp = 19;
  chain = 2; lastEl = 'earth'; sel = new Set([0, 1, 2]);
} else if (shot === 'cover' || shot === 'end' || shot === 'lose') {
  // Cover, turn 3: fire triple breaks the earth ward on a chain rotation
  // off water — (5+4+2)×3 ×1.5 ward ×1.25 chain = 62 DMG queued.
  P.hand = [
    { nm: 'Dragon Scale', art: '🐉', el: 'fire', pow: 5 },
    { nm: 'Phoenix Feather', art: '🪶', el: 'fire', pow: 4 },
    { nm: 'Sulfur Chunk', art: '🪨', el: 'fire', pow: 2 },
    { nm: 'Moonwater', art: '🌙', el: 'water', pow: 3 },
    { nm: 'Stone Heart', art: '💎', el: 'earth', pow: 5 },
    { nm: 'Zephyr Wing', art: '🦋', el: 'air', pow: 5 },
    { nm: 'Frost Petal', art: '❄️', el: 'water', pow: 4 },
  ];
  ward = 'earth'; turn = 3; E.hp = 104; P.hp = 44;
  chain = 1; lastEl = 'water'; sel = new Set([0, 1, 2]);
  if (shot === 'end') {
    E.hp = 0; P.hp = 23; turn = 6;
    bestHit = 62; totalDealt = 148; wardBreaks = 3; maxChain = 3; perfects = 1;
  }
  if (shot === 'lose') {
    P.hp = 0; E.hp = 17; turn = 7;
    bestHit = 41; totalDealt = 96; wardBreaks = 2; maxChain = 2; perfects = 0;
  }
}
$('start').onclick = () => { $('title').style.display = 'none'; sfx.pick(2); };
render();
if (shot === 'end' || shot === 'lose') checkEnd();
