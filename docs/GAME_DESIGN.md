# FATEBOUND — Game Design Document

## Vision
Premium, anime-inspired, colorful, family-friendly multiplayer card battle game.
Gameplay preserved from the reference title (God Field), completely re-themed:
no religious content — fantasy, nature, elemental forces, weapons, equipment,
creatures, and magical energy only.

## Players & Rooms
- 2–4 players per room (server-authoritative).
- Rooms identified by a 4-character alphanumeric code.
- Host controls: kick players, start game, settings.
- Reconnection: a disconnected player may rejoin the same room and resume.

## Core Resources
- **Life (HP):** each player starts with 25 life. Reduced by attacks/effects. At 0 → eliminated.
- **Mana (MP):** starts at 0/1. Max mana increases by 1 each turn (cap 10). Full restore at start of turn. 1 mana = play 1 cost.
- **Hand:** draw 1 card at the start of each turn. No hand size limit.
- **Deck:** 30 cards. If a player must draw from an empty deck, they take 1 damage per card drawn ("decking out").

## Deck Building
- 30 cards per deck.
- Maximum 2 copies of any single card by name.

## Card Types
1. **Unit** — cost / ATK / HP. Enters the field. Can attack once per turn (exhausts after attacking).
2. **Spell** — one-time effect, then discarded.
3. **Weapon** — equips to the owning player. Adds its ATK to the player's direct attacks. One weapon equipped at a time (replacing discards the old).
4. **Armor** — equips to the owning player. Reduces incoming damage by its value; has durability (charges), consumed on each hit blocked.
5. **Shield** — equips to the owning player. Blocks the next incoming attack/effect entirely, then breaks (discarded). One shield at a time.

## Elements
Flame, Tide, Gale, Stone, Arcane (neutral-magic), plus Colorless. Purely thematic for art/balance — no gameplay restriction.

## Turn Sequence (per active player)
1. **Start Phase:** ready (un-exhaust) all controlled units; restore mana to max; max mana += 1 (cap 10).
2. **Draw Phase:** draw 1 card.
3. **Main Phase:** play cards (pay mana), equip gear, use abilities, attack.
   - Attacks: choose a target — an enemy unit or an enemy player directly.
   - Unit vs Unit: both deal damage equal to their ATK simultaneously.
   - Unit vs Player: player takes attacker's ATK (+ equipped weapon ATK if the attacker is the player's own equipped weapon... i.e. the PLAYER attacks directly using weapon ATK).
   - Player direct attack: player attacks an enemy player for 1 + equipped weapon ATK.
4. **End Phase:** pass turn to next active player (skip eliminated players).

## Combat Calculations
- Damage dealt = attacker ATK (plus modifiers).
- Damage reduction = target's armor value (armor durability -1 per hit, min 0).
- Shield: prevents all damage from one instance, then breaks.
- Unit destroyed at 0 HP → graveyard.
- Player eliminated at 0 life → spectates; last player standing wins. If all remaining players eliminated simultaneously, it's a draw.

## Win Condition
Be the last player with life remaining. Concede option available.

## Card Database (sample, see server/game/cards.js)
All cards have independently written names/descriptions/effects. Every effect is
implemented as engine code keyed by an effect id — no placeholder effects.

## Multiplayer (Server-Authoritative)
- The server owns the full game state; clients only send intent (play card, attack, end turn, etc.).
- Server validates every action (turn ownership, mana cost, target legality, exhaustion, etc.).
- State diffs broadcast to all room members in real time.
- Reconnection resumes state without penalty; duplicate actions ignored via action sequencing.