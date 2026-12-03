'use strict';

const { ELEMENT, TYPE, RARITY, TARGET, getCard } = require('./cards');

const START_HP = 25;
const START_HAND = 4;
const DECK_SIZE = 30;
const MAX_COPIES = 2;
const MAX_MANA = 10;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function instanceId() {
  return 'inst_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------------------------------------------------------------------------
// State construction
// ---------------------------------------------------------------------------

function createPlayerState(player) {
  return {
    id: player.id,
    name: player.name,
    seat: player.seat,
    hp: START_HP,
    maxHp: START_HP,
    deck: player.deck.slice(),
    hand: [],
    field: [],
    graveyard: [],
    mana: 0,
    maxMana: 0,
    weapon: null,
    armor: null,
    shield: null,
    exhausted: new Set(),
    attackedThisTurn: false,
    alive: true,
    tempMana: 0,
    skipNextDraw: false,
    pendingArmorUnit: null,
  };
}

function createGameState(room, players) {
  const deckByPlayer = new Map();
  for (const p of players) {
    if (!p.deck || p.deck.length !== DECK_SIZE) {
      throw new Error(`Player ${p.name} deck must have exactly ${DECK_SIZE} cards`);
    }
    const counts = new Map();
    for (const cid of p.deck) {
      const c = getCard(cid);
      if (!c) throw new Error(`Unknown card ${cid} in ${p.name}'s deck`);
      counts.set(cid, (counts.get(cid) || 0) + 1);
      if (counts.get(cid) > MAX_COPIES) {
        throw new Error(`Too many copies of ${c.name} in ${p.name}'s deck`);
      }
    }
    deckByPlayer.set(p.id, shuffle(p.deck));
  }

  const playerStates = players.map((p, i) => {
    const deck = deckByPlayer.get(p.id);
    const hand = deck.splice(0, START_HAND);
    return Object.assign(createPlayerState({ ...p, seat: i }), {
      deck,
      hand: hand.map(cid => makeCardInstance(cid, p.id)),
    });
  });

  return {
    id: room.id,
    code: room.code,
    createdAt: Date.now(),
    status: 'playing',
    turnIndex: 0,
    turnNumber: 1,
    players: playerStates,
    log: [],
    winnerId: null,
  };
}

function makeCardInstance(cardId, ownerId, overrides = {}) {
  const c = getCard(cardId);
  if (!c) throw new Error(`Unknown card ${cardId}`);
  return {
    instanceId: instanceId(),
    cardId,
    ownerId,
    name: c.name,
    type: c.type,
    element: c.element,
    cost: c.cost,
    atk: c.type === TYPE.UNIT ? c.atk : 0,
    hp: c.type === TYPE.UNIT ? c.hp : 0,
    maxHp: c.type === TYPE.UNIT ? c.hp : 0,
    rarity: c.rarity,
    flavor: c.flavor,
    artwork: c.artwork,
    code: c.code,
    exhausted: false,
    damage: 0,
    buffs: [],
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

function currentPlayer(game) {
  return game.players[game.turnIndex];
}

function playerById(game, id) {
  return game.players.find(p => p.id === id);
}

function findInstance(player, instanceId) {
  return [...player.hand, ...player.field].find(i => i.instanceId === instanceId);
}

function livingPlayers(game) {
  return game.players.filter(p => p.alive);
}

function isGameOver(game) {
  return livingPlayers(game).length <= 1;
}

// ---------------------------------------------------------------------------
// Effect application
// ---------------------------------------------------------------------------

function applyEffect(game, sourcePlayer, card, effect, ctx, events) {
  const {
    kind, amount, target, filter, draw, gain_temp_mana, stun, untilTurn,
  } = effect;

  switch (kind) {
    case 'deal_damage': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) dealDamage(game, sourcePlayer, t, amount, events, { sourceCard: card });
      if (draw) drawCards(game, sourcePlayer, draw, events);
      break;
    }
    case 'inferno': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) {
        dealDamage(game, sourcePlayer, t, amount, events, { sourceCard: card });
        const owner = playerById(game, t.ownerId);
        if (owner) dealDamage(game, sourcePlayer, { kind: 'player', player: owner }, 2, events, { sourceCard: card });
      }
      break;
    }
    case 'deal_damage_all_units': {
      const amount_ = amount || 0;
      for (const p of game.players) {
        if (filter === 'enemy' && p.id === sourcePlayer.id) continue;
        if (!p.alive) continue;
        for (const u of p.field) {
          if (filter === 'all' || p.id !== sourcePlayer.id) {
            dealDamage(game, sourcePlayer, u, amount_, events, { sourceCard: card });
          }
        }
      }
      break;
    }
    case 'deal_damage_all': {
      const amount_ = amount || 0;
      for (const p of game.players) {
        if (!p.alive) continue;
        for (const u of p.field) dealDamage(game, sourcePlayer, u, amount_, events, { sourceCard: card });
        dealDamage(game, sourcePlayer, { kind: 'player', player: p }, amount_, events, { sourceCard: card });
      }
      break;
    }
    case 'heal': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) healTarget(game, t, amount, events);
      break;
    }
    case 'draw': {
      drawCards(game, sourcePlayer, amount || 1, events);
      break;
    }
    case 'gain_temp_mana': {
      sourcePlayer.tempMana += amount || 0;
      events.push({ kind: 'temp_mana', player: sourcePlayer.id, amount: amount || 0 });
      break;
    }
    case 'destroy_unit': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) destroyUnit(game, playerById(game, t.ownerId), t, events);
      break;
    }
    case 'return_to_hand': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) returnUnitToHand(game, playerById(game, t.ownerId), t, events);
      break;
    }
    case 'return_all_enemy_units': {
      for (const p of game.players) {
        if (p.id === sourcePlayer.id) continue;
        for (const u of p.field.slice()) returnUnitToHand(game, p, u, events);
      }
      break;
    }
    case 'buff_unit_temp': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      const turn = game.turnNumber;
      for (const t of targets) {
        t.buffs.push({ atk: amount || 0, hp: 0, untilTurn: turn });
        t.atk += amount || 0;
        events.push({ kind: 'buff', instance: t.instanceId, atk: amount || 0, untilTurn: turn });
      }
      break;
    }
    case 'armor_unit_temp': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) {
        t.pendingArmor = (t.pendingArmor || 0) + (amount || 0);
        events.push({ kind: 'temp_armor', instance: t.instanceId, amount: amount || 0 });
      }
      break;
    }
    case 'stun_unit': {
      const targets = resolveTargets(game, sourcePlayer, target, ctx);
      for (const t of targets) {
        t.exhausted = true;
        events.push({ kind: 'stun', instance: t.instanceId });
      }
      break;
    }
    case 'grant_armor': {
      sourcePlayer.armor = {
        reduction: amount || 0,
        durability: 1,
        name: 'Barkskin',
      };
      events.push({ kind: 'grant_armor', player: sourcePlayer.id, amount: amount || 0 });
      break;
    }
    default:
      events.push({ kind: 'error', message: `Unknown effect kind: ${kind}` });
  }
  return events;
}

