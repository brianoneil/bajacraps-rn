import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ConnectionManager,
  ConnectionMode,
  ConnectionStatus,
  GameInfo,
  GameStateUpdate,
  PlayerInfo,
} from '../services/connection/ConnectionManager';
import { SupabaseConnection } from '../services/connection/SupabaseConnection';
import { getDeviceId } from '../services/deviceService';

interface ConnectionContextType {
  // Connection state
  connectionMode: ConnectionMode;
  connectionStatus: ConnectionStatus;
  isConnected: boolean;
  roomCode: string | null;
  gameInfo: GameInfo | null;
  opponentIsActive: boolean; // True if opponent's heartbeat is recent

  // Player info
  myPlayerId: string;
  myPlayerName: string;
  opponentInfo: PlayerInfo | null;
  isHost: boolean;

  // Connection methods
  setConnectionMode: (mode: ConnectionMode) => void;
  setOnlineName: (name: string) => void;
  createGame: () => Promise<string>;
  joinGame: (code: string) => Promise<boolean>;
  disconnect: () => Promise<void>;
  sendGameState: (update: GameStateUpdate) => Promise<void>;

  // Callbacks
  onGameStateReceived: (callback: (update: GameStateUpdate) => void) => void;
  onPlayerJoined: (callback: (player: PlayerInfo) => void) => void;
  onPlayerLeft: (callback: () => void) => void;
  onConnectionError: (callback: (error: Error) => void) => void;
  onOpponentPresenceChanged: (callback: (isActive: boolean) => void) => void;
}

const ConnectionContext = createContext<ConnectionContextType | null>(null);

