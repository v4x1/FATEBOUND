'use strict';

/* FATEBOUND — Battlefield */

import { renderCard } from '../js/cardComponent.js';
import { SFX, state } from '../js/audio.js';

const BATTLE = { isActive: false };
let stateGame = null;
let myPlayer = null;
let selection = null;
let waitingTarget = false;

const EL_COLOR = {
  flame: 'var(--el-flame)', tide: 'var(--el-tide)', gale: 'var(--el-gale)',
  stone: 'var(--el-stone)', arcane: 'var(--el-arcane)', colorless: 'var(--el-colorless)',
};

BATTLE.onShow = function () {
  BATTLE.isActive = true;
  wireControls();
  if (stateGame) render(stateGame);
};

BATTLE.onHide = function () {
  BATTLE.isActive = false;
  selection = null;
  waitingTarget = false;
};

BATTLE.onState = function (payload) {
  stateGame = payload;
  myPlayer = payload.players.find(p => p.id === window.APP.playerId) || payload.players[0];
  render(payload);
};

BATTLE.onGameOver = function (payload) {
  setTimeout(() => showGameOver(payload.winnerId), 800);
};

BATTLE.onChat = function (p) { addChat(p.player, p.text); };

function wireControls() {
  document.getElementById('btn-end-turn').addEventListener('click', () => {
    window.AudioSFX.uiClick();
    window.APP.send('action', { kind: 'end_turn' });
    clearSelection();
  });
  document.getElementById('btn-concede').addEventListener('click', () => {
    if (confirm('Concede the match?')) {
      window.AudioSFX.uiClick();
      window.APP.send('action', { kind: 'concede' });
    }
  });
  document.getElementById('btn-battle-menu').addEventListener('click', () => { window.AudioSFX.uiClick(); window.APP.show('menu'); });
  document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); sendBattleChat(); }
  });
  document.getElementById('btn-chat-send').addEventListener('click', sendBattleChat);
}

function sendBattleChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  window.APP.send('chat', { text });
  input.value = '';
}

function render(g) {
  const me = g.players.find(p => p.id === window.APP.playerId);
  if (!me) return;
  document.getElementById('turn-indicator').textContent = `Turn: ${g.players[g.turnIndex].name}`;
  document.getElementById('turn-phase').textContent = g.phase.toUpperCase();
  const myTurn = g.currentPlayerId === window.APP.playerId && g.status === 'playing';
  document.getElementById('btn-end-turn').style.display = myTurn ? 'inline-flex' : 'none';
  document.getElementById('btn-end-turn').disabled = g.phase !== 'main';
  document.getElementById('status-text').textContent = myTurn ? 'Your turn' : `${g.players[g.turnIndex].name}\u2019s turn`;

  renderPlayerZones(g, me);
  renderCenterLog(g);
  updateHandInteractivity(g, me);
}

function renderPlayerZones(g, me) {
  const container = document.getElementById('zones');
  container.innerHTML = '';
  const n = g.players.length;
  container.className = 'zones n' + n;

  const ordered = [me, ...g.players.filter(p => p.id !== me.id).sort((a, b) => a.seat - b.seat)];
  ordered.forEach((p) => {
    const isMe = p.id === me.id;
    const zone = document.createElement('div');
    zone.className = 'zone' + (isMe ? ' zone-me' : '') + (p.seat === g.turnIndex ? ' turn-active' : '');
    zone.innerHTML = buildZoneHTML(g, p, isMe, n);
    container.appendChild(zone);
    if (isMe) renderHandAndField(g, p);
  });
}

function buildZoneHTML(g, p, isMe, n) {
  const hpPct = Math.max(0, p.hp / p.maxHp) * 100;
  const manaPct = p.maxMana > 0 ? (p.mana / p.maxMana) * 100 : 0;
  const equip = [];
  if (p.weapon) equip.push(`<div class="equip-chip el-arcane" title="${p.weapon.name} +${p.weapon.atk} ATK">⚔${p.weapon.atk}</div>`);
  if (p.armor) equip.push(`<div class="equip-chip el-stone" title="${p.armor.name}">${p.armor.reduction}↓×${p.armor.durability}</div>`);
  if (p.shield) equip.push(`<div class="equip-chip el-arcane" title="Shield">🛡×${p.shield.charges}</div>`);
  return `
    <div class="zone-header">
      <div class="avatar">${avatarHtml(p.name)}</div>
      <div class="identity">
        <div class="p-name">${escapeHtml(p.name)}</div>
        <div class="p-seat">Seat ${p.seat + 1}</div>
      </div>
      <div class="zone-status">${isMe ? 'You' : 'Opponent'}${p.alive ? '' : ' — eliminated'}</div>
    </div>
    <div class="zone-resources">
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div><span class="hp-text">${p.hp}/${p.maxHp}</span></div>
      <div class="mana-orb"><div class="mana-fill" style="width:${manaPct}%"></div><span class="mana-text">${p.mana}/${p.maxMana}</span></div>
      <div class="deck-count">${p.deckCount} deck · ${p.handCount} hand</div>
    </div>
    <div class="equipment">${equip.join('')}</div>
    <div class="zone-field" id="field-${p.id}"></div>
    ${isMe ? '' : `<div class="opp-hand">${p.handCount} cards</div>`}
  `;
}

