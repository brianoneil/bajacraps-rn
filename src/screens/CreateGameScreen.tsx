import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Clipboard,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui/Button';
import { GradientBackground } from '../components/ui/GradientBackground';
import { Colors, Spacing, Typography } from '../constants/design';
import { useConnection } from '../contexts/ConnectionContext';

export function CreateGameScreen() {
  const router = useRouter();
  const { createGame, roomCode, connectionStatus, opponentInfo, disconnect } = useConnection();
  const [isCreating, setIsCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Create game when screen loads
    const initGame = async () => {
      setIsCreating(true);
      try {
        await createGame();
      } catch (error) {
        console.error('Error creating game:', error);
        Alert.alert('Error', 'Failed to create game. Please try again.');
        router.back();
      } finally {
        setIsCreating(false);
      }
    };

    initGame();

    // Cleanup on unmount
    return () => {
      if (connectionStatus === 'waiting_for_player') {
        disconnect();
      }
    };
  }, []);

  // Navigate to game when opponent joins (only once)
  useEffect(() => {
    if (opponentInfo && connectionStatus === 'connected' && !hasNavigated.current) {
      hasNavigated.current = true;
      // Give a moment to show the "Player joined" message
      setTimeout(() => {
        router.replace('/');
      }, 1500);
    }
  }, [opponentInfo, connectionStatus]);

  const handleCopyCode = () => {
    if (roomCode) {
      Clipboard.setString(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCancel = async () => {
    await disconnect();
    router.back();
  };

  if (isCreating) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.textPrimary} />
            <Text style={styles.loadingText}>Creating game...</Text>
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
            <MaterialCommunityIcons name="close" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Game</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {opponentInfo ? (
            // Player joined
            <View style={styles.successContainer}>
              <MaterialCommunityIcons
                name="check-circle"
                size={80}
                color="#10b981"
              />
              <Text style={styles.successTitle}>Player Joined!</Text>
              <Text style={styles.successSubtitle}>{opponentInfo.name}</Text>
              <Text style={styles.successMessage}>Starting game...</Text>
            </View>
          ) : (
            // Waiting for player
            <>
              <MaterialCommunityIcons
                name="wifi"
                size={80}
                color={Colors.textPrimary}
              />

              <Text style={styles.title}>Share this code with your friend</Text>

              {/* QR Code */}
              {roomCode && (
                <View style={styles.qrContainer}>
                  <View style={styles.qrCodeWrapper}>
                    <QRCode
                      value={roomCode}
                      size={180}
                      backgroundColor="white"
                      color="#000000"
                    />
                  </View>
                  <Text style={styles.qrLabel}>Scan to join</Text>
                </View>
              )}

              {/* Room Code Display */}
              <View style={styles.codeContainer}>
                <Text style={styles.roomCode} allowFontScaling={false}>{roomCode}</Text>
              </View>

              {/* Copy Button */}
              <TouchableOpacity
                style={styles.copyButton}
                onPress={handleCopyCode}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={copied ? 'check' : 'content-copy'}
                  size={24}
                  color={Colors.textPrimary}
                />
                <Text style={styles.copyButtonText}>
                  {copied ? 'Copied!' : 'Copy Code'}
                </Text>
              </TouchableOpacity>

              {/* Waiting indicator */}
              <View style={styles.waitingContainer}>
                <ActivityIndicator size="small" color={Colors.textPrimary} />
                <Text style={styles.waitingText}>Waiting for player to join...</Text>
              </View>

              {/* Instructions */}
              <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsTitle}>How to play online:</Text>
                <Text style={styles.instructionsText}>
                  1. Share the room code with your friend{'\n'}
                  2. They tap "Online" → "Join Game"{'\n'}
                  3. They enter the code{'\n'}
                  4. Game starts automatically!
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Cancel Button */}
        {!opponentInfo && (
          <View style={styles.footer}>
            <Button
              title="Cancel"
              onPress={handleCancel}
              variant="secondary"
              size="lg"
            />
          </View>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.lg,
    fontSize: Typography.lg,
    color: Colors.textPrimary,
  },
  title: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  qrCodeWrapper: {
    backgroundColor: 'white',
    padding: Spacing.md,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  qrLabel: {
    fontSize: Typography.sm,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  codeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: 16,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing['2xl'],
    marginBottom: Spacing.lg,
  },
  roomCode: {
    fontSize: 48,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    letterSpacing: 8,
    fontFamily: Typography.monospace,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: 12,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  copyButtonText: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  waitingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  waitingText: {
    fontSize: Typography.base,
    color: Colors.textPrimary,
    opacity: 0.8,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
  },
  instructionsTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: '#FFD700',
    marginBottom: Spacing.sm,
  },
  instructionsText: {
    fontSize: Typography.base,
    color: Colors.textPrimary,
    lineHeight: Typography.lineHeight.relaxed,
  },
  successContainer: {
    alignItems: 'center',
  },
  successTitle: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.bold,
    color: '#10b981',
    marginTop: Spacing.lg,
  },
  successSubtitle: {
    fontSize: Typography.xl,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  successMessage: {
    fontSize: Typography.lg,
    color: Colors.textPrimary,
    opacity: 0.8,
    marginTop: Spacing.xl,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
});

