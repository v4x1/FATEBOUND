'use strict';

/* FATEBOUND — Card component
   Renders a card into HTML. Used both in-hand (playable) and on the field. */

const ELEMENT_LABEL = {
  flame: 'Flame', tide: 'Tide', gale: 'Gale', stone: 'Stone', arcane: 'Arcane', colorless: 'Colorless',
};
const TYPE_LABEL = {
  unit: 'UNIT', spell: 'SPELL', weapon: 'WEAPON', armor: 'ARMOR', shield: 'SHIELD',
};

function rulesText(card) {
  const e = card.effect || card.trigger;
  if (!e) {
    if (card.type === 'unit') return 'A loyal ally ready for battle.';
    if (card.type === 'weapon') return 'Equip to empower your attacks.';
    if (card.type === 'armor') return 'Equip to reduce incoming damage.';
    if (card.type === 'shield') return 'Equip to block the next attack.';
    return '';
  }
  const a = e.amount != null ? e.amount : '';
  switch (e.kind) {
    case 'deal_damage':
      if (e.target === 'any') return `Deal ${a} damage to any target.`;
      if (e.target === 'enemy_unit') return `Deal ${a} damage to an enemy unit.`;
      if (e.target === 'unit') return `Deal ${a} damage to a unit.`;
      if (e.target === 'self_player') return `Deal ${a} damage to yourself.`;
      if (e.target === 'opponent_player') return `Deal ${a} damage to an opposing player.`;
      return `Deal ${a} damage to any target.`;
    case 'inferno':
      return `Deal ${a} damage to a unit and 2 to its controller.`;
    case 'deal_damage_all_units':
      return e.filter === 'enemy' ? `Deal ${a} damage to all enemy units.` : `Deal ${a} damage to all units.`;
    case 'deal_damage_all':
      return `Deal ${a} damage to all units and players.`;
    case 'heal':
      return `Restore ${a} life to any target.`;
    case 'draw':
      return e.amount === 1 ? 'Draw 1 card.' : `Draw ${e.amount} cards.`;
    case 'gain_temp_mana':
      return `Gain ${a} temporary mana this turn.`;
    case 'destroy_unit':
      return 'Destroy an enemy unit.';
    case 'return_to_hand':
      return 'Return an enemy unit to its owner\'s hand.';
    case 'return_all_enemy_units':
      return 'Return all enemy units to their owners\' hands.';
    case 'buff_unit_temp':
      return `A unit you control gets +${a} ATK this turn.`;
    case 'armor_unit_temp':
      return `A unit you control gains ${a} temporary armor.`;
    case 'stun_unit':
      return 'Stun an enemy unit (cannot attack next turn).';
    case 'grant_armor':
      return `Gain ${a} armor that blocks one hit.`;
    default:
      return card.flavor || '';
  }
}

function gearText(card) {
  if (card.type === 'weapon') return `Equip: your attacks deal +${card.weapon.atk}.`;
  if (card.type === 'armor') return `Equip: reduce damage by ${card.armor.reduction} (${card.armor.durability} uses).`;
  if (card.type === 'shield') return `Equip: block the next ${card.shield.charges} incoming hit${card.shield.charges > 1 ? 's' : ''}.`;
  return '';
}

function cardClass(card, options = {}) {
  const cls = ['card', `el-${card.element}`, `t-${card.type}`, `r-${card.rarity}`];
  if (options.hovered) cls.push('hovered');
  if (options.disabled) cls.push('disabled');
  if (options.selected) cls.push('selected');
  if (options.exhausted) cls.push('exhausted');
  if (options.facedown) cls.push('facedown');
  if (options.damaged) cls.push('damaged');
  return cls.join(' ');
}

function statChip(label, value, color) {
  return `<div class="stat-chip" style="--sc:${color}"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></div>`;
}

function renderCard(card, options = {}) {
  const o = options;
  const cls = cardClass(card, o);
  const important = card.type === 'unit' || card.type === 'spell';
  const rules = important ? rulesText(card) : gearText(card);
  const showStats = card.type === 'unit';
  const costBubble = card.cost != null && card.cost >= 0;
  const nameEsc = card.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rulesEsc = rules.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const flavorEsc = (card.flavor || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  let content = '';
  if (o.facedown) {
    content = `<div class="card-back"><div class="card-back-pattern"></div><div class="card-back-logo">FB</div></div>`;
  } else {
    content = `
      ${costBubble ? `<div class="cost-orb">${card.cost}</div>` : ''}
      <div class="element-pill el-${card.element}">${ELEMENT_LABEL[card.element]}</div>
      <div class="card-frame">
        <div class="art-box">${card.artwork.svg}</div>
        <div class="type-line">${TYPE_LABEL[card.type]}${showStats ? '  ·  ' + card.element.toUpperCase() : ''}</div>
        <div class="rules-text">${rulesEsc}</div>
        <div class="flavor-text">“${flavorEsc}”</div>
      </div>
      ${showStats ? `
        <div class="stats-row">
          <div class="stat-chip" style="--sc:#ef4444"><span class="stat-label">ATK</span><span class="stat-value">${card.atk}</span></div>
          <div class="stat-chip" style="--sc:#22d3ee"><span class="stat-label">HP</span><span class="stat-value">${Math.max(0, card.hp - (card.damage || 0))}/${card.hp}</span></div>
        </div>` : ''}
      ${card.type === 'weapon' ? `<div class="stat-chip" style="--sc:#c084fc"><span class="stat-label">ATK +</span><span class="stat-value">${card.weapon.atk}</span></div>` : ''}
      ${card.type === 'armor' ? `<div class="stat-chip" style="--sc:#94a3b8"><span class="stat-label">REDUCE</span><span class="stat-value">${card.armor.reduction}</span></div> <span class="chip-note">×${card.armor.durability}</span>` : ''}
      ${card.type === 'shield' ? `<div class="stat-chip" style="--sc:#8b5cf6"><span class="stat-label">CHARGES</span><span class="stat-value">${card.shield.charges}</span></div>` : ''}
    `;
  }

  const exAttr = o.exhausted ? ' data-exhausted' : '';
  const dmgAttr = (card.damage && card.damage > 0) ? ` data-damage="${card.damage}"` : '';
  const targetable = (o.targetable === undefined ? true : o.targetable) && !o.facedown && !o.disabled;
  const clickAttr = targetable ? ` data-card-id="${o.instanceId || card.instanceId || card.id}"` : '';

  return `<div class="${cls}"${clickAttr}${exAttr}${dmgAttr} style="--card-scale:${o.scale || 1}">${content}</div>`;
}

module.exports = { renderCard, rulesText, gearText, cardClass };