function avatarHtml(name) {
  const s = srci(name);
  const colors = ['#ef4444', '#06b6d4', '#38bdf8', '#c084fc', '#f472b6', '#22d3ee'];
  const c = colors[s % colors.length];
  return `<div class="battle-avatar" style="background:linear-gradient(135deg, ${c}, ${darken(c)})">${(name || '?').charAt(0).toUpperCase()}</div>`;
}
function srci(str) { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0; return h; }
function darken(c) {
  const m = c.match(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);
  if (!m) return c;
  return '#' + [1,2,3].map(i => Math.max(0, parseInt(m[i], 16) - 40).toString(16).padStart(2, '0')).join('');
}

function renderHandAndField(g, me) {
  const handEl = document.getElementById('hand');
  handEl.innerHTML = '';
  const myTurn = g.currentPlayerId === window.APP.playerId && g.status === 'playing';
  const canPlay = myTurn && g.phase === 'main';

  (me.hand || []).forEach(card => {
    const affordable = canPlay && me.mana >= card.cost && card.type !== 'facedown';
    const el = document.createElement('div');
    el.className = 'hand-card';
    el.innerHTML = renderCard(card, {
      instanceId: card.instanceId,
      hovered: false,
      disabled: !affordable,
      scale: 1,
    });
    if (affordable) {
      el.addEventListener('click', () => onHandCardClick(card));
    } else {
      el.addEventListener('click', () => { window.AudioSFX.uiHover(); });
    }
    handEl.appendChild(el);
  });

  // field cards for me
  const fieldEl = document.getElementById('field-' + me.id);
  fieldEl.innerHTML = '';
  (me.field || []).forEach(card => {
    const exhausted = me.exhausted && me.exhausted.includes(card.instanceId);
    const el = document.createElement('div');
    el.className = 'field-card';
    el.innerHTML = renderCard(card, {
      instanceId: card.instanceId,
      exhausted: exhausted,
      targetable: canPlay && !exhausted,
      scale: 0.92,
    });
    if (canPlay && !exhausted) {
      el.addEventListener('click', () => onFieldCardClick(card));
    }
    fieldEl.appendChild(el);
  });

  // opponent fields
  g.players.forEach(p => {
    if (p.id === me.id) return;
    const fieldEl = document.getElementById('field-' + p.id);
    fieldEl.innerHTML = '';
    (p.field || []).forEach(card => {
      const el = document.createElement('div');
      el.className = 'field-card opp-field-card';
      const canTarget = canPlay;
      el.innerHTML = renderCard(card, {
        instanceId: card.instanceId,
        exhausted: p.exhausted && p.exhausted.includes(card.instanceId),
        targetable: canTarget,
        scale: 0.85,
      });
      if (canTarget) {
        el.addEventListener('click', () => onTargetClick(card));
      }
      fieldEl.appendChild(el);
    });
  });
}

function onHandCardClick(card) {
  window.AudioSFX.cardSelect();
  if (selection && selection.kind === 'card' && selection.instanceId === card.instanceId) {
    clearSelection(); return;
  }
  clearSelection();
  selection = { kind: 'card', instanceId: card.instanceId };
  highlightSelection(card);
  waitingTarget = needsTarget(card);
  if (!waitingTarget) {
    // direct play, no target needed
    commitPlay(card.instanceId, []);
  }
}

function onFieldCardClick(card) {
  window.AudioSFX.cardSelect();
  if (waitingTarget && selection && selection.kind === 'card') {
    commitPlay(selection.instanceId, [card.instanceId]);
    clearSelection();
    return;
  }
  // select attacker for attack
  if (selection && selection.kind === 'attacker' && selection.instanceId === card.instanceId) {
    clearSelection(); return;
  }
  if (!waitingTarget) {
    selection = { kind: 'attacker', instanceId: card.instanceId };
    highlightSelection(card);
    waitingTarget = true;
  }
}

function onTargetClick(card) {
  if (!selection) return;
  if (selection.kind === 'card') {
    commitPlay(selection.instanceId, [card.instanceId]);
    clearSelection();
  } else if (selection.kind === 'attacker') {
    // attacking a unit
    window.AudioSFX.uiClick();
    window.APP.send('action', { kind: 'attack_unit', attackerId: selection.instanceId, targetId: card.instanceId });
    clearSelection();
  }
}

function needsTarget(card) {
  const e = card.effect || card.trigger;
  if (!e) return false;
  const t = e.target || (card.trigger && card.trigger.effect && card.trigger.effect.target);
  return !!t && t !== 'self_player' && t !== 'opponent_player';
}

