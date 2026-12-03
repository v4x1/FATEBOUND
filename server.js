'use strict';

const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const engine = require('./server/game/engine');
const { allCards } = require('./server/game/cards');

const PORT = process.env.PORT || 3000;
const ROOM_CODE_LENGTH = 4;

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// ---------------------------------------------------------------------------
// Room / connection bookkeeping
// ---------------------------------------------------------------------------

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const rooms = new Map(); // code -> { code, host, game, players: Map<ws, {id,name,seat}> }

function broadcastRoom(room, message) {
  const data = JSON.stringify(message);
  for (const ws of room.players.keys()) {
    if (ws.readyState === 1) ws.send(data);
  }
}

function broadcastRoomExcept(room, message, exceptWs) {
  const data = JSON.stringify(message);
  for (const ws of room.players.keys()) {
    if (ws !== exceptWs && ws.readyState === 1) ws.send(data);
  }
}

function buildRoomState(room) {
  const entries = [];
  for (const [ws, info] of room.players) {
    entries.push({ id: info.id, name: info.name, seat: info.seat, host: info.id === room.host, connected: ws.readyState === 1 });
  }
  entries.sort((a, b) => a.seat - b.seat);
  return { code: room.code, host: room.host, players: entries, started: !!room.game };
}

function sendRoomState(room) {
  broadcastRoom(room, { type: 'room_state', payload: buildRoomState(room) });
}

function broadcastGame(room) {
  if (!room.game) return;
  const game = room.game;
  for (const [ws, info] of room.players) {
    if (ws.readyState !== 1) continue;
    ws.send(JSON.stringify({ type: 'state', payload: engine.publicState(game, info.id) }));
  }
}

// ---------------------------------------------------------------------------
// Deck generation (server-authoritative, random valid deck)
// ---------------------------------------------------------------------------

function generateRandomDeck() {
  const pool = allCards().map(c => c.id);
  const chosen = shuffle(pool.slice()).slice(0, 15);
  const deck = [];
  for (const id of chosen) deck.push(id, id);
  return shuffle(deck);
}

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// Game action handler
// ---------------------------------------------------------------------------

function handleGameAction(room, playerId, action) {
  const game = room.game;
  if (!game || game.status !== 'playing') throw new Error('Game not active');
  const player = engine.playerById(game, playerId);
  if (!player) throw new Error('Player not in game');
  if (engine.currentPlayer(game).id !== playerId && action.kind !== 'concede') {
    throw new Error('Not your turn');
  }

  let events;
  switch (action.kind) {
    case 'play_card': {
      if (!action.instanceId) throw new Error('Missing card instance');
      events = engine.playCard(game, player, action.instanceId, action.targets || []);
      break;
    }
    case 'attack_unit': {
      events = engine.attackUnit(game, action.attackerId, action.targetId);
      break;
    }
    case 'attack_player': {
      events = engine.attackPlayer(game, action.attackerId || 'hero', action.targetPlayerId);
      break;
    }
    case 'end_turn': {
      events = engine.endTurnAction(game);
      break;
    }
    case 'concede': {
      events = [];
      engine.eliminatePlayer(game, player, events);
      events.push({ kind: 'concede', player: playerId });
      break;
    }
    default:
      throw new Error('Unknown action kind');
  }

  for (const e of events) game.log.push({ t: Date.now(), ...e });
  broadcastGame(room);
  if (game.status === 'ended') {
    broadcastRoom(room, { type: 'game_over', payload: { winnerId: game.winnerId } });
  }
  return events;
}

// ---------------------------------------------------------------------------
// WebSocket
// ---------------------------------------------------------------------------

