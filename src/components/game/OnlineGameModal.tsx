import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    Animated,
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { Colors, Spacing, Typography } from '../../constants/design';
import { useConnection } from '../../contexts/ConnectionContext';
import { Button } from '../ui/Button';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface OnlineGameModalProps {
  visible: boolean;
  onClose: () => void;
}

export function OnlineGameModal({
  visible,
  onClose,
}: OnlineGameModalProps) {
  const router = useRouter();
  const {
    setConnectionMode,
    isConnected,
    roomCode,
    myPlayerName,
    opponentInfo,
    isHost,
    disconnect,
    opponentIsActive,
  } = useConnection();
  const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (visible) {
      // Slide up
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 10,
      }).start();
    } else {
      // Slide down
      Animated.spring(slideAnim, {
        toValue: SCREEN_HEIGHT,
        useNativeDriver: true,
        tension: 50,
        friction: 10,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleCreateGame = () => {
    setConnectionMode('supabase');
    onClose();
    router.push('/create-game');
  };

  const handleJoinGame = () => {
    setConnectionMode('supabase');
    onClose();
    router.push('/join-game');
  };

  const handleLeaveGame = async () => {
    await disconnect();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                styles.modalContainer,
                {
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Handle Bar */}
              <View style={styles.handleBar} />

              {/* Header */}
              <View style={styles.header}>
                <MaterialCommunityIcons
                  name="wifi"
                  size={32}
                  color={Colors.textPrimary}
                />
                <Text style={styles.title}>Online Game</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color={Colors.textPrimary}
                  />
                </TouchableOpacity>
              </View>

              {/* Content */}
              <View style={styles.content}>
                {isConnected ? (
                  // Connected - Show game info
                  <>
                    <View style={styles.connectedBadge}>
                      <View style={styles.connectedDot} />
                      <Text style={styles.connectedText}>Connected</Text>
                    </View>

                    {/* Room Code */}
                    <View style={styles.infoSection}>
                      <Text style={styles.infoLabel}>Room Code</Text>
                      <Text style={styles.roomCodeText}>{roomCode}</Text>
                    </View>

                    {/* Players */}
                    <View style={styles.infoSection}>
                      <Text style={styles.infoLabel}>Players</Text>
                      <View style={styles.playersList}>
                        <View style={styles.playerItem}>
                          <MaterialCommunityIcons
                            name={isHost ? "crown" : "account"}
                            size={20}
                            color={Colors.gold}
                          />
                          <Text style={styles.playerName}>{myPlayerName}</Text>
                          <Text style={styles.playerRole}>{isHost ? 'Host' : 'Guest'}</Text>
                        </View>
                        {opponentInfo && (
                          <View style={styles.playerItem}>
                            <MaterialCommunityIcons
                              name={isHost ? "account" : "crown"}
                              size={20}
                              color={Colors.gold}
                            />
                            <Text style={styles.playerName}>{opponentInfo.name}</Text>
                            <Text style={styles.playerRole}>{isHost ? 'Guest' : 'Host'}</Text>
                            <View style={[
                              styles.presenceDot,
                              { backgroundColor: opponentIsActive ? '#22c55e' : '#ef4444' }
                            ]} />
                          </View>
                        )}
                      </View>
                    </View>

                    {/* Leave Game Button */}
                    <View style={styles.buttonContainer}>
                      <Button
                        title="Leave Game"
                        onPress={handleLeaveGame}
                        variant="secondary"
                        size="lg"
                        icon={
                          <MaterialCommunityIcons
                            name="exit-to-app"
                            size={24}
                            color={Colors.textPrimary}
                          />
                        }
                      />
                      <Text style={styles.buttonDescription}>
                        Disconnect from the current game
                      </Text>
                    </View>
                  </>
                ) : (
                  // Not connected - Show create/join options
                  <>
                    <Text style={styles.description}>
                      Play Baja Craps with a friend online!
                    </Text>

                    {/* Create Game Button */}
                    <View style={styles.buttonContainer}>
                      <Button
                        title="Create Game"
                        onPress={handleCreateGame}
                        variant="primary"
                        size="lg"
                        icon={
                          <MaterialCommunityIcons
                            name="plus-circle"
                            size={24}
                            color={Colors.textPrimary}
                          />
                        }
                      />
                      <Text style={styles.buttonDescription}>
                        Start a new game and share the room code
                      </Text>
                    </View>

                    {/* Join Game Button */}
                    <View style={styles.buttonContainer}>
                      <Button
                        title="Join Game"
                        onPress={handleJoinGame}
                        variant="secondary"
                        size="lg"
                        icon={
                          <MaterialCommunityIcons
                            name="login"
                            size={24}
                            color={Colors.textPrimary}
                          />
                        }
                      />
                      <Text style={styles.buttonDescription}>
                        Enter a room code to join a friend's game
                      </Text>
                    </View>
                  </>
                )}
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#0a5c3a', // Green felt
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: Colors.textPrimary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.extrabold,
    marginLeft: Spacing.sm,
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  closeButton: {
    position: 'absolute',
    right: Spacing.lg,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  description: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  buttonContainer: {
    gap: Spacing.sm,
  },
  buttonDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.sm,
    textAlign: 'center',
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    borderWidth: 2,
    borderColor: '#22c55e',
    borderRadius: 20,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    alignSelf: 'center',
    gap: Spacing.sm,
  },
  connectedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
  },
  connectedText: {
    color: '#22c55e',
    fontSize: Typography.base,
    fontWeight: Typography.bold,
  },
  infoSection: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  infoLabel: {
    color: Colors.gold,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  roomCodeText: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    fontFamily: Typography.monospace,
    letterSpacing: 8,
    textAlign: 'center',
  },
  playersList: {
    gap: Spacing.sm,
  },
  playerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  playerName: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  playerRole: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: Typography.sm,
    fontStyle: 'italic',
  },
  presenceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: Spacing.xs,
  },
});