function resolveTargets(game, sourcePlayer, target, ctx) {
  const selected = ctx && ctx.targets ? ctx.targets : [];
  const out = [];

  const byInstance = (id) => {
    for (const p of game.players) {
      const i = findInstance(p, id);
      if (i) return i;
    }
    return null;
  };

  switch (target) {
    case TARGET.ANY: {
      for (const sel of selected) {
        const i = byInstance(sel);
        if (i) out.push(i);
        else {
          const p = playerById(game, sel);
          if (p) out.push({ kind: 'player', player: p });
        }
      }
      break;
    }
    case TARGET.PLAYER: {
      for (const sel of selected) {
        const p = playerById(game, sel);
        if (p) out.push({ kind: 'player', player: p });
      }
      break;
    }
    case TARGET.UNIT:
    case TARGET.ANY_UNIT: {
      for (const sel of selected) {
        const i = byInstance(sel);
        if (i) out.push(i);
      }
      break;
    }
    case TARGET.ENEMY_UNIT: {
      for (const sel of selected) {
        const i = byInstance(sel);
        if (i && i.ownerId !== sourcePlayer.id) out.push(i);
      }
      break;
    }
    case TARGET.OWN_UNIT: {
      for (const sel of selected) {
        const i = byInstance(sel);
        if (i && i.ownerId === sourcePlayer.id) out.push(i);
      }
      break;
    }
    case TARGET.SELF_PLAYER: {
      out.push({ kind: 'player', player: sourcePlayer });
      break;
    }
    case TARGET.OPPONENT_PLAYER: {
      for (const p of game.players) {
        if (p.id !== sourcePlayer.id && p.alive) out.push({ kind: 'player', player: p });
      }
      break;
    }
  }
  return out;
}

