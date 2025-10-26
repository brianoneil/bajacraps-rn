import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/game';

/**
 * Bearer token authentication middleware
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    const response: ApiResponse = {
      success: false,
      error: 'Access token required',
      timestamp: Date.now()
    };
    return res.status(401).json(response);
  }

  const expectedToken = process.env.BEARER_TOKEN;
  if (!expectedToken) {
    console.error('BEARER_TOKEN not configured in environment');
    const response: ApiResponse = {
      success: false,
      error: 'Server configuration error',
      timestamp: Date.now()
    };
    return res.status(500).json(response);
  }

  if (token !== expectedToken) {
    const response: ApiResponse = {
      success: false,
      error: 'Invalid access token',
      timestamp: Date.now()
    };
    return res.status(403).json(response);
  }

  next();
}

/**
 * WebSocket authentication helper
 */
export function authenticateWSToken(token: string): boolean {
  const expectedToken = process.env.BEARER_TOKEN;
  return expectedToken ? token === expectedToken : false;
}
