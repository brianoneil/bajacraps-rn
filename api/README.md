# Baja Craps Multiplayer API

A simple Node.js/Express API server for connecting Baja Craps games across multiple devices with real-time synchronization.

## Features

- 🎮 **Multiplayer Game Rooms**: Create and join game rooms with 6-digit codes
- 🔒 **Bearer Token Authentication**: Secure API endpoints with token-based auth
- ⚡ **Real-time Sync**: WebSocket-based real-time game state synchronization
- 🎲 **Complete Game Logic**: Full Baja Craps game rules implementation
- 🧹 **Auto Cleanup**: Automatic cleanup of inactive rooms
- 📊 **Statistics**: Server and game statistics endpoints

## Quick Start

### 1. Installation

```bash
cd api
npm install
```

### 2. Environment Setup

Copy the example environment file and configure:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
PORT=3001
NODE_ENV=development
BEARER_TOKEN=your-secure-bearer-token-here
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081
```

### 3. Development

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## API Endpoints

All API endpoints require Bearer token authentication:

```
Authorization: Bearer your-bearer-token-here
```

### Game Management

#### Create Room
```http
POST /api/game/create-room
Content-Type: application/json

{
  "playerName": "Player 1",
  "deviceId": "device-123",
  "targetScore": 5
}
```

#### Join Room
```http
POST /api/game/join-room
Content-Type: application/json

{
  "roomCode": "123456",
  "playerName": "Player 2", 
  "deviceId": "device-456"
}
```

#### Get Room Info
```http
GET /api/game/room/{roomId}
```

#### Roll Dice
```http
POST /api/game/roll-dice
Content-Type: application/json

{
  "roomId": "room-uuid",
  "playerId": "player-uuid"
}
```

#### Server Stats
```http
GET /api/game/stats
```

### Health Check
```http
GET /health
```

## WebSocket Connection

Connect to WebSocket for real-time updates:

```
ws://localhost:3001/ws?token=your-bearer-token&deviceId=device-123
```

### WebSocket Messages

#### Join Room
```json
{
  "type": "join_room",
  "roomId": "room-uuid",
  "timestamp": 1234567890
}
```

#### Roll Dice
```json
{
  "type": "roll_dice",
  "timestamp": 1234567890
}
```

#### Game State Updates (Received)
```json
{
  "type": "game_state_update",
  "roomId": "room-uuid",
  "data": {
    "gameState": { ... },
    "roll": { "die1": 3, "die2": 4, "total": 7 },
    "result": "point"
  },
  "timestamp": 1234567890
}
```

## Game Flow

1. **Create Room**: Player 1 creates a room and gets a 6-digit code
2. **Join Room**: Player 2 joins using the room code
3. **Game Starts**: When 2 players are in the room, game begins
4. **Real-time Play**: Players take turns rolling dice with live updates
5. **Game End**: First player to reach target score wins

## Security

- Bearer token authentication on all API endpoints
- WebSocket token verification
- CORS protection with configurable origins
- Helmet.js security headers
- Input validation and sanitization

## Configuration

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment | `development` |
| `BEARER_TOKEN` | API authentication token | Required |
| `ALLOWED_ORIGINS` | CORS allowed origins | `http://localhost:3000,http://localhost:8081` |
| `MAX_ROOMS` | Maximum concurrent rooms | `100` |
| `ROOM_TIMEOUT_MINUTES` | Room cleanup timeout | `60` |
| `MAX_PLAYERS_PER_ROOM` | Players per room | `2` |

## Development

### Project Structure

```
api/
├── src/
│   ├── middleware/     # Authentication middleware
│   ├── routes/         # API route handlers
│   ├── services/       # Business logic services
│   ├── types/          # TypeScript type definitions
│   └── server.ts       # Main server file
├── dist/               # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

### Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Deployment

1. Set production environment variables
2. Build the project: `npm run build`
3. Start the server: `npm start`

For production deployment, consider:
- Using a process manager like PM2
- Setting up a reverse proxy (nginx)
- Using a proper database instead of in-memory storage
- Implementing rate limiting
- Adding monitoring and logging

## License

MIT
