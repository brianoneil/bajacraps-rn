#!/usr/bin/env node

/**
 * Simple example client for testing the Baja Craps API
 * Run with: node examples/client-example.js
 */

const WebSocket = require('ws');

// Configuration
const API_BASE = 'http://localhost:3001';
const WS_BASE = 'ws://localhost:3001';
const BEARER_TOKEN = 'your-bearer-token-here'; // Replace with your actual token

// Helper function for API calls
async function apiCall(endpoint, method = 'GET', body = null) {
  const url = `${API_BASE}${endpoint}`;
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${BEARER_TOKEN}`,
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    
    console.log(`${method} ${endpoint}:`, response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    return data;
  } catch (error) {
    console.error(`Error calling ${endpoint}:`, error.message);
    return null;
  }
}

// WebSocket helper
function connectWebSocket(deviceId, roomId = null) {
  const wsUrl = `${WS_BASE}/ws?token=${BEARER_TOKEN}&deviceId=${deviceId}`;
  const ws = new WebSocket(wsUrl);

  ws.on('open', () => {
    console.log(`WebSocket connected for device ${deviceId}`);
    
    if (roomId) {
      // Join room immediately
      ws.send(JSON.stringify({
        type: 'join_room',
        roomId: roomId,
        timestamp: Date.now()
      }));
    }
  });

  ws.on('message', (data) => {
    const message = JSON.parse(data.toString());
    console.log(`WebSocket message for ${deviceId}:`, message);
  });

  ws.on('close', () => {
    console.log(`WebSocket disconnected for device ${deviceId}`);
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error for ${deviceId}:`, error.message);
  });

  return ws;
}

// Main example flow
async function runExample() {
  console.log('🎲 Baja Craps API Client Example\n');

  // Check server health
  console.log('1. Checking server health...');
  await apiCall('/health');
  console.log('');

  // Create a room
  console.log('2. Creating a room...');
  const createResponse = await apiCall('/api/game/create-room', 'POST', {
    playerName: 'Player 1',
    deviceId: 'device-123',
    targetScore: 5
  });

  if (!createResponse || !createResponse.success) {
    console.error('Failed to create room');
    return;
  }

  const { roomId, roomCode } = createResponse.data;
  console.log(`Room created: ${roomCode} (${roomId})\n`);

  // Connect WebSocket for Player 1
  console.log('3. Connecting Player 1 WebSocket...');
  const ws1 = connectWebSocket('device-123', roomId);
  
  // Wait a bit for connection
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Join room with Player 2
  console.log('4. Player 2 joining room...');
  const joinResponse = await apiCall('/api/game/join-room', 'POST', {
    roomCode: roomCode,
    playerName: 'Player 2',
    deviceId: 'device-456'
  });

  if (!joinResponse || !joinResponse.success) {
    console.error('Failed to join room');
    return;
  }

  const { playerId: player2Id } = joinResponse.data;
  console.log(`Player 2 joined with ID: ${player2Id}\n`);

  // Connect WebSocket for Player 2
  console.log('5. Connecting Player 2 WebSocket...');
  const ws2 = connectWebSocket('device-456', roomId);
  
  // Wait a bit for connection
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Get room info
  console.log('6. Getting room info...');
  await apiCall(`/api/game/room/${roomId}`);
  console.log('');

  // Simulate some dice rolls
  console.log('7. Simulating dice rolls...');
  
  // Player 1 rolls (should be current player)
  const rollResponse1 = await apiCall('/api/game/roll-dice', 'POST', {
    roomId: roomId,
    playerId: createResponse.data.gameState.players[0].id
  });
  
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Get server stats
  console.log('8. Getting server stats...');
  await apiCall('/api/game/stats');
  console.log('');

  // Close WebSocket connections
  setTimeout(() => {
    console.log('9. Closing connections...');
    ws1.close();
    ws2.close();
    console.log('Example complete! 🎉');
  }, 2000);
}

// Run the example
if (require.main === module) {
  // Check if fetch is available (Node.js 18+)
  if (typeof fetch === 'undefined') {
    console.error('This example requires Node.js 18+ with built-in fetch support');
    console.log('Alternatively, install node-fetch: npm install node-fetch');
    process.exit(1);
  }

  runExample().catch(console.error);
}

module.exports = { apiCall, connectWebSocket };