function dealDamage(game, sourcePlayer, target, amount, events, opts = {}) {
  if (amount <= 0) return;
  if (target.kind === 'player') {
    const p = target.player;
    if (!p.alive) return;
    if (p.shield && p.shield.charges > 0) {
      p.shield.charges -= 1;
      events.push({ kind: 'shield_block', player: p.id, remaining: p.shield.charges });
      if (p.shield.charges <= 0) p.shield = null;
      return;
    }
    let reduction = 0;
    if (p.armor && p.armor.durability > 0) {
      reduction = p.armor.reduction;
      p.armor.durability -= 1;
      events.push({ kind: 'armor_reduce', player: p.id, reduction, durability: p.armor.durability });
      if (p.armor.durability <= 0) {
        events.push({ kind: 'armor_break', player: p.id });
        p.armor = null;
      }
    }
    const final = Math.max(0, amount - reduction);
    p.hp = Math.max(0, p.hp - final);
    events.push({ kind: 'damage_player', player: p.id, amount: final, source: opts.sourceCard ? opts.sourceCard.id : null });
    if (p.hp <= 0) eliminatePlayer(game, p, events);
    if (final > 0 && p.hp <= 0 && opts.sourceCard && opts.sourceCard.weapon && opts.sourceCard.weapon.onKillHeal) {
      healTarget(game, sourcePlayer, opts.sourceCard.weapon.onKillHeal, events);
    }
    return;
  }
  const u = target;
  const owner = playerById(game, u.ownerId);
  let reduction = 0;
  if (u.pendingArmor && u.pendingArmor > 0) {
    reduction = u.pendingArmor;
    u.pendingArmor = Math.max(0, u.pendingArmor - amount);
    events.push({ kind: 'temp_armor_reduce', instance: u.instanceId, reduction, remaining: u.pendingArmor });
  }
  const final = Math.max(0, amount - reduction);
  u.damage += final;
  events.push({ kind: 'damage_unit', instance: u.instanceId, amount: final, hp: Math.max(0, u.hp - u.damage) });
  if (u.damage >= u.hp) destroyUnit(game, owner, u, events);
}

function healTarget(game, target, amount, events) {
  if (target.kind === 'player') {
    const p = target.player;
    if (!p.alive) return;
    p.hp = Math.min(p.maxHp, p.hp + amount);
    events.push({ kind: 'heal_player', player: p.id, amount, hp: p.hp });
  } else {
    const u = target;
    u.damage = Math.max(0, u.damage - amount);
    events.push({ kind: 'heal_unit', instance: u.instanceId, amount, hp: Math.max(0, u.hp - u.damage) });
  }
}

function destroyUnit(game, owner, unit, events) {
  owner.field = owner.field.filter(i => i.instanceId !== unit.instanceId);
  owner.graveyard.push(unit);
  owner.exhausted.delete(unit.instanceId);
  events.push({ kind: 'destroy_unit', instance: unit.instanceId, name: unit.name, owner: owner.id });
}

function returnUnitToHand(game, owner, unit, events) {
  owner.field = owner.field.filter(i => i.instanceId !== unit.instanceId);
  owner.exhausted.delete(unit.instanceId);
  owner.hand.push(unit);
  events.push({ kind: 'return_unit', instance: unit.instanceId, name: unit.name, owner: owner.id });
}

function drawCards(game, player, count, events) {
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) {
      player.hp = Math.max(0, player.hp - 1);
      events.push({ kind: 'deck_out', player: player.id });
      if (player.hp <= 0) eliminatePlayer(game, player, events);
      break;
    }
    const cid = player.deck.pop();
    player.hand.push(makeCardInstance(cid, player.id));
    events.push({ kind: 'draw_card', player: player.id });
  }
}

function eliminatePlayer(game, player, events) {
  if (!player.alive) return;
  player.alive = false;
  player.field = [];
  player.hand = [];
  player.weapon = null;
  player.armor = null;
  player.shield = null;
  events.push({ kind: 'eliminate', player: player.id });
  if (isGameOver(game)) {
    const winner = livingPlayers(game)[0];
    game.status = 'ended';
    game.winnerId = winner ? winner.id : null;
    events.push({ kind: 'game_over', winnerId: game.winnerId });
  }
}

// ---------------------------------------------------------------------------
// Turn lifecycle
// ---------------------------------------------------------------------------