wss.on('connection', (ws) => {
  ws.playerId = null;
  ws.roomCode = null;

  ws.on('message', (raw) => {
    let message;
    try { message = JSON.parse(raw); } catch (e) { return send(ws, 'error', { message: 'Invalid message' }); }
    const { type, payload } = message;

    try {
      switch (type) {
        case 'create': {
          const name = payload && payload.name ? String(payload.name).slice(0, 24) : 'Guest';
          const code = generateRoomCode();
          const room = { code, host: null, game: null, players: new Map() };
          const playerId = uuidv4();
          room.players.set(ws, { id: playerId, name, seat: 0 });
          room.host = playerId;
          rooms.set(code, room);
          ws.playerId = playerId; ws.roomCode = code;
          send(ws, 'joined', { code, playerId, name, seat: 0, host: true, room: buildRoomState(room) });
          sendRoomState(room);
          break;
        }
        case 'join': {
          const code = String(payload && payload.code).toUpperCase();
          const name = payload && payload.name ? String(payload.name).slice(0, 24) : 'Guest';
          const room = rooms.get(code);
          if (!room) return send(ws, 'error', { message: 'Room not found' });
          if (room.game && room.game.status === 'playing') return send(ws, 'error', { message: 'Game already in progress' });
          if ([...room.players.values()].some(p => p.name === name)) return send(ws, 'error', { message: 'Name taken in this room' });
          if (room.players.size >= 4) return send(ws, 'error', { message: 'Room full' });
          const playerId = uuidv4();
          const seat = room.players.size;
          room.players.set(ws, { id: playerId, name, seat });
          ws.playerId = playerId; ws.roomCode = code;
          send(ws, 'joined', { code, playerId, name, seat, host: false, room: buildRoomState(room) });
          sendRoomState(room);
          break;
        }
        case 'reconnect': {
          const code = String(payload && payload.code).toUpperCase();
          const name = String(payload && payload.name);
          const room = rooms.get(code);
          if (!room) return send(ws, 'error', { message: 'Room not found' });
          const info = [...room.players.values()].find(p => p.name === name);
          if (!info) return send(ws, 'error', { message: 'Player not found in room' });
          const oldWs = [...room.players.keys()].find(w => room.players.get(w).id === info.id);
          if (oldWs) { oldWs.playerId = null; oldWs.roomCode = null; room.players.delete(oldWs); }
          room.players.set(ws, info);
          ws.playerId = info.id; ws.roomCode = code;
          send(ws, 'reconnected', { code, playerId: info.id, name: info.name, seat: info.seat, host: info.id === room.host, room: buildRoomState(room) });
          sendRoomState(room);
          if (room.game) ws.send(JSON.stringify({ type: 'state', payload: engine.publicState(room.game, info.id) }));
          break;
        }
        case 'set_name': {
          if (!ws.playerId) return;
          const room = rooms.get(ws.roomCode);
          const entry = [...room.players.entries()].find(([w]) => w === ws);
          if (!entry) return;
          const oldInfo = entry[1];
          const newName = String(payload.name).slice(0, 24);
          if ([...room.players.values()].some(p => p.id !== oldInfo.id && p.name === newName)) {
            return send(ws, 'error', { message: 'Name taken' });
          }
          oldInfo.name = newName;
          sendRoomState(room);
          break;
        }
        case 'ready': {
          if (!ws.playerId) return;
          const room = rooms.get(ws.roomCode);
          broadcastRoomExcept(room, { type: 'player_ready', payload: { playerId: ws.playerId, ready: !!payload.ready } }, ws);
          break;
        }
        case 'start_game': {
          if (!ws.playerId) return;
          const room = rooms.get(ws.roomCode);
          if (room.host !== ws.playerId) return send(ws, 'error', { message: 'Only the host can start' });
          if (room.players.size < 2) return send(ws, 'error', { message: 'Need at least 2 players' });
          if (room.game) return send(ws, 'error', { message: 'Game already started' });
          const players = [...room.players.entries()].sort((a, b) => a[1].seat - b[1].seat).map(([ws, info]) => ({
            id: info.id, name: info.name, seat: info.seat, deck: generateRandomDeck(),
          }));
          const game = engine.createGameState({ id: uuidv4(), code: room.code }, players);
          room.game = game;
          const events = [];
          engine.startTurn(game, events);
          engine.drawPhase(game, events);
          for (const e of events) game.log.push({ t: Date.now(), ...e });
          broadcastGame(room);
          break;
        }
        case 'action': {
          if (!ws.playerId) return;
          const room = rooms.get(ws.roomCode);
          handleGameAction(room, ws.playerId, payload);
          break;
        }
        case 'chat': {
          if (!ws.playerId) return;
          const room = rooms.get(ws.roomCode);
          const info = [...room.players.values()].find(p => p.id === ws.playerId);
          broadcastRoom(room, { type: 'chat', payload: { player: info.name, text: String(payload.text).slice(0, 200) } });
          break;
        }
        default:
          send(ws, 'error', { message: 'Unknown message type' });
      }
    } catch (err) {
      send(ws, 'error', { message: err.message });
    }
  });

  ws.on('close', () => {
    if (!ws.roomCode) return;
    const room = rooms.get(ws.roomCode);
    if (!room) return;
    const leftName = [...room.players.values()].find(p => p.id === ws.playerId);
    room.players.delete(ws);
    if (room.players.size === 0) {
      rooms.delete(ws.roomCode);
    } else if (room.host === ws.playerId) {
      const first = [...room.players.values()][0];
      room.host = first.id;
      sendRoomState(room);
      broadcastRoom(room, { type: 'system', payload: { message: `${leftName ? leftName.name : 'A player'} disconnected. ${first.name} is now host.` } });
    } else {
      broadcastRoom(room, { type: 'system', payload: { message: `${leftName ? leftName.name : 'A player'} disconnected.` } });
    }
    sendRoomState(room);
    ws.playerId = null; ws.roomCode = null;
  });
});

function send(ws, type, payload) {
  if (ws.readyState === 1) ws.send(JSON.stringify({ type, payload }));
}

// ---------------------------------------------------------------------------
// HTTP routes
// ---------------------------------------------------------------------------

app.get('/api/cards', (_req, res) => {
  res.json({ cards: allCards().map(c => ({
    id: c.id, code: c.code, name: c.name, type: c.type, element: c.element,
    cost: c.cost, atk: c.atk, hp: c.hp, rarity: c.rarity, flavor: c.flavor, artwork: c.artwork,
  })) });
});

app.get('/health', (_req, res) => res.send('ok'));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

server.listen(PORT, () => {
  console.log(`FATEBOUND server listening on http://localhost:${PORT}`);
});
