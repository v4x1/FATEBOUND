'use strict';

/* FATEBOUND — Multiplayer Lobby */

const LOBBY = { isActive: false };

function avatarEl(name, seat) {
  const s = srci(name);
  const colors = ['#ef4444', '#06b6d4', '#38bdf8', '#c084fc', '#f472b6', '#22d3ee'];
  const c = colors[s % colors.length];
  const initial = (name || '?').charAt(0).toUpperCase();
  return `<div class="player-avatar" style="background:linear-gradient(135deg, ${c}, ${darken(c)})">${initial}</div>`;
}
function srci(str) { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0; return h; }
function darken(c) {
  const m = c.match(/#([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);
  if (!m) return c;
  return '#' + [1,2,3].map(i => Math.max(0, parseInt(m[i], 16) - 40).toString(16).padStart(2, '0')).join('');
}

LOBBY.onShow = function () {
  LOBBY.isActive = true;
  render();
  if (!window.APP.roomCode) {
    window.APP.send('create', { name: window.APP.playerName });
  }
  document.getElementById('btn-ready').addEventListener('click', onReadyToggle);
  document.getElementById('btn-copy').addEventListener('click', onCopyCode);
  document.getElementById('btn-share').addEventListener('click', onShare);
  document.getElementById('btn-start').addEventListener('click', onStart);
  document.getElementById('btn-back').addEventListener('click', () => { window.AudioSFX.uiClick(); window.APP.show('menu'); });
  document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); onChatSend(); }
  });
  document.getElementById('btn-chat-send').addEventListener('click', onChatSend);
};

LOBBY.onHide = function () { LOBBY.isActive = false; };

LOBBY.onJoined = function (payload) { render(); };
LOBBY.onRejoined = function (payload) { render(); };
LOBBY.onRoomState = function (state) { render(state); };
LOBBY.onPlayerReady = function () { render(); };
LOBBY.onChat = function (p) { addChat(p.player, p.text); };

function render(state) {
  const box = document.getElementById('lobby-players');
  const codeEl = document.getElementById('lobby-code');
  const startBtn = document.getElementById('btn-start');
  const readyBtn = document.getElementById('btn-ready');
  const me = window.APP.playerId;
  const isHost = window.APP.roomCode && state && state.host === me;

  if (codeEl && state) codeEl.textContent = state.code;
  if (startBtn) startBtn.style.display = (isHost && state && !state.started) ? 'inline-flex' : 'none';
  if (startBtn) startBtn.disabled = state && state.started;
  if (readyBtn) {
    const p = state && state.players.find(pl => pl.id === me);
    readyBtn.textContent = (p && p.ready ? 'Ready ✓' : 'Ready');
    readyBtn.classList.toggle('active', p && p.ready);
    readyBtn.disabled = !!state?.started;
  }
  if (!box) return;
  box.innerHTML = '';
  const players = (state && state.players || []).slice();
  for (const p of players) {
    const el = document.createElement('div');
    el.className = 'player-entry' + (p.id === me ? ' me' : '') + (p.host ? ' host' : '');
    el.innerHTML = `
      <div class="entry-avatar">${avatarEl(p.name, p.seat)}</div>
      <div class="entry-info">
        <div class="entry-name">${escapeHtml(p.name)}${p.host ? ' <span class="host-badge">HOST</span>' : ''}</div>
        <div class="entry-status">${p.ready ? 'Ready' : p.connected === false ? 'Disconnected' : 'Waiting'}</div>
      </div>
      <div class="entry-ready">${p.ready ? '✓' : p.connected === false ? '—' : '○'}</div>
    `;
    box.appendChild(el);
  }
}

function onReadyToggle() {
  window.AudioSFX.uiClick();
  const readyBtn = document.getElementById('btn-ready');
  const ready = !readyBtn.classList.contains('active');
  window.APP.send('ready', { ready });
}

function onCopyCode() {
  const code = document.getElementById('lobby-code').textContent;
  const link = `${location.origin}?room=${code}`;
  navigator.clipboard.writeText(link).then(() => toast(`Room ${code} copied.`));
}

function onShare() {
  const code = document.getElementById('lobby-code').textContent;
  const link = `${location.origin}?room=${code}`;
  if (navigator.share) {
    navigator.share({ title: 'FATEBOUND Room', text: `Join my room ${code}`, url: link });
  } else {
    navigator.clipboard.writeText(link).then(() => toast('Room link copied.'));
  }
}

function onStart() {
  window.AudioSFX.uiClick();
  window.APP.send('start_game', {});
}

function onChatSend() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  window.APP.send('chat', { text });
  input.value = '';
}

function addChat(player, text) {
  const log = document.getElementById('chat-log');
  if (!log) return;
  const el = document.createElement('div');
  el.className = 'chat-line';
  el.innerHTML = `<span class="chat-name">${escapeHtml(player)}:</span> <span class="chat-text">${escapeHtml(text)}</span>`;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
}

function toast(m) { window.APP.toast(m); }
function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

window.APP.register('lobby', LOBBY);