function startTurn(game, events) {
  const p = currentPlayer(game);
  p.exhausted.clear();
  for (const u of p.field) u.exhausted = false;
  if (p.maxMana < MAX_MANA) p.maxMana += 1;
  p.mana = p.maxMana + p.tempMana;
  p.tempMana = 0;
  p.attackedThisTurn = false;
  p.skipNextDraw = false;
  game.phase = 'draw';
  events.push({ kind: 'turn_start', player: p.id, mana: p.mana, maxMana: p.maxMana });
  return p;
}

function drawPhase(game, events) {
  const p = currentPlayer(game);
  if (p.skipNextDraw) {
    p.skipNextDraw = false;
    events.push({ kind: 'draw_skipped', player: p.id });
  } else {
    drawCards(game, p, 1, events);
  }
  game.phase = 'main';
  events.push({ kind: 'main_start', player: p.id });
}

function endTurn(game, events) {
  const p = currentPlayer(game);
  const turn = game.turnNumber;
  for (const u of p.field) {
    u.buffs = u.buffs.filter(b => b.untilTurn >= turn);
    u.buffs.forEach(b => { /* atk already applied directly; hp buffs not implemented */ });
  }
  game.turnIndex = (game.turnIndex + 1) % game.players.length;
  let safety = 0;
  while (!currentPlayer(game).alive && safety < game.players.length) {
    game.turnIndex = (game.turnIndex + 1) % game.players.length;
    safety += 1;
  }
  if (game.turnIndex === 0) game.turnNumber += 1;
  const next = currentPlayer(game);
  startTurn(game, events);
  drawPhase(game, events);
  return events;
}

// ---------------------------------------------------------------------------
// Action handlers (server-authoritative)
// ---------------------------------------------------------------------------

function playCard(game, player, instanceId, targets = []) {
  const events = [];
  const idx = player.hand.findIndex(i => i.instanceId === instanceId);
  if (idx === -1) throw new Error('Card not in hand');
  const cardInstance = player.hand[idx];
  const def = getCard(cardInstance.cardId);
  if (player.mana < cardInstance.cost) throw new Error('Not enough mana');
  if (game.phase !== 'main') throw new Error('Not main phase');
  if (!player.alive) throw new Error('Player eliminated');

  player.mana -= cardInstance.cost;
  player.hand.splice(idx, 1);

  switch (cardInstance.type) {
    case TYPE.UNIT: {
      const unit = makeCardInstance(cardInstance.cardId, player.id);
      player.field.push(unit);
      events.push({ kind: 'play_unit', instance: unit.instanceId, card: cardInstance, owner: player.id });
      if (def.trigger) applyEffect(game, player, cardInstance, def.trigger.effect, { targets }, events);
      break;
    }
    case TYPE.SPELL: {
      events.push({ kind: 'play_spell', card: cardInstance, owner: player.id });
      applyEffect(game, player, cardInstance, def.effect, { targets }, events);
      player.graveyard.push(cardInstance);
      break;
    }
    case TYPE.WEAPON: {
      if (player.weapon) player.graveyard.push(Object.assign({}, cardInstance, { name: player.weapon.name }));
      player.weapon = { atk: def.weapon.atk, name: def.name, onKillHeal: def.weapon.onKillHeal };
      events.push({ kind: 'equip_weapon', player: player.id, weapon: player.weapon });
      player.graveyard.push(cardInstance);
      break;
    }
    case TYPE.ARMOR: {
      if (player.armor) player.graveyard.push(Object.assign({}, cardInstance, { name: player.armor.name }));
      player.armor = { reduction: def.armor.reduction, durability: def.armor.durability, name: def.name };
      events.push({ kind: 'equip_armor', player: player.id, armor: player.armor });
      player.graveyard.push(cardInstance);
      break;
    }
    case TYPE.SHIELD: {
      if (player.shield) player.graveyard.push(Object.assign({}, cardInstance, { name: player.shield.name }));
      player.shield = { charges: def.shield.charges };
      events.push({ kind: 'equip_shield', player: player.id, shield: player.shield });
      player.graveyard.push(cardInstance);
      break;
    }
  }
  return events;
}

function attackUnit(game, attackerId, targetId) {
  const events = [];
  const p = currentPlayer(game);
  if (!p.alive) throw new Error('Player eliminated');
  if (game.phase !== 'main') throw new Error('Not main phase');
  const attacker = p.field.find(u => u.instanceId === attackerId);
  if (!attacker) throw new Error('Attacker not found');
  if (p.exhausted.has(attackerId)) throw new Error('Unit exhausted');
  const target = findFieldUnit(game, targetId);
  if (!target) throw new Error('Target unit not found');
  if (target.ownerId === p.id) throw new Error('Cannot attack own unit');

  p.exhausted.add(attackerId);
  dealDamage(game, p, attacker, target.atk, events);
  dealDamage(game, p, target, attacker.atk, events);
  events.push({ kind: 'attack_unit', attacker: attackerId, target: targetId });
  checkGameOver(game, events);
  return events;
}