function commitPlay(instanceId, targets) {
  window.AudioSFX.cardPlay();
  window.APP.send('action', { kind: 'play_card', instanceId, targets });
}

function highlightSelection(card) {
  clearHighlights();
  const el = document.querySelector(`.hand-card [data-card-id="${card.instanceId}"], .field-card [data-card-id="${card.instanceId}"]`);
  if (el) el.closest('.hand-card, .field-card').classList.add('selected');
  // highlight valid targets
  document.querySelectorAll('[data-card-id]').forEach(node => {
    const host = node.closest('.hand-card, .field-card, .opp-hand');
    if (host) host.classList.add('targetable');
  });
}

function clearSelection() {
  selection = null;
  waitingTarget = false;
  clearHighlights();
}

function clearHighlights() {
  document.querySelectorAll('.selected, .targetable').forEach(el => el.classList.remove('selected', 'targetable'));
}

function updateHandInteractivity(g, me) {
  const myTurn = g.currentPlayerId === window.APP.playerId && g.status === 'playing' && g.phase === 'main';
  document.querySelectorAll('.hand-card').forEach(el => {
    const id = el.querySelector('[data-card-id]')?.getAttribute('data-card-id');
    const card = me.hand.find(c => c.instanceId === id);
    if (!card) return;
    const affordable = myTurn && me.mana >= card.cost;
    el.style.opacity = affordable ? '1' : '0.55';
    el.style.pointerEvents = affordable ? 'auto' : 'none';
  });
  document.getElementById('btn-end-turn').style.display = myTurn ? 'inline-flex' : 'none';
}

function renderCenterLog(g) {
  const log = document.getElementById('battle-log');
  if (!log) return;
  const entries = (g.log || []).slice(-8);
  log.innerHTML = entries.map(e => logLine(e)).join('');
  log.scrollTop = log.scrollHeight;
}

function logLine(e) {
  const kind = e.kind;
  let text = '';
  switch (kind) {
    case 'turn_start': text = `<span class="log-player">${e.player}</span>'s turn begins.`; break;
    case 'play_unit': text = `Summoned <b>${e.card.name}</b>.`; break;
    case 'play_spell': text = `Cast <b>${e.card.name}</b>.`; break;
    case 'equip_weapon': text = `Equipped <b>${e.weapon.name}</b>.`; break;
    case 'equip_armor': text = `Equipped <b>${e.armor.name}</b>.`; break;
    case 'equip_shield': text = `Raised a shield.`; break;
    case 'damage_player': text = `<span class="log-player">${e.player}</span> takes <b>${e.amount}</b> damage.`; break;
    case 'damage_unit': text = `Unit takes <b>${e.amount}</b> damage.`; break;
    case 'heal_player': text = `<span class="log-player">${e.player}</span> heals <b>${e.amount}</b>.`; break;
    case 'destroy_unit': text = `<b>${e.name}</b> destroyed.`; break;
    case 'shield_block': text = `Shield blocked the hit.`; break;
    case 'armor_reduce': text = `Armor reduced the damage.`; break;
    case 'eliminate': text = `<span class="log-player">${e.player}</span> was eliminated.`; break;
    case 'game_over': text = e.winnerId ? `Victory for ${playerNameById(g, e.winnerId)}.` : `The battle ended in a draw.`; break;
    default: return '';
  }
  return `<div class="log-line">${text}</div>`;
}

function playerNameById(g, id) { const p = g.players.find(x => x.id === id); return p ? p.name : '?'; }

function addChat(player, text) {
  const log = document.getElementById('battle-chat');
  if (!log) return;
  const el = document.createElement('div');
  el.className = 'chat-line';
  el.innerHTML = `<span class="chat-name">${escapeHtml(player)}:</span> <span class="chat-text">${escapeHtml(text)}</span>`;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

function showGameOver(winnerId) {
  const meId = window.APP.playerId;
  const won = winnerId === meId;
  let modal = document.getElementById('gameover-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'gameover-modal';
    modal.className = 'modal-backdrop';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="modal" style="text-align:center">
      <section style="padding:32px 40px">
        <div class="badge ${won ? 'rare' : 'common'}">${won ? 'VICTORY' : 'DEFEAT'}</div>
        <h2 style="margin:16px 0 8px">${won ? 'You prevailed!' : 'Battle lost'}</h2>
        <p class="section-sub" style="margin-bottom:24px">${won ? window.AudioSFX.victory && '' : ''}</p>
        <div class="row">
          <button class="btn" id="go-back">Back to Menu</button>
        </div>
      </section>
    </div>`;
  if (won) SFX.victory(); else SFX.defeat();
  modal.querySelector('#go-back').onclick = () => { window.AudioSFX.uiClick(); modal.remove(); window.APP.show('menu'); };
  modal.style.display = 'flex';
}

function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function toast(m) { window.APP.toast(m); }

window.APP.register('battle', BATTLE);
