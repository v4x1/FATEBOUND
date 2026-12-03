# FATEBOUND

Premium anime-inspired multiplayer card battle game. Browser-based, server-authoritative,
real-time multiplayer via WebSockets. Gameplay inspired by the reference title God Field,
completely re-themed: fantasy, nature, elemental forces, weapons, equipment, creatures and
magical energy — zero religious content.

## Features

- **58 original cards** across 6 elements (Flame, Tide, Gale, Stone, Arcane, Colorless) and 5 types
  (Unit, Spell, Weapon, Armor, Shield). Every card has an original name, description, flavor text,
  deterministic SVG illustration, and a fully implemented effect.
- **Server-authoritative multiplayer**: rooms with 4-character codes, 2–4 players, host controls,
  ready system, turn synchronization, validated actions, reconnection without state loss.
- **Turn structure**: ready units, restore/grow mana (max 10), draw a card, then play cards and
  attack. Unit vs unit damage is simultaneous; units exhaust after attacking.
- **Combat**: armor reduces damage (with durability), shields block hits entirely, weapons empower
  direct attacks, decking out deals damage.
- **Victory**: last player standing wins.
- **UI**: animated main menu, multiplayer lobby with chat and shareable room links, anime-styled
  battlefield with per-player zones, HP/mana bars, equipment, battle log and chat.
- **Audio**: procedural Web Audio SFX (card draw, play, attack, block, damage, heal, destroy,
  victory/defeat, UI). Independent SFX/music volume; music off by default. Settings persisted to
  localStorage.
- **Accessibility**: reduced-motion support (CSS + JS setting).

## Tech stack

- Node.js, Express, `ws` (WebSocket), `uuid`
- Vanilla HTML/CSS/JS frontend (ES modules), no build step, no external assets
- All art is generated SVG; all sound is synthesized with the Web Audio API

## Running

```bash
npm install
npm start          # http://localhost:3000
```

Open the URL in two browser tabs (or two browsers) to create a room and join it. Room codes are
4 uppercase alphanumeric characters shown in the lobby; share the link with friends.

## Project structure

```
server.js              # HTTP + WebSocket server (static files, rooms, game hosting)
server/game/cards.js   # Complete card database (58 cards)
server/game/engine.js  # Game rules, state machine, effect application (server-authoritative)
client/index.html      # Shell: menu, lobby, battle, settings, how-to screens
client/js/audio.js     # Procedural Web Audio sound effects
client/js/cardArt.js   # Deterministic per-card SVG illustrations
client/js/cardComponent.js  # Card HTML renderer + generated rules text
client/js/main.js      # App router, WebSocket client, toasts
client/screens/*.js    # Screen controllers (menu, lobby, battle, settings, howtoplay)
client/css/*.css       # Design system, components, animations, screen layouts
docs/GAME_DESIGN.md    # Full game design document
```

## Roadmap status

Stage 1 (core engine & card system), Stage 2 (multiplayer rooms & synchronization),
Stage 3 (menu, lobby, battlefield UI), Stage 5 (animations & sound) are complete and
playable. Stage 4 (hand-authored card art — currently deterministic generated SVG),
Stage 6 (responsive polish & testing) and Stage 7 (final verification) are the remaining
polish layers; the game is fully playable now.