function findFieldUnit(game, instanceId) {
  for (const p of game.players) {
    const u = p.field.find(i => i.instanceId === instanceId);
    if (u) return u;
  }
  return null;
}

function attackPlayer(game, attackerId, targetPlayerId) {
  const events = [];
  const p = currentPlayer(game);
  if (!p.alive) throw new Error('Player eliminated');
  if (game.phase !== 'main') throw new Error('Not main phase');
  const target = playerById(game, targetPlayerId);
  if (!target || !target.alive) throw new Error('Invalid target');
  if (target.id === p.id) throw new Error('Cannot attack self');

  let damage;
  if (attackerId === 'hero') {
    if (p.attackedThisTurn) throw new Error('Already attacked directly this turn');
    damage = (p.weapon && p.weapon.atk ? p.weapon.atk : 0) + 1;
    p.attackedThisTurn = true;
    events.push({ kind: 'attack_player_hero', player: p.id, damage, weapon: p.weapon ? p.weapon.name : null });
  } else {
    const attacker = p.field.find(u => u.instanceId === attackerId);
    if (!attacker) throw new Error('Attacker not found');
    if (p.exhausted.has(attackerId)) throw new Error('Unit exhausted');
    damage = attacker.atk;
    p.exhausted.add(attackerId);
    events.push({ kind: 'attack_player_unit', attacker: attackerId, player: targetPlayerId, damage });
  }

  dealDamage(game, p, { kind: 'player', player: target }, damage, events);
  checkGameOver(game, events);
  return events;
}

function checkGameOver(game, events) {
  if (isGameOver(game) && game.status === 'playing') {
    const winner = livingPlayers(game)[0];
    game.status = 'ended';
    game.winnerId = winner ? winner.id : null;
    events.push({ kind: 'game_over', winnerId: game.winnerId });
  }
}

function endTurnAction(game) {
  const events = [];
  endTurn(game, events);
  return events;
}

// Serialize exhausted Sets for client
function publicState(game, forPlayerId) {
  const players = game.players.map(p => ({
    id: p.id,
    name: p.name,
    seat: p.seat,
    hp: p.hp,
    maxHp: p.maxHp,
    mana: p.mana,
    maxMana: p.maxMana,
    hand: p.id === forPlayerId ? p.hand.map(i => cardView(i)) : p.hand.map(() => ({ facedown: true })),
    field: p.field.map(i => cardView(i, true)),
    graveyard: p.graveyard.map(i => ({ cardId: i.cardId, name: i.name })),
    weapon: p.weapon ? { atk: p.weapon.atk, name: p.weapon.name } : null,
    armor: p.armor ? { reduction: p.armor.reduction, durability: p.armor.durability, name: p.armor.name } : null,
    shield: p.shield ? { charges: p.shield.charges } : null,
    exhausted: [...p.exhausted],
    attackedThisTurn: p.attackedThisTurn,
    alive: p.alive,
    deckCount: p.deck.length,
    handCount: p.hand.length,
  }));
  return {
    id: game.id,
    code: game.code,
    status: game.status,
    turnIndex: game.turnIndex,
    currentPlayerId: currentPlayer(game).id,
    phase: game.phase,
    players,
    log: game.log.slice(-50),
    winnerId: game.winnerId,
  };
}

function cardView(i, revealBuffs = false) {
  return {
    instanceId: i.instanceId,
    cardId: i.cardId,
    name: i.name,
    type: i.type,
    element: i.element,
    cost: i.cost,
    atk: i.atk,
    hp: i.hp,
    maxHp: i.maxHp,
    rarity: i.rarity,
    flavor: i.flavor,
    artwork: i.artwork,
    code: i.code,
    exhausted: i.exhausted,
    damage: i.damage,
    buffs: revealBuffs ? i.buffs : undefined,
  };
}

module.exports = {
  START_HP, DECK_SIZE, MAX_COPIES, MAX_MANA,
  ELEMENT, TYPE, RARITY, TARGET,
  createGameState,
  playCard, attackUnit, attackPlayer, endTurnAction,
  startTurn, drawPhase,
  applyEffect,
  publicState,
  isGameOver,
  currentPlayer,
  playerById,
};
