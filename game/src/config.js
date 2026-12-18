// Alchemist's Hand v2 — game data: 20 ingredients, 4 elements, ward cycle,
// chain rotation, perfect-brew staircase and Morvane's enrage phase.
export const INGREDIENTS = [
  ['Ember Pepper', '🌶️', 'fire', 3], ['Dragon Scale', '🐉', 'fire', 5],
  ['Phoenix Feather', '🪶', 'fire', 4], ['Sulfur Chunk', '🪨', 'fire', 2],
  ['Cinder Rose', '🌹', 'fire', 3],
  ['Moonwater', '🌙', 'water', 3], ['Kraken Ink', '🦑', 'water', 5],
  ['Frost Petal', '❄️', 'water', 4], ['River Pearl', '🦪', 'water', 2],
  ['Tidal Shell', '🐚', 'water', 2],
  ['Mandrake Root', '🌱', 'earth', 3], ['Stone Heart', '💎', 'earth', 5],
  ['Mushroom Cap', '🍄', 'earth', 4], ['Amber Resin', '🍯', 'earth', 2],
  ['Thorn Crown', '👑', 'earth', 3],
  ['Storm Feather', '🌩️', 'air', 4], ['Cloud Silk', '☁️', 'air', 3],
  ['Zephyr Wing', '🦋', 'air', 5], ['Mist Vial', '🌫️', 'air', 2],
  ['Gale Ribbon', '🎀', 'air', 3],
];
export const ELEMENT_ICON = { fire: '🔥', water: '💧', earth: '🌿', air: '🌪️' };
// Ward cycle: brewing the element that beats Morvane's ward deals +50%.
export const BEATS = { fire: 'earth', earth: 'air', air: 'water', water: 'fire' };
export const START_HP = 60;
// Morvane is a boss: 140 HP against your 60 — your multipliers are the
// equaliser, and a greedy triple every turn still needs 4–6 brews while
// his pairs land for ~16 a turn. Playtested: greedy wins in 4 turns with
// 9–17 HP left; careless play loses.
export const MORVANE_HP = 140;
export const HAND_SIZE = 7;
export const MAX_COMBO = 3;
// Morvane brews pairs at most — his recipe is incomplete, and the ward
// bonus is the player's edge. That keeps a duel at roughly 5–8 turns.
export const MORVANE_MAX_COMBO = 2;
export const WARD_BONUS = 1.5;
// Chain: rotating to a different element than your last brew builds the
// chain (+25% per level, capped at chain 3 = +50%). Repeating an element
// or discarding resets it — so the ward, the chain and your hand pull in
// three different directions every turn.
export const CHAIN_STEP = 0.25;
export const CHAIN_MAX = 3;
// Perfect brew: a triple whose powers form a staircase (5-4-3, 4-3-2)
// adds a flat +10 on top of every multiplier.
export const PERFECT_BONUS = 10;
// Enrage: at 35 HP or less Morvane's brews gain +5 rage damage.
export const ENRAGE_HP = 35;
export const RAGE_BONUS = 5;
