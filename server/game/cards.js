'use strict';

/*
 * FATEBOUND — Card Database
 *
 * Every card has an independently written name, description and effect.
 * Effects are keyed by `effect.id` and implemented in server/game/engine.js
 * (applyCardEffect). No placeholder effects: every entry below is executable.
 *
 * Themes: fantasy, nature, elemental forces, weapons, equipment, creatures,
 * magical energy. Zero religious content.
 */

const ELEMENT = {
  FLAME: 'flame',
  TIDE: 'tide',
  GALE: 'gale',
  STONE: 'stone',
  ARCANE: 'arcane',
  COLORLESS: 'colorless',
};

const TYPE = {
  UNIT: 'unit',
  SPELL: 'spell',
  WEAPON: 'weapon',
  ARMOR: 'armor',
  SHIELD: 'shield',
};

const RARITY = {
  COMMON: 'common',
  UNCOMMON: 'uncommon',
  RARE: 'rare',
  EPIC: 'epic',
};

// Target resolution keywords used by engine effect applicators.
const TARGET = {
  ANY: 'any',            // any player or any unit on the field
  PLAYER: 'player',
  UNIT: 'unit',
  ENEMY_UNIT: 'enemy_unit',
  OWN_UNIT: 'own_unit',
  ANY_UNIT: 'any_unit',
  SELF_PLAYER: 'self_player',
  OPPONENT_PLAYER: 'opponent_player',
};

function card(id, { code, name, type, element, cost, atk, hp, rarity,
                    effect, flavor, trigger, artwork, weapon, armor, shield }) {
  return {
    id, code, name, type, element, cost: cost || 0,
    atk: atk || 0, hp: hp || 0, rarity,
    effect, flavor, trigger, artwork, weapon, armor, shield,
  };
}

// ---------------------------------------------------------------------------
// Card definitions
// ---------------------------------------------------------------------------