export function ConnectionProvider({ children }: { children: React.ReactNode }) {
  const [connectionMode, setConnectionModeState] = useState<ConnectionMode>('local');
  const [connectionManager, setConnectionManager] = useState<ConnectionManager | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>('');
  const [myPlayerName, setMyPlayerName] = useState<string>('');
  const [opponentInfo, setOpponentInfo] = useState<PlayerInfo | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [opponentIsActive, setOpponentIsActive] = useState(false);
  
  // Initialize device ID on mount (name will be set by GameContext from settings)
  useEffect(() => {
    const initDevice = async () => {
      const deviceId = await getDeviceId();
      setMyPlayerId(deviceId);
      console.log('Device initialized:', { deviceId });
    };

    initDevice();
  }, []);
  
  // Initialize connection manager when mode changes
  const setConnectionMode = async (mode: ConnectionMode) => {
    // Disconnect from current connection if any
    if (connectionManager) {
      await connectionManager.disconnect();
    }
    
    setConnectionModeState(mode);
    
    if (mode === 'local') {
      setConnectionManager(null);
      setConnectionStatus('disconnected');
      return;
    }
    
    // Create new connection manager based on mode
    let manager: ConnectionManager | null = null;
    
    switch (mode) {
      case 'supabase':
        console.log('🎮 Creating SupabaseConnection with name:', myPlayerName);
        manager = new SupabaseConnection({
          mode: 'supabase',
          deviceId: myPlayerId,
          deviceName: myPlayerName,
        });
        break;
      case 'bluetooth':
        // TODO: Implement BluetoothConnection
        console.warn('Bluetooth not yet implemented');
        break;
      case 'wifi':
        // TODO: Implement LocalWiFiConnection
        console.warn('Local WiFi not yet implemented');
        break;
    }
    
    if (manager) {
      // Set up callbacks
      manager.onPlayerJoined((player) => {
        console.log('Player joined:', player);
        setOpponentInfo(player);
        setConnectionStatus('connected');
        setOpponentIsActive(true); // Assume active when they first join
      });

      manager.onPlayerLeft(() => {
        console.log('Player left');
        setOpponentInfo(null);
        setConnectionStatus('disconnected');
        setOpponentIsActive(false);
      });

      manager.onConnectionError((error) => {
        console.error('Connection error:', error);
        setConnectionStatus('error');
      });

      manager.onOpponentPresenceChanged((isActive) => {
        console.log('Opponent presence changed:', isActive);
        setOpponentIsActive(isActive);
      });

      setConnectionManager(manager);
    }
  };
  
  // Create a new game
  const createGame = async (): Promise<string> => {
    if (!connectionManager) {
      throw new Error('No connection manager initialized');
    }
    
    try {
      setConnectionStatus('connecting');
      const code = await connectionManager.createGame();
      setRoomCode(code);
      setIsHost(true);
      setConnectionStatus('waiting_for_player');
      
      // Get game info
      const info = await connectionManager.getGameInfo();
      setGameInfo(info);
      
      return code;
    } catch (error) {
      setConnectionStatus('error');
      throw error;
    }
  };
  
  // Join an existing game
  const joinGame = async (code: string): Promise<boolean> => {
    if (!connectionManager) {
      throw new Error('No connection manager initialized');
    }
    
    try {
      setConnectionStatus('connecting');
      const success = await connectionManager.joinGame(code);
      
      if (success) {
        setRoomCode(code);
        setIsHost(false);
        setConnectionStatus('connected');
        
        // Get game info
        const info = await connectionManager.getGameInfo();
        setGameInfo(info);
        
        // Set opponent info (host)
        if (info) {
          setOpponentInfo({
            id: info.hostId,
            name: info.hostName,
            isHost: true,
            score: 0,
          });
        }
      } else {
        setConnectionStatus('error');
      }
      
      return success;
    } catch (error) {
      setConnectionStatus('error');
      throw error;
    }
  };
  
  // Disconnect from current game
  const disconnect = async (): Promise<void> => {
    if (connectionManager) {
      await connectionManager.disconnect();
    }
    
    setConnectionStatus('disconnected');
    setRoomCode(null);
    setGameInfo(null);
    setOpponentInfo(null);
    setIsHost(false);
  };
  
  // Send game state update
  const sendGameState = async (update: GameStateUpdate): Promise<void> => {
    if (!connectionManager) {
      throw new Error('No connection manager initialized');
    }
    
    await connectionManager.sendGameState(update);
  };
  
  // Register callbacks
  const onGameStateReceived = (callback: (update: GameStateUpdate) => void) => {
    if (connectionManager) {
      connectionManager.onGameStateReceived(callback);
    }
  };
  
  const onPlayerJoined = (callback: (player: PlayerInfo) => void) => {
    if (connectionManager) {
      connectionManager.onPlayerJoined(callback);
    }
  };
  
  const onPlayerLeft = (callback: () => void) => {
    if (connectionManager) {
      connectionManager.onPlayerLeft(callback);
    }
  };
  
  const onConnectionError = (callback: (error: Error) => void) => {
    if (connectionManager) {
      connectionManager.onConnectionError(callback);
    }
  };

  const onOpponentPresenceChanged = (callback: (isActive: boolean) => void) => {
    if (connectionManager) {
      connectionManager.onOpponentPresenceChanged(callback);
    }
  };

  // Update online name
  const setOnlineName = (name: string) => {
    console.log('🏷️  setOnlineName called with:', name);
    setMyPlayerName(name);
    // Update the connection manager's name if it exists
    if (connectionManager) {
      console.log('🏷️  Updating existing connection manager name to:', name);
      connectionManager.updateDeviceName(name);
    } else {
      console.log('🏷️  No connection manager yet, just updating state');
    }
  };

  const value: ConnectionContextType = {
    connectionMode,
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    roomCode,
    gameInfo,
    opponentIsActive,
    myPlayerId,
    myPlayerName,
    opponentInfo,
    isHost,
    setConnectionMode,
    setOnlineName,
    createGame,
    joinGame,
    disconnect,
    sendGameState,
    onGameStateReceived,
    onPlayerJoined,
    onPlayerLeft,
    onConnectionError,
    onOpponentPresenceChanged,
  };
  
  return (
    <ConnectionContext.Provider value={value}>
      {children}
    </ConnectionContext.Provider>
  );
}

export function useConnection() {
  const context = useContext(ConnectionContext);
  if (!context) {
    throw new Error('useConnection must be used within ConnectionProvider');
  }
  return context;
}

