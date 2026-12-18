// Alchemist's Hand — brew 1–3 same-element ingredient cards into damage.
// Damage = (sum of power) × (cards in combo); beating Morvane's ward adds
// +50%. Morvane brews his best combo back every turn. First to 0 HP loses.
import { INGREDIENTS, ELEMENT_ICON, BEATS, START_HP, HAND_SIZE, MAX_COMBO, MORVANE_MAX_COMBO, WARD_BONUS } from './config.js';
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
const dealtDamage = cards =>
  Math.round(comboDamage(cards) * (beatsWard(cards) ? WARD_BONUS : 1));

let P = { hp: START_HP, hand: draw(HAND_SIZE) };
let E = { hp: START_HP, hand: draw(HAND_SIZE) };
let sel = new Set(), over = false, turn = 1, busy = false;
let ward = ['fire', 'water', 'earth', 'air'][Math.floor(rnd() * 4)];
let bestHit = 0, totalDealt = 0;

function cardEl(c, cls, fn) {
  const d = document.createElement('div');
  d.className = 'card ' + c.el + ' ' + cls;
  d.innerHTML = `<div class="pow">${c.pow}</div><div class="art">${c.art}</div>` +
    `<div class="nm">${c.nm}</div><div class="el">${ELEMENT_ICON[c.el]} ${c.el.toUpperCase()}</div>`;
  if (fn) d.onclick = fn;
  return d;
}

function render(message) {
  $('ehp').textContent = Math.max(0, E.hp);
  $('php').textContent = Math.max(0, P.hp);
  $('ehpbar').style.width = Math.max(0, E.hp / START_HP * 100) + '%';
  $('phpbar').style.width = Math.max(0, P.hp / START_HP * 100) + '%';
  $('einfo').textContent = `Turn ${turn} · Morvane brews after you · first to 0 HP loses`;
  $('ebacks').innerHTML = E.hand.map(() => '<div class="back"></div>').join('');
  $('wardel').textContent = `${ELEMENT_ICON[ward]} ${ward.toUpperCase()}`;
  const breaker = Object.keys(BEATS).find(el => BEATS[el] === ward);
  $('wardhint').textContent = `brew ${ELEMENT_ICON[breaker]} ${breaker} for +50%`;
  const chosen = [...sel].map(i => P.hand[i]);
  $('combo').innerHTML = '';
  chosen.forEach(c => $('combo').appendChild(cardEl(c, '')));
  if (message !== undefined) $('brew').innerHTML = message;
  else if (chosen.length) {
    $('brew').innerHTML = `Brewing ${chosen.length}× ${chosen[0].el}: ` +
      `<b>${dealtDamage(chosen)} damage</b> to Morvane` +
      (beatsWard(chosen) ? ' — ward broken, +50%! ✨' : '');
  } else $('brew').textContent = 'Select ingredients of one element…';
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
    ? `Morvane's cauldron cracks on turn ${turn}. Best single brew: ${bestHit} damage, ${totalDealt} dealt in all. The Philosopher's Recipe is yours.`
    : `Morvane cackles over your smoking boots on turn ${turn}. You dealt ${totalDealt} damage — brew triples and break his ward next time.`;
  win ? sfx.win() : sfx.lose();
  return true;
}

function refill(side) { while (side.hand.length < HAND_SIZE) side.hand.push(...draw(1)); }

function morvaneBrews() {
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
  const dmg = comboDamage(best);
  P.hp -= dmg;
  best.forEach(c => E.hand.splice(E.hand.indexOf(c), 1));
  refill(E);
  ward = ['fire', 'water', 'earth', 'air'][Math.floor(rnd() * 4)];
  turn++;
  busy = false;
  sfx.hurt();
  render(`Morvane brews ${best.length}× ${best[0].el} — <b>${dmg} damage</b> to you! ` +
    `New ward: ${ELEMENT_ICON[ward]} ${ward}.`);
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
  const dmg = dealtDamage(chosen), broke = beatsWard(chosen);
  E.hp -= dmg; bestHit = Math.max(bestHit, dmg); totalDealt += dmg;
  [...sel].sort((a, b) => b - a).forEach(i => P.hand.splice(i, 1));
  sel.clear(); refill(P);
  sfx.brew(chosen.length === 3); if (broke) setTimeout(() => sfx.ward(), 180);
  afterPlayer(`You brew ${chosen.length}× ${chosen[0].el} — <b>${dmg} damage</b> to Morvane!` +
    (broke ? ' Ward broken! ✨' : ''));
};

$('discard').onclick = () => {
  if (over || busy) return;
  const n = sel.size || 1;
  [...sel].sort((a, b) => b - a).forEach(i => P.hand.splice(i, 1));
  sel.clear(); P.hand.push(...draw(n));
  afterPlayer('You toss ingredients and draw fresh — Morvane brews!');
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
  P.hand = [
    { nm: 'Kraken Ink', art: '🦑', el: 'water', pow: 5 },
    { nm: 'Frost Petal', art: '❄️', el: 'water', pow: 4 },
    { nm: 'Moonwater', art: '🌙', el: 'water', pow: 3 },
    { nm: 'Dragon Scale', art: '🐉', el: 'fire', pow: 5 },
    { nm: 'Mushroom Cap', art: '🍄', el: 'earth', pow: 4 },
    { nm: 'Cloud Silk', art: '☁️', el: 'air', pow: 3 },
    { nm: 'Sulfur Chunk', art: '🪨', el: 'fire', pow: 2 },
  ];
  ward = 'fire'; turn = 7; E.hp = 14; P.hp = 19;
  sel = new Set([0, 1, 2]);
} else if (shot === 'cover' || shot === 'end') {
  P.hand = [
    { nm: 'Dragon Scale', art: '🐉', el: 'fire', pow: 5 },
    { nm: 'Phoenix Feather', art: '🪶', el: 'fire', pow: 4 },
    { nm: 'Ember Pepper', art: '🌶️', el: 'fire', pow: 3 },
    { nm: 'Moonwater', art: '🌙', el: 'water', pow: 3 },
    { nm: 'Stone Heart', art: '💎', el: 'earth', pow: 5 },
    { nm: 'Zephyr Wing', art: '🦋', el: 'air', pow: 5 },
    { nm: 'Frost Petal', art: '❄️', el: 'water', pow: 4 },
  ];
  ward = 'earth'; turn = 4; E.hp = 27; P.hp = 31;
  sel = new Set([0, 1, 2]);
  if (shot === 'end') { E.hp = 0; bestHit = 54; totalDealt = 67; }
}
$('start').onclick = () => { $('title').style.display = 'none'; sfx.pick(2); };
render();
if (shot === 'end') checkEnd();
