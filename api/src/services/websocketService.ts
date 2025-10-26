import WebSocket from 'ws';
import { IncomingMessage } from 'http';
import { WSMessage, WSMessageType } from '../types/game';
import { authenticateWSToken } from '../middleware/auth';
import { gameService } from './gameService';

interface AuthenticatedWebSocket extends WebSocket {
  roomId?: string;
  playerId?: string;
  deviceId?: string;
}

/**
 * WebSocket service for real-time game communication
 */
class WebSocketService {
  private wss: WebSocket.Server | null = null;
  private clients: Map<string, AuthenticatedWebSocket> = new Map();

  /**
   * Initialize WebSocket server
   */
  initialize(server: any) {
    this.wss = new WebSocket.Server({
      server,
      path: '/ws',
      verifyClient: this.verifyClient.bind(this)
    });

    this.wss.on('connection', this.handleConnection.bind(this));
    console.log('WebSocket server initialized on /ws');
  }

  /**
   * Verify client authentication
   */
  private verifyClient(info: { origin: string; secure: boolean; req: IncomingMessage }): boolean {
    const url = new URL(info.req.url || '', `http://${info.req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (!token) {
      console.log('WebSocket connection rejected: No token provided');
      return false;
    }

    if (!authenticateWSToken(token)) {
      console.log('WebSocket connection rejected: Invalid token');
      return false;
    }

    return true;
  }

  /**
   * Handle new WebSocket connection
   */
  private handleConnection(ws: AuthenticatedWebSocket, req: IncomingMessage) {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const deviceId = url.searchParams.get('deviceId') || 'unknown';
    
    ws.deviceId = deviceId;
    const clientId = `${deviceId}-${Date.now()}`;
    this.clients.set(clientId, ws);

    console.log(`WebSocket client connected: ${clientId}`);

    ws.on('message', (data: WebSocket.Data) => {
      this.handleMessage(ws, data, clientId);
    });

    ws.on('close', () => {
      this.handleDisconnection(ws, clientId);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for client ${clientId}:`, error);
    });

    // Send welcome message
    this.sendMessage(ws, {
      type: 'game_state_update',
      data: { connected: true },
      timestamp: Date.now()
    });
  }

  /**
   * Handle incoming WebSocket message
   */
  private handleMessage(ws: AuthenticatedWebSocket, data: WebSocket.Data, clientId: string) {
    try {
      const message: WSMessage = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'join_room':
          this.handleJoinRoom(ws, message, clientId);
          break;
        case 'leave_room':
          this.handleLeaveRoom(ws, message, clientId);
          break;
        case 'roll_dice':
          this.handleRollDice(ws, message, clientId);
          break;
        default:
          this.sendError(ws, `Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error(`Error parsing WebSocket message from ${clientId}:`, error);
      this.sendError(ws, 'Invalid message format');
    }
  }

  /**
   * Handle join room request
   */
  private handleJoinRoom(ws: AuthenticatedWebSocket, message: WSMessage, clientId: string) {
    const { roomId } = message;
    if (!roomId) {
      this.sendError(ws, 'Room ID required');
      return;
    }

    const room = gameService.getRoom(roomId);
    if (!room) {
      this.sendError(ws, 'Room not found');
      return;
    }

    // Find player by device ID
    const player = room.gameState.players.find(p => p.deviceId === ws.deviceId);
    if (!player) {
      this.sendError(ws, 'Player not found in room');
      return;
    }

    ws.roomId = roomId;
    ws.playerId = player.id;

    // Notify all clients in room about the connection
    this.broadcastToRoom(roomId, {
      type: 'player_joined',
      roomId,
      playerId: player.id,
      data: { player },
      timestamp: Date.now()
    });

    // Send current game state to the joining client
    this.sendMessage(ws, {
      type: 'game_state_update',
      roomId,
      data: { gameState: room.gameState },
      timestamp: Date.now()
    });

    console.log(`Client ${clientId} joined room ${roomId} as player ${player.name}`);
  }

  /**
   * Handle leave room request
   */
  private handleLeaveRoom(ws: AuthenticatedWebSocket, message: WSMessage, clientId: string) {
    if (!ws.roomId || !ws.playerId) {
      this.sendError(ws, 'Not in a room');
      return;
    }

    const success = gameService.leaveRoom(ws.roomId, ws.playerId);
    if (success) {
      this.broadcastToRoom(ws.roomId, {
        type: 'player_left',
        roomId: ws.roomId,
        playerId: ws.playerId,
        data: {},
        timestamp: Date.now()
      });
    }

    ws.roomId = undefined;
    ws.playerId = undefined;

    console.log(`Client ${clientId} left room`);
  }

  /**
   * Handle roll dice request
   */
  private handleRollDice(ws: AuthenticatedWebSocket, message: WSMessage, clientId: string) {
    if (!ws.roomId || !ws.playerId) {
      this.sendError(ws, 'Not in a room');
      return;
    }

    const result = gameService.rollDice(ws.roomId, ws.playerId);
    if (!result) {
      this.sendError(ws, 'Cannot roll dice at this time');
      return;
    }

    // Broadcast updated game state to all clients in room
    this.broadcastToRoom(ws.roomId, {
      type: 'game_state_update',
      roomId: ws.roomId,
      data: { 
        gameState: result.room.gameState,
        roll: result.roll,
        result: result.result
      },
      timestamp: Date.now()
    });

    console.log(`Client ${clientId} rolled dice in room ${ws.roomId}`);
  }

  /**
   * Handle client disconnection
   */
  private handleDisconnection(ws: AuthenticatedWebSocket, clientId: string) {
    this.clients.delete(clientId);

    if (ws.roomId && ws.playerId) {
      // Don't automatically remove player from room on disconnect
      // They might reconnect. Room cleanup will handle abandoned rooms.
      this.broadcastToRoom(ws.roomId, {
        type: 'player_left',
        roomId: ws.roomId,
        playerId: ws.playerId,
        data: { temporary: true },
        timestamp: Date.now()
      });
    }

    console.log(`WebSocket client disconnected: ${clientId}`);
  }

  /**
   * Send message to specific WebSocket
   */
  private sendMessage(ws: WebSocket, message: WSMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  /**
   * Send error message to specific WebSocket
   */
  private sendError(ws: WebSocket, error: string) {
    this.sendMessage(ws, {
      type: 'error',
      data: { error },
      timestamp: Date.now()
    });
  }

  /**
   * Broadcast message to all clients in a room
   */
  private broadcastToRoom(roomId: string, message: WSMessage) {
    for (const client of this.clients.values()) {
      if (client.roomId === roomId) {
        this.sendMessage(client, message);
      }
    }
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount(): number {
    return this.clients.size;
  }
}

export const websocketService = new WebSocketService();
