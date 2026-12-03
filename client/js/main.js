'use strict';

/* FATEBOUND — Application core
   Screen router, WebSocket client, audio init, toasts. */

import { SFX, state, ensureCtx } from './audio.js';

const APP = {
  ws: null,
  playerId: null,
  playerName: localStorage.getItem('fb_name') || 'Fatebound Player',
  roomCode: null,
  seat: null,
  reconnecting: false,
};

const screens = {};
let currentScreen = null;

function wsUrl() {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${location.host}/ws`;
}

function connect() {
  if (APP.ws && (APP.ws.readyState === 0 || APP.ws.readyState === 1)) return;
  APP.ws = new WebSocket(wsUrl());
  APP.ws.onopen = () => {
    console.log('[ws] connected');
    if (APP.roomCode && APP.playerName) {
      APP.ws.send(JSON.stringify({ type: 'reconnect', payload: { code: APP.roomCode, name: APP.playerName } }));
    }
  };
  APP.ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    onMessage(msg);
  };
  APP.ws.onclose = () => {
    APP.ws = null;
    if (!APP.reconnecting && APP.roomCode) {
      APP.reconnecting = true;
      setTimeout(() => { APP.reconnecting = false; connect(); }, 1500);
    }
  };
  APP.ws.onerror = (err) => console.error('[ws] error', err);
}

function send(type, payload) {
  if (APP.ws && APP.ws.readyState === 1) {
    APP.ws.send(JSON.stringify({ type, payload }));
  }
}

function onMessage(msg) {
  const { type, payload } = msg;
  switch (type) {
    case 'joined':
      APP.playerId = payload.playerId;
      APP.seat = payload.seat;
      APP.roomCode = payload.code;
      localStorage.setItem('fb_name', payload.name);
      APP.playerName = payload.name;
      screens.lobby.onJoined(payload);
      break;
    case 'reconnected':
      APP.playerId = payload.playerId;
      APP.seat = payload.seat;
      APP.roomCode = payload.code;
      screens.lobby.onRejoined(payload);
      break;
    case 'room_state':
      if (screens.lobby.isActive) screens.lobby.onRoomState(payload);
      break;
    case 'state':
      if (screens.battle.isActive) screens.battle.onState(payload);
      break;
    case 'game_over':
      if (screens.battle.isActive) screens.battle.onGameOver(payload);
      break;
    case 'error':
      toast(payload.message || 'Something went wrong.', 'warn');
      SFX.uiClick();
      break;
    case 'chat':
      if (screens.lobby.isActive) screens.lobby.onChat(payload);
      if (screens.battle.isActive) screens.battle.onChat(payload);
      break;
    case 'player_ready':
      if (screens.lobby.isActive) screens.lobby.onPlayerReady(payload);
      break;
    case 'system':
      toast(payload.message);
      break;
  }
}

function screen(id) { return screens[id]; }

function show(id) {
  if (screens[currentScreen] && screens[currentScreen].onHide) screens[currentScreen].onHide();
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  const el = document.getElementById('screen-' + id);
  if (!el) throw new Error('Unknown screen: ' + id);
  el.classList.add('active');
  currentScreen = id;
  if (screens[id].onShow) screens[id].onShow();
}

function toast(message, kind) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast' + (kind === 'warn' ? ' toast warn' : '');
  el.textContent = message;
  container.appendChild(el);
  SFX.uiClick();
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3200);
}

function register(id, mod) { screens[id] = mod; }

function initAudioOnce() {
  document.body.addEventListener('pointerdown', () => {
    ensureCtx();
  }, { once: true });
}

window.APP = { show, screen, send, toast, register, connect, state, SFX };

document.addEventListener('DOMContentLoaded', () => {
  initAudioOnce();
  connect();
});
