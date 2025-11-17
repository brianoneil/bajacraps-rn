import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui/Button';
import { GradientBackground } from '../components/ui/GradientBackground';
import { Colors, Spacing, Typography } from '../constants/design';
import { useConnection } from '../contexts/ConnectionContext';

export function JoinGameScreen() {
  const router = useRouter();
  const { joinGame } = useConnection();
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const scannedRef = React.useRef(false);
  const [permission, requestPermission] = useCameraPermissions();

  const handleJoinGame = async () => {
    if (!roomCode.trim()) {
      Alert.alert('Error', 'Please enter a room code');
      return;
    }

    if (roomCode.length !== 6) {
      Alert.alert('Error', 'Room code must be 6 characters');
      return;
    }

    setIsJoining(true);
    try {
      const success = await joinGame(roomCode.toUpperCase());
      
      if (success) {
        // Navigate to game
        router.replace('/');
      } else {
        Alert.alert(
          'Game Not Found',
          'Could not find a game with that code. Please check the code and try again.'
        );
      }
    } catch (error) {
      console.error('Error joining game:', error);
      Alert.alert('Error', 'Failed to join game. Please try again.');
    } finally {
      setIsJoining(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const formatRoomCode = (text: string) => {
    // Only allow alphanumeric characters, max 6 chars, uppercase
    const cleaned = text.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    return cleaned.slice(0, 6);
  };

  const handleScanPress = async () => {
    if (!permission) {
      // Permission not loaded yet
      return;
    }

    if (!permission.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access to scan QR codes'
        );
        return;
      }
    }

    scannedRef.current = false; // Reset scanned state when opening scanner
    setShowScanner(true);
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    // Prevent multiple scans using ref (synchronous check)
    if (scannedRef.current) {
      console.log('⏭️ Already scanned, ignoring...');
      return;
    }

    console.log('📷 QR Code scanned:', data);
    scannedRef.current = true; // Mark as scanned immediately (synchronous)

    // Validate and format the scanned code
    const formattedCode = formatRoomCode(data);

    if (formattedCode.length === 6) {
      setShowScanner(false);
      setRoomCode(formattedCode); // Update UI
      setIsJoining(true);

      try {
        // Join directly with the scanned code (don't wait for state update)
        const success = await joinGame(formattedCode);

        if (success) {
          // Navigate to game
          router.replace('/');
        } else {
          Alert.alert(
            'Game Not Found',
            'Could not find a game with that code. Please try again.'
          );
          scannedRef.current = false; // Allow retry
        }
      } catch (error) {
        console.error('Error joining game:', error);
        Alert.alert('Error', 'Failed to join game. Please try again.');
        scannedRef.current = false; // Allow retry
      } finally {
        setIsJoining(false);
      }
    } else {
      Alert.alert('Invalid QR Code', 'Please scan a valid room code QR code');
      setShowScanner(false);
      scannedRef.current = false; // Reset if invalid
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
              <MaterialCommunityIcons name="close" size={28} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Join Game</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            <MaterialCommunityIcons
              name="login"
              size={80}
              color={Colors.textPrimary}
            />

            <Text style={styles.title}>Enter Room Code</Text>
            <Text style={styles.subtitle}>
              Ask your friend for the 6-character code
            </Text>

            {/* Room Code Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={roomCode}
                onChangeText={(text) => setRoomCode(formatRoomCode(text))}
                placeholder="ABC123"
                placeholderTextColor="rgba(255, 255, 255, 0.3)"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={6}
                editable={!isJoining}
                selectTextOnFocus
                allowFontScaling={false}
              />
            </View>

            {/* Character count */}
            <Text style={styles.charCount}>
              {roomCode.length}/6 characters
            </Text>

            {/* Scan QR Code Button */}
            <TouchableOpacity
              style={styles.scanButton}
              onPress={handleScanPress}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="qrcode-scan" size={24} color={Colors.textPrimary} />
              <Text style={styles.scanButtonText}>Scan QR Code</Text>
            </TouchableOpacity>

            {/* Instructions */}
            <View style={styles.instructionsContainer}>
              <Text style={styles.instructionsTitle}>How to join:</Text>
              <Text style={styles.instructionsText}>
                1. Get the room code from your friend{'\n'}
                2. Enter the code above OR scan their QR code{'\n'}
                3. Tap "Join Game"{'\n'}
                4. Wait for the host to start!
              </Text>
            </View>
          </View>

          {/* Join Button */}
          <View style={styles.footer}>
            <Button
              title={isJoining ? 'Joining...' : 'Join Game'}
              onPress={handleJoinGame}
              disabled={roomCode.length !== 6 || isJoining}
              loading={isJoining}
              variant="primary"
              size="lg"
              icon={
                !isJoining ? (
                  <MaterialCommunityIcons
                    name="login"
                    size={24}
                    color={Colors.textPrimary}
                  />
                ) : undefined
              }
            />
            <Button
              title="Cancel"
              onPress={handleCancel}
              variant="secondary"
              size="lg"
              style={styles.cancelButton}
            />
          </View>
        </KeyboardAvoidingView>

        {/* QR Scanner Modal */}
        <Modal
          visible={showScanner}
          animationType="slide"
          onRequestClose={() => {
            setShowScanner(false);
            scannedRef.current = false;
          }}
        >
          <View style={styles.scannerContainer}>
            <CameraView
              style={styles.camera}
              facing="back"
              onBarcodeScanned={handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
            />

            {/* Scanner Overlay */}
            <View style={styles.scannerOverlay}>
              <View style={styles.scannerHeader}>
                <TouchableOpacity
                  onPress={() => {
                    setShowScanner(false);
                    scannedRef.current = false;
                  }}
                  style={styles.scannerCloseButton}
                >
                  <MaterialCommunityIcons name="close" size={32} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={styles.scannerContent}>
                <View style={styles.scannerFrame} />
                <Text style={styles.scannerText}>
                  Point camera at QR code
                </Text>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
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
  title: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textPrimary,
    opacity: 0.8,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  inputContainer: {
    width: '100%',
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: 16,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    fontSize: 36,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 8,
    fontFamily: Typography.monospace,
  },
  charCount: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    opacity: 0.6,
    marginBottom: Spacing.md,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: 12,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  scanButtonText: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    width: '100%',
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
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  cancelButton: {
    marginTop: Spacing.md,
  },
  // Scanner styles
  scannerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  scannerHeader: {
    paddingTop: 60,
    paddingHorizontal: Spacing.xl,
    alignItems: 'flex-end',
  },
  scannerCloseButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  scannerText: {
    marginTop: Spacing.xl,
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: '#fff',
    textAlign: 'center',
  },
});

