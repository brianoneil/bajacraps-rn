import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import dotenv from 'dotenv';

import { authenticateToken } from './middleware/auth';
import gameRoutes from './routes/game';
import { websocketService } from './services/websocketService';
import { gameService } from './services/gameService';
import { ApiResponse } from './types/game';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
  'http://localhost:3000',
  'http://localhost:8081'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  const response: ApiResponse = {
    success: true,
    data: {
      status: 'healthy',
      timestamp: Date.now(),
      uptime: process.uptime(),
      version: '1.0.0'
    },
    timestamp: Date.now()
  };
  res.json(response);
});

// API routes (with authentication)
app.use('/api/game', authenticateToken, gameRoutes);

// 404 handler
app.use('*', (req, res) => {
  const response: ApiResponse = {
    success: false,
    error: 'Endpoint not found',
    timestamp: Date.now()
  };
  res.status(404).json(response);
});

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  
  const response: ApiResponse = {
    success: false,
    error: 'Internal server error',
    timestamp: Date.now()
  };
  
  res.status(500).json(response);
});

// Initialize WebSocket service
websocketService.initialize(server);

// Cleanup old rooms every 10 minutes
setInterval(() => {
  const timeoutMinutes = parseInt(process.env.ROOM_TIMEOUT_MINUTES || '60');
  gameService.cleanupOldRooms(timeoutMinutes);
}, 10 * 60 * 1000);

// Start server
server.listen(PORT, () => {
  console.log(`🎲 Baja Craps API Server running on port ${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}/ws`);
  console.log(`🔒 Authentication: Bearer token required`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  if (!process.env.BEARER_TOKEN) {
    console.warn('⚠️  WARNING: BEARER_TOKEN not set in environment variables!');
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
