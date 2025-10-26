import { Router, Request, Response } from 'express';
import { gameService } from '../services/gameService';
import { ApiResponse, CreateRoomResponse, JoinRoomResponse } from '../types/game';

const router = Router();

/**
 * POST /api/game/create-room
 * Create a new game room
 */
router.post('/create-room', (req: Request, res: Response) => {
  try {
    const { playerName, deviceId, targetScore = 5 } = req.body;

    if (!playerName || !deviceId) {
      const response: ApiResponse = {
        success: false,
        error: 'Player name and device ID are required',
        timestamp: Date.now()
      };
      return res.status(400).json(response);
    }

    if (typeof targetScore !== 'number' || targetScore < 1 || targetScore > 20) {
      const response: ApiResponse = {
        success: false,
        error: 'Target score must be between 1 and 20',
        timestamp: Date.now()
      };
      return res.status(400).json(response);
    }

    const room = gameService.createRoom(playerName, deviceId, targetScore);
    
    const responseData: CreateRoomResponse = {
      roomId: room.id,
      roomCode: room.code,
      gameState: room.gameState
    };

    const response: ApiResponse<CreateRoomResponse> = {
      success: true,
      data: responseData,
      timestamp: Date.now()
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating room:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      timestamp: Date.now()
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/game/join-room
 * Join an existing game room
 */
router.post('/join-room', (req: Request, res: Response) => {
  try {
    const { roomCode, playerName, deviceId } = req.body;

    if (!roomCode || !playerName || !deviceId) {
      const response: ApiResponse = {
        success: false,
        error: 'Room code, player name, and device ID are required',
        timestamp: Date.now()
      };
      return res.status(400).json(response);
    }

    const result = gameService.joinRoom(roomCode, playerName, deviceId);
    
    if (!result) {
      const response: ApiResponse = {
        success: false,
        error: 'Room not found or full',
        timestamp: Date.now()
      };
      return res.status(404).json(response);
    }

    const responseData: JoinRoomResponse = {
      roomId: result.room.id,
      playerId: result.playerId,
      gameState: result.room.gameState
    };

    const response: ApiResponse<JoinRoomResponse> = {
      success: true,
      data: responseData,
      timestamp: Date.now()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error joining room:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      timestamp: Date.now()
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/game/room/:roomId
 * Get room information
 */
router.get('/room/:roomId', (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const room = gameService.getRoom(roomId);

    if (!room) {
      const response: ApiResponse = {
        success: false,
        error: 'Room not found',
        timestamp: Date.now()
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: {
        roomId: room.id,
        roomCode: room.code,
        gameState: room.gameState,
        createdAt: room.createdAt,
        lastActivity: room.lastActivity
      },
      timestamp: Date.now()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting room:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      timestamp: Date.now()
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/game/roll-dice
 * Roll dice for current player
 */
router.post('/roll-dice', (req: Request, res: Response) => {
  try {
    const { roomId, playerId } = req.body;

    if (!roomId || !playerId) {
      const response: ApiResponse = {
        success: false,
        error: 'Room ID and player ID are required',
        timestamp: Date.now()
      };
      return res.status(400).json(response);
    }

    const result = gameService.rollDice(roomId, playerId);
    
    if (!result) {
      const response: ApiResponse = {
        success: false,
        error: 'Cannot roll dice at this time',
        timestamp: Date.now()
      };
      return res.status(400).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: {
        roll: result.roll,
        result: result.result,
        gameState: result.room.gameState
      },
      timestamp: Date.now()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error rolling dice:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      timestamp: Date.now()
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/game/stats
 * Get server statistics
 */
router.get('/stats', (req: Request, res: Response) => {
  try {
    const stats = gameService.getStats();
    
    const response: ApiResponse = {
      success: true,
      data: stats,
      timestamp: Date.now()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Error getting stats:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Internal server error',
      timestamp: Date.now()
    };
    res.status(500).json(response);
  }
});

export default router;