const CARDS = [

// ================= FLAME =================

card('flame_01', {
  code: 'FLM-01', name: 'Cinder Fox', type: TYPE.UNIT, element: ELEMENT.FLAME,
  cost: 1, atk: 1, hp: 2, rarity: RARITY.COMMON,
  flavor: 'A small fox whose tail never stops smoldering.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 1, target: TARGET.ANY } },
  artwork: { motif: 'fox', accent: '#ef4444' },
}),

card('flame_02', {
  code: 'FLM-02', name: 'Emberback Boar', type: TYPE.UNIT, element: ELEMENT.FLAME,
  cost: 3, atk: 3, hp: 3, rarity: RARITY.COMMON,
  flavor: 'Its charge leaves scorched earth behind.',
  trigger: null,
  artwork: { motif: 'boar', accent: '#f97316' },
}),

card('flame_03', {
  code: 'FLM-03', name: 'Salamander Squire', type: TYPE.UNIT, element: ELEMENT.FLAME,
  cost: 2, atk: 2, hp: 2, rarity: RARITY.UNCOMMON,
  flavor: 'Sworn to the hearth, not to a throne.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 1, target: TARGET.ENEMY_UNIT } },
  artwork: { motif: 'salamander', accent: '#fb923c' },
}),

card('flame_04', {
  code: 'FLM-04', name: 'Magma Tyrant', type: TYPE.UNIT, element: ELEMENT.FLAME,
  cost: 5, atk: 5, hp: 5, rarity: RARITY.RARE,
  flavor: 'The mountain speaks through him.',
  trigger: { on: 'play', effect: { kind: 'deal_damage_all_units', amount: 2, filter: 'enemy' } },
  artwork: { motif: 'tyrant', accent: '#dc2626', large: true },
}),

card('flame_05', {
  code: 'FLM-05', name: 'Solar Drake', type: TYPE.UNIT, element: ELEMENT.FLAME,
  cost: 6, atk: 5, hp: 7, rarity: RARITY.EPIC,
  flavor: 'Wings of dawn, breath of noon.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 3, target: TARGET.ANY } },
  artwork: { motif: 'drake', accent: '#fbbf24', large: true },
}),

card('flame_06', {
  code: 'FLM-06', name: 'Ember Burst', type: TYPE.SPELL, element: ELEMENT.FLAME,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'A spark becomes a conflagration.',
  effect: { kind: 'deal_damage', amount: 2, target: TARGET.ANY },
  artwork: { motif: 'burst', accent: '#f97316' },
}),

card('flame_07', {
  code: 'FLM-07', name: 'Flame Wave', type: TYPE.SPELL, element: ELEMENT.FLAME,
  cost: 3, rarity: RARITY.UNCOMMON,
  flavor: 'Heat rolls across the field in one sweeping breath.',
  effect: { kind: 'deal_damage_all_units', amount: 2, filter: 'enemy' },
  artwork: { motif: 'wave', accent: '#ef4444' },
}),

card('flame_08', {
  code: 'FLM-08', name: 'Inferno', type: TYPE.SPELL, element: ELEMENT.FLAME,
  cost: 5, rarity: RARITY.RARE,
  flavor: 'Everything burns. Something always survives.',
  effect: { kind: 'inferno', amount: 4, target: TARGET.UNIT },
  artwork: { motif: 'inferno', accent: '#dc2626', large: true },
}),

card('flame_09', {
  code: 'FLM-09', name: 'Firebrand Dagger', type: TYPE.WEAPON, element: ELEMENT.FLAME,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Sharp enough to cut a shadow.',
  weapon: { atk: 1 },
  artwork: { motif: 'dagger', accent: '#ef4444' },
}),

card('flame_10', {
  code: 'FLM-10', name: 'Flamebrand Sword', type: TYPE.WEAPON, element: ELEMENT.FLAME,
  cost: 3, rarity: RARITY.UNCOMMON,
  flavor: 'It sings when drawn from its sheath.',
  weapon: { atk: 3 },
  artwork: { motif: 'sword', accent: '#f97316' },
}),

// ================= TIDE =================

card('tide_01', {
  code: 'TID-01', name: 'River Otter', type: TYPE.UNIT, element: ELEMENT.TIDE,
  cost: 1, atk: 1, hp: 2, rarity: RARITY.COMMON,
  flavor: 'Playful until the current turns serious.',
  trigger: { on: 'play', effect: { kind: 'heal', amount: 1, target: TARGET.SELF_PLAYER } },
  artwork: { motif: 'otter', accent: '#06b6d4' },
}),

card('tide_02', {
  code: 'TID-02', name: 'Mist Wisp', type: TYPE.UNIT, element: ELEMENT.TIDE,
  cost: 2, atk: 2, hp: 2, rarity: RARITY.COMMON,
  flavor: 'Where it drifts, the air grows cool and clear.',
  trigger: { on: 'play', effect: { kind: 'heal', amount: 2, target: TARGET.SELF_PLAYER } },
  artwork: { motif: 'wisp', accent: '#22d3ee' },
}),

card('tide_03', {
  code: 'TID-03', name: 'Tide Siren', type: TYPE.UNIT, element: ELEMENT.TIDE,
  cost: 3, atk: 2, hp: 4, rarity: RARITY.UNCOMMON,
  flavor: 'Her song pulls anchors loose.',
  trigger: { on: 'play', effect: { kind: 'return_to_hand', target: TARGET.ENEMY_UNIT } },
  artwork: { motif: 'siren', accent: '#0891b2' },
}),

card('tide_04', {
  code: 'TID-04', name: 'Leviathan Fry', type: TYPE.UNIT, element: ELEMENT.TIDE,
  cost: 5, atk: 4, hp: 6, rarity: RARITY.RARE,
  flavor: 'Small today. The ocean remembers.',
  trigger: null,
  artwork: { motif: 'leviathan', accent: '#0369a1', large: true },
}),

card('tide_05', {
  code: 'TID-05', name: 'Abyssal Ray', type: TYPE.UNIT, element: ELEMENT.TIDE,
  cost: 4, atk: 3, hp: 5, rarity: RARITY.UNCOMMON,
  flavor: 'Silent wings beneath the waves.',
  trigger: { on: 'play', effect: { kind: 'stun_unit', target: TARGET.ENEMY_UNIT } },
  artwork: { motif: 'ray', accent: '#0891b2' },
}),

card('tide_06', {
  code: 'TID-06', name: 'Healing Rain', type: TYPE.SPELL, element: ELEMENT.TIDE,
  cost: 2, rarity: RARITY.COMMON,
  flavor: 'One drop for every wound.',
  effect: { kind: 'heal', amount: 3, target: TARGET.ANY },
  artwork: { motif: 'rain', accent: '#22d3ee' },
}),

card('tide_07', {
  code: 'TID-07', name: 'Tidal Grasp', type: TYPE.SPELL, element: ELEMENT.TIDE,
  cost: 3, rarity: RARITY.UNCOMMON,
  flavor: 'The grip of the deep holds fast.',
  effect: { kind: 'deal_damage', amount: 1, target: TARGET.ENEMY_UNIT, stun: true },
  artwork: { motif: 'grasp', accent: '#06b6d4' },
}),

card('tide_08', {
  code: 'TID-08', name: 'Monsoon', type: TYPE.SPELL, element: ELEMENT.TIDE,
  cost: 5, rarity: RARITY.RARE,
  flavor: 'Even the tallest castle is only sand to the sea.',
  effect: { kind: 'return_all_enemy_units' },
  artwork: { motif: 'monsoon', accent: '#0369a1', large: true },
}),

card('tide_09', {
  code: 'TID-09', name: 'Tide Edge Blade', type: TYPE.WEAPON, element: ELEMENT.TIDE,
  cost: 2, rarity: RARITY.UNCOMMON,
  flavor: 'Water shaped to an edge that never dulls.',
  weapon: { atk: 2, onKillHeal: 1 },
  artwork: { motif: 'blade', accent: '#06b6d4' },
}),

// ================= GALE =================

card('gale_01', {
  code: 'GAL-01', name: 'Wind Scout', type: TYPE.UNIT, element: ELEMENT.GALE,
  cost: 1, atk: 1, hp: 1, rarity: RARITY.COMMON,
  flavor: 'She sees the storm before it forms.',
  trigger: { on: 'play', effect: { kind: 'stun_unit', target: TARGET.ENEMY_UNIT } },
  artwork: { motif: 'scout', accent: '#a5f3fc' },
}),

card('gale_02', {
  code: 'GAL-02', name: 'Zephyr Dancer', type: TYPE.UNIT, element: ELEMENT.GALE,
  cost: 2, atk: 2, hp: 2, rarity: RARITY.COMMON,
  flavor: 'Every step is a pirouette on the wind.',
  trigger: { on: 'play', effect: { kind: 'draw', amount: 1 } },
  artwork: { motif: 'dancer', accent: '#67e8f9' },
}),

card('gale_03', {
  code: 'GAL-03', name: 'Storm Hawk', type: TYPE.UNIT, element: ELEMENT.GALE,
  cost: 3, atk: 3, hp: 3, rarity: RARITY.UNCOMMON,
  flavor: 'It nests in thunderheads.',
  trigger: null,
  artwork: { motif: 'hawk', accent: '#38bdf8' },
}),

card('gale_04', {
  code: 'GAL-04', name: 'Sky Galleon', type: TYPE.UNIT, element: ELEMENT.GALE,
  cost: 5, atk: 4, hp: 5, rarity: RARITY.RARE,
  flavor: 'A flying fortress with a crew of one.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 2, target: TARGET.ANY_UNIT } },
  artwork: { motif: 'galleon', accent: '#7dd3fc', large: true },
}),

card('gale_05', {
  code: 'GAL-05', name: 'Gale Drake', type: TYPE.UNIT, element: ELEMENT.GALE,
  cost: 6, atk: 5, hp: 6, rarity: RARITY.EPIC,
  flavor: 'The wind wears scales.',
  trigger: { on: 'play', effect: { kind: 'draw', amount: 2 } },
  artwork: { motif: 'drake', accent: '#38bdf8', large: true },
}),

card('gale_06', {
  code: 'GAL-06', name: 'Gale Strike', type: TYPE.SPELL, element: ELEMENT.GALE,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Hit fast, then ask questions.',
  effect: { kind: 'deal_damage', amount: 1, target: TARGET.OPPONENT_PLAYER, draw: 1 },
  artwork: { motif: 'strike', accent: '#a5f3fc' },
}),

card('gale_07', {
  code: 'GAL-07', name: 'Swift Wind', type: TYPE.SPELL, element: ELEMENT.GALE,
  cost: 2, rarity: RARITY.UNCOMMON,
  flavor: 'A sudden gust at exactly the right moment.',
  effect: { kind: 'buff_unit_temp', target: TARGET.OWN_UNIT, atk: 2, hp: 0 },
  artwork: { motif: 'wind', accent: '#67e8f9' },
}),

card('gale_08', {
  code: 'GAL-08', name: 'Thunderclap', type: TYPE.SPELL, element: ELEMENT.GALE,
  cost: 4, rarity: RARITY.RARE,
  flavor: 'The sky cracks open.',
  effect: { kind: 'deal_damage_all', amount: 2 },
  artwork: { motif: 'thunder', accent: '#38bdf8', large: true },
}),

card('gale_09', {
  code: 'GAL-09', name: 'Storm Edge', type: TYPE.WEAPON, element: ELEMENT.GALE,
  cost: 3, rarity: RARITY.RARE,
  flavor: 'Lightning forged into steel.',
  weapon: { atk: 2 },
  artwork: { motif: 'sword', accent: '#22d3ee' },
}),

// ================= STONE =================

card('stone_01', {
  code: 'STN-01', name: 'Rock Crab', type: TYPE.UNIT, element: ELEMENT.STONE,
  cost: 1, atk: 0, hp: 4, rarity: RARITY.COMMON,
  flavor: 'Hard shell, softer heart.',
  trigger: null,
  artwork: { motif: 'crab', accent: '#94a3b8' },
}),

card('stone_02', {
  code: 'STN-02', name: 'Stone Sentinel', type: TYPE.UNIT, element: ELEMENT.STONE,
  cost: 3, atk: 2, hp: 5, rarity: RARITY.COMMON,
  flavor: 'It has stood here longer than the road.',
  trigger: { on: 'play', effect: { kind: 'armor_unit_temp', amount: 1 } },
  artwork: { motif: 'sentinel', accent: '#64748b' },
}),

card('stone_03', {
  code: 'STN-03', name: 'Earthshaker', type: TYPE.UNIT, element: ELEMENT.STONE,
  cost: 4, atk: 3, hp: 4, rarity: RARITY.UNCOMMON,
  flavor: 'One stomp, and the field trembles.',
  trigger: { on: 'play', effect: { kind: 'deal_damage_all_units', amount: 1, filter: 'all' } },
  artwork: { motif: 'earthshaker', accent: '#475569' },
}),

card('stone_04', {
  code: 'STN-04', name: 'Iron Golem', type: TYPE.UNIT, element: ELEMENT.STONE,
  cost: 5, atk: 4, hp: 8, rarity: RARITY.RARE,
  flavor: 'Forged in the deep ore, awakened by a word.',
  trigger: null,
  artwork: { motif: 'golem', accent: '#334155', large: true },
}),

card('stone_05', {
  code: 'STN-05', name: 'Mountain Lord', type: TYPE.UNIT, element: ELEMENT.STONE,
  cost: 6, atk: 6, hp: 8, rarity: RARITY.EPIC,
  flavor: 'The peak decides who may pass.',
  trigger: { on: 'play', effect: { kind: 'heal', amount: 3, target: TARGET.SELF_PLAYER } },
  artwork: { motif: 'lord', accent: '#475569', large: true },
}),

card('stone_06', {
  code: 'STN-06', name: 'Earth Shard', type: TYPE.SPELL, element: ELEMENT.STONE,
  cost: 2, rarity: RARITY.COMMON,
  flavor: 'A shard thrown from the bedrock itself.',
  effect: { kind: 'deal_damage', amount: 2, target: TARGET.UNIT },
  artwork: { motif: 'shard', accent: '#94a3b8' },
}),

card('stone_07', {
  code: 'STN-07', name: 'Stone Skin', type: TYPE.SPELL, element: ELEMENT.STONE,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Soft flesh becomes harder than rock.',
  effect: { kind: 'armor_unit_temp', amount: 2 },
  artwork: { motif: 'skin', accent: '#64748b' },
}),

card('stone_08', {
  code: 'STN-08', name: 'Quake', type: TYPE.SPELL, element: ELEMENT.STONE,
  cost: 4, rarity: RARITY.RARE,
  flavor: 'Nothing stands when the ground refuses to hold.',
  effect: { kind: 'deal_damage_all_units', amount: 2, filter: 'all' },
  artwork: { motif: 'quake', accent: '#475569', large: true },
}),

card('stone_09', {
  code: 'STN-09', name: 'Rockbreaker Mace', type: TYPE.WEAPON, element: ELEMENT.STONE,
  cost: 4, rarity: RARITY.RARE,
  flavor: 'It broke the mountain before it broke the shield.',
  weapon: { atk: 4 },
  artwork: { motif: 'mace', accent: '#64748b' },
}),

card('stone_10', {
  code: 'STN-10', name: 'Hide Armor', type: TYPE.ARMOR, element: ELEMENT.COLORLESS,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Thick hide, thicker nerves.',
  armor: { reduction: 1, durability: 2 },
  artwork: { motif: 'armor', accent: '#94a3b8' },
}),

card('stone_11', {
  code: 'STN-11', name: 'Scale Mail', type: TYPE.ARMOR, element: ELEMENT.STONE,
  cost: 3, rarity: RARITY.UNCOMMON,
  flavor: 'Every scale turned away a blade.',
  armor: { reduction: 2, durability: 3 },
  artwork: { motif: 'armor', accent: '#475569' },
}),

card('stone_12', {
  code: 'STN-12', name: 'Plate Armor', type: TYPE.ARMOR, element: ELEMENT.STONE,
  cost: 5, rarity: RARITY.RARE,
  flavor: 'Walk into the storm and stay dry.',
  armor: { reduction: 3, durability: 2 },
  artwork: { motif: 'armor', accent: '#334155' },
}),

// ================= ARCANE =================

card('arcane_01', {
  code: 'ARA-01', name: 'Wisplight', type: TYPE.UNIT, element: ELEMENT.ARCANE,
  cost: 1, atk: 1, hp: 1, rarity: RARITY.COMMON,
  flavor: 'A curious light with no body to cast a shadow.',
  trigger: { on: 'play', effect: { kind: 'gain_temp_mana', amount: 1 } },
  artwork: { motif: 'wisp', accent: '#c084fc' },
}),

card('arcane_02', {
  code: 'ARA-02', name: 'Arcane Familiar', type: TYPE.UNIT, element: ELEMENT.ARCANE,
  cost: 2, atk: 2, hp: 2, rarity: RARITY.COMMON,
  flavor: 'It fetches more than just sticks.',
  trigger: { on: 'play', effect: { kind: 'gain_temp_mana', amount: 1 } },
  artwork: { motif: 'cat', accent: '#a78bfa' },
}),

card('arcane_03', {
  code: 'ARA-03', name: 'Mana Serpent', type: TYPE.UNIT, element: ELEMENT.ARCANE,
  cost: 3, atk: 2, hp: 3, rarity: RARITY.UNCOMMON,
  flavor: 'It drinks mana and tastes like storms.',
  trigger: { on: 'play', effect: { kind: 'draw', amount: 2 } },
  artwork: { motif: 'serpent', accent: '#8b5cf6' },
}),

card('arcane_04', {
  code: 'ARA-04', name: 'Spellbinder', type: TYPE.UNIT, element: ELEMENT.ARCANE,
  cost: 4, atk: 3, hp: 4, rarity: RARITY.UNCOMMON,
  flavor: 'It collects spells the way others collect coins.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 3, target: TARGET.ANY_UNIT } },
  artwork: { motif: 'binder', accent: '#7c3aed' },
}),

card('arcane_05', {
  code: 'ARA-05', name: 'Arcane Phoenix', type: TYPE.UNIT, element: ELEMENT.ARCANE,
  cost: 6, atk: 5, hp: 5, rarity: RARITY.EPIC,
  flavor: 'Reborn in a flash of violet fire.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 3, target: TARGET.ANY } },
  artwork: { motif: 'phoenix', accent: '#c084fc', large: true },
}),

card('arcane_06', {
  code: 'ARA-06', name: 'Arcane Bolt', type: TYPE.SPELL, element: ELEMENT.ARCANE,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Clean, sharp, and over before you blink.',
  effect: { kind: 'deal_damage', amount: 2, target: TARGET.ANY },
  artwork: { motif: 'bolt', accent: '#a78bfa' },
}),

card('arcane_07', {
  code: 'ARA-07', name: 'Arcane Meditation', type: TYPE.SPELL, element: ELEMENT.ARCANE,
  cost: 2, rarity: RARITY.COMMON,
  flavor: 'Stillness reveals the next move.',
  effect: { kind: 'draw', amount: 2 },
  artwork: { motif: 'meditation', accent: '#8b5cf6' },
}),

card('arcane_08', {
  code: 'ARA-08', name: 'Prismatic Surge', type: TYPE.SPELL, element: ELEMENT.ARCANE,
  cost: 3, rarity: RARITY.RARE,
  flavor: 'Seven colors strike at once.',
  effect: { kind: 'deal_damage', amount: 3, target: TARGET.ANY, gain_temp_mana: 1 },
  artwork: { motif: 'surge', accent: '#c084fc' },
}),

card('arcane_09', {
  code: 'ARA-09', name: 'Time Dilation', type: TYPE.SPELL, element: ELEMENT.ARCANE,
  cost: 5, rarity: RARITY.EPIC,
  flavor: 'The world takes a breath. You do not.',
  effect: { kind: 'deal_damage_all_units', amount: 3, filter: 'enemy', draw: 2 },
  artwork: { motif: 'dilation', accent: '#7c3aed', large: true },
}),

card('arcane_10', {
  code: 'ARA-10', name: 'Arcane Staff', type: TYPE.WEAPON, element: ELEMENT.ARCANE,
  cost: 3, rarity: RARITY.RARE,
  flavor: 'A conduit for power too volatile to hold.',
  weapon: { atk: 2 },
  artwork: { motif: 'staff', accent: '#a78bfa' },
}),

card('arcane_11', {
  code: 'ARA-11', name: 'Crystal Aegis', type: TYPE.SHIELD, element: ELEMENT.ARCANE,
  cost: 2, rarity: RARITY.UNCOMMON,
  flavor: 'Solidified silence.',
  shield: { charges: 2 },
  artwork: { motif: 'shield', accent: '#8b5cf6' },
}),

// ================= COLORLESS =================

card('color_01', {
  code: 'CLR-01', name: 'Wildkin', type: TYPE.UNIT, element: ELEMENT.COLORLESS,
  cost: 2, atk: 2, hp: 2, rarity: RARITY.COMMON,
  flavor: 'Of the wild, bound to no court.',
  trigger: null,
  artwork: { motif: 'wildkin', accent: '#64748b' },
}),

card('color_02', {
  code: 'CLR-02', name: 'Hill Brute', type: TYPE.UNIT, element: ELEMENT.COLORLESS,
  cost: 4, atk: 4, hp: 4, rarity: RARITY.COMMON,
  flavor: 'Strong. Not subtle. Effective.',
  trigger: null,
  artwork: { motif: 'brute', accent: '#475569' },
}),

card('color_03', {
  code: 'CLR-03', name: 'Ancient Treant', type: TYPE.UNIT, element: ELEMENT.COLORLESS,
  cost: 5, atk: 3, hp: 7, rarity: RARITY.RARE,
  flavor: 'Its roots remember every season.',
  trigger: { on: 'play', effect: { kind: 'grant_armor', amount: 2 } },
  artwork: { motif: 'treant', accent: '#16a34a', large: true },
}),

card('color_04', {
  code: 'CLR-04', name: 'Buckler', type: TYPE.SHIELD, element: ELEMENT.COLORLESS,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Small metal, big difference.',
  shield: { charges: 1 },
  artwork: { motif: 'shield', accent: '#64748b' },
}),

card('color_05', {
  code: 'CLR-05', name: 'Medic\'s Satchel', type: TYPE.SPELL, element: ELEMENT.COLORLESS,
  cost: 1, rarity: RARITY.COMMON,
  flavor: 'Bandages, salve, and a calm hand.',
  effect: { kind: 'heal', amount: 2, target: TARGET.ANY },
  artwork: { motif: 'satchel', accent: '#cbd5a1' },
}),

card('color_06', {
  code: 'CLR-06', name: 'Second Wind', type: TYPE.SPELL, element: ELEMENT.COLORLESS,
  cost: 2, rarity: RARITY.UNCOMMON,
  flavor: 'The fight is not over until you say so.',
  effect: { kind: 'draw', amount: 1, gain_temp_mana: 1 },
  artwork: { motif: 'wind', accent: '#64748b' },
}),

card('color_07', {
  code: 'CLR-07', name: 'Messenger Hawk', type: TYPE.UNIT, element: ELEMENT.COLORLESS,
  cost: 2, atk: 1, hp: 2, rarity: RARITY.COMMON,
  flavor: 'Delivers more than letters.',
  trigger: { on: 'play', effect: { kind: 'deal_damage', amount: 1, target: TARGET.OPPONENT_PLAYER } },
  artwork: { motif: 'hawk', accent: '#94a3b8' },
}),

];

// ---------------------------------------------------------------------------
// Index helpers
// ---------------------------------------------------------------------------

const BY_ID = new Map();
const BY_CODE = new Map();
for (const c of CARDS) {
  BY_ID.set(c.id, c);
  BY_CODE.set(c.code, c);
}

function getCard(id) { return BY_ID.get(id); }
function getCardByCode(code) { return BY_CODE.get(code); }
function allCards() { return CARDS; }

// Basic validation: every unit needs atk/hp; every spell needs an effect.
for (const c of CARDS) {
  if (c.type === TYPE.UNIT && (c.atk == null || c.hp == null)) {
    throw new Error(`Unit ${c.id} missing atk/hp`);
  }
  if (c.type === TYPE.SPELL && !c.effect) {
    throw new Error(`Spell ${c.id} missing effect`);
  }
}

module.exports = { ELEMENT, TYPE, RARITY, TARGET, CARDS, BY_ID, BY_CODE, getCard, getCardByCode, allCards };
