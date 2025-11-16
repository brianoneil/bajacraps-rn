import React, { useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '../../constants/design';
import { Button } from '../ui/Button';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface OnlineGameModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateGame: () => void;
  onJoinGame: () => void;
}

export function OnlineGameModal({
  visible,
  onClose,
  onCreateGame,
  onJoinGame,
}: OnlineGameModalProps) {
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
                <Text style={styles.description}>
                  Play Baja Craps with a friend online!
                </Text>

                {/* Create Game Button */}
                <View style={styles.buttonContainer}>
                  <Button
                    title="Create Game"
                    onPress={onCreateGame}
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
                    onPress={onJoinGame}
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
});

