# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Mobile App (root)
```bash
npm start          # Start Expo dev server
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
npm run lint       # Lint with expo lint
```

### API Server (`api/`)
```bash
cd api
npm run dev        # Run with tsx watch (hot reload)
npm run build      # Compile TypeScript to dist/
npm start          # Run compiled server
npm test           # Run Jest tests
```

### Tests (mobile app)
```bash
# No test runner configured at root — tests are in src/utils/__tests__/
# Run directly via: npx jest src/utils/__tests__/gameLogic.test.ts
```

## Architecture

### Mobile App

Expo Router with file-based routing in `/app`. The entire app is wrapped in two nested React context providers (declared in `app/_layout.tsx`):

```
ConnectionProvider (outer) → GameProvider (inner) → screens
```

**`ConnectionContext`** (`src/contexts/ConnectionContext.tsx`) — manages all multiplayer connection state. Owns the `ConnectionManager` instance, device ID, player names, room code, and opponent presence. Provides `createGame`, `joinGame`, `sendGameState`, and callback registration methods.

**`GameContext`** (`src/contexts/GameContext.tsx`) — manages all game state via `useReducer`. Uses two reducers: `gameReducer` (game state) and `settingsReducer` (settings). Persists player names and settings to `AsyncStorage`. In online mode, syncs game state by sending/receiving `GameStateUpdate` messages through `ConnectionContext`. Player names and turn enforcement are coordinated here.

### Connection Layer

`ConnectionManager` (`src/services/connection/ConnectionManager.ts`) is an abstract class defining the interface for all connection backends. Currently only `SupabaseConnection` is implemented; Bluetooth and WiFi are stubs.

`SupabaseConnection` uses Supabase Realtime (postgres_changes) to sync game state between devices. The online flow:
1. Host creates a game → 6-char room code generated → stored in `games` table
2. Guest joins by room code → `guest_id`/`guest_name` written to `games` row
3. Game state updates sent via `game_states` table with realtime subscriptions
4. Heartbeat via `host_last_seen`/`guest_last_seen` columns drives the presence indicator

### Game Logic

Pure functions in `src/utils/gameLogic.ts` — no side effects. Key functions: `rollDice`, `determineRollResult`, `calculateScoreChange`, `updateScores`, `shouldChangeTurn`, `checkGameEnd`. Score system: scores track the *lead* — one player's score increases when they score, the other's decreases; min score is 0.

### API Server (`api/`)

A standalone Express + WebSocket server in `api/src/`. This is an alternative/earlier multiplayer backend (not currently used by the app which uses Supabase directly). Has its own `GameService`, WebSocket message routing, and types.

### Supabase Schema

Three tables in `supabase/schema.sql`: `games` (room/session metadata), `game_states` (current game state snapshot), `game_history` (per-roll event log). All expire after 24 hours. RLS is enabled with open policies (no auth).

### Screen Structure

Screens live in `src/screens/` and are rendered by route files in `app/`. The main game is `CrapsBoardScreen`. `CreateGameScreen` and `JoinGameScreen` handle the online lobby flow and are presented as modals.
