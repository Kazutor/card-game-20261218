// Alchemist's Hand — game data: 16 ingredients, 4 elements, ward cycle.
export const INGREDIENTS = [
  ['Ember Pepper', '🌶️', 'fire', 3], ['Dragon Scale', '🐉', 'fire', 5],
  ['Phoenix Feather', '🪶', 'fire', 4], ['Sulfur Chunk', '🪨', 'fire', 2],
  ['Moonwater', '🌙', 'water', 3], ['Kraken Ink', '🦑', 'water', 5],
  ['Frost Petal', '❄️', 'water', 4], ['River Pearl', '🦪', 'water', 2],
  ['Mandrake Root', '🌱', 'earth', 3], ['Stone Heart', '💎', 'earth', 5],
  ['Mushroom Cap', '🍄', 'earth', 4], ['Amber Resin', '🍯', 'earth', 2],
  ['Storm Feather', '🌩️', 'air', 4], ['Cloud Silk', '☁️', 'air', 3],
  ['Zephyr Wing', '🦋', 'air', 5], ['Mist Vial', '🌫️', 'air', 2],
];
export const ELEMENT_ICON = { fire: '🔥', water: '💧', earth: '🌿', air: '🌪️' };
// Ward cycle: brewing the element that beats Morvane's ward deals +50%.
export const BEATS = { fire: 'earth', earth: 'air', air: 'water', water: 'fire' };
export const START_HP = 50;
export const HAND_SIZE = 7;
export const MAX_COMBO = 3;
// Morvane brews pairs at most — his recipe is incomplete, and the ward
// bonus is the player's edge. That keeps a duel at roughly 4–7 turns.
export const MORVANE_MAX_COMBO = 2;
export const WARD_BONUS = 1.5;
