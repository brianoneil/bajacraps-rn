import React from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui/Button';
import {
    Colors,
    Spacing,
    Typography
} from '../constants/design';
import { useGame } from '../contexts/GameContext';

export function SettingsScreen() {
  const { 
    gameState, 
    gameSettings,
    updatePlayerName, 
    updateTargetScore,
    updateSettings,
    resetGame
  } = useGame();

  const [tempTargetScore, setTempTargetScore] = React.useState(gameSettings.targetScore.toString());
  const [tempPlayerNames, setTempPlayerNames] = React.useState<[string, string]>([
    gameSettings.playerNames[0],
    gameSettings.playerNames[1]
  ]);
  const [tempOnlineName, setTempOnlineName] = React.useState(gameSettings.onlineName);

  const handleSaveSettings = () => {
    const newTargetScore = parseInt(tempTargetScore);
    if (isNaN(newTargetScore) || newTargetScore < 1 || newTargetScore > 100) {
      Alert.alert('Invalid Target Score', 'Please enter a number between 1 and 100');
      return;
    }

    if (!tempPlayerNames[0].trim() || !tempPlayerNames[1].trim()) {
      Alert.alert('Invalid Player Names', 'Please enter names for both players');
      return;
    }

    if (!tempOnlineName.trim()) {
      Alert.alert('Invalid Online Name', 'Please enter your online name');
      return;
    }

    updateTargetScore(newTargetScore);
    updatePlayerName(0, tempPlayerNames[0].trim());
    updatePlayerName(1, tempPlayerNames[1].trim());
    updateSettings({ onlineName: tempOnlineName.trim() });

    Alert.alert('Settings Saved', 'Your settings have been saved successfully!');
  };

  const handleResetToDefaults = () => {
    Alert.alert(
      'Reset to Defaults',
      'Are you sure you want to reset all settings to their default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setTempTargetScore('11');
            setTempPlayerNames(['Player 1', 'Player 2']);
            setTempOnlineName('Player');
            updateTargetScore(11);
            updatePlayerName(0, 'Player 1');
            updatePlayerName(1, 'Player 2');
            updateSettings({
              soundEnabled: true,
              hapticEnabled: true,
              onlineName: 'Player',
            });
          },
        },
      ]
    );
  };

  const handleResetGame = () => {
    Alert.alert(
      'Reset Current Game',
      'Are you sure you want to reset the current game? All progress will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Game',
          style: 'destructive',
          onPress: resetGame,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Online Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Online Name</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Your Name (for online games)</Text>
            <TextInput
              style={styles.textInput}
              value={tempOnlineName}
              onChangeText={setTempOnlineName}
              placeholder="Enter your online name"
              placeholderTextColor={Colors.textMuted}
              maxLength={20}
            />
          </View>
        </View>

        {/* Player Names */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Local Player Names</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Player 1</Text>
            <TextInput
              style={styles.textInput}
              value={tempPlayerNames[0]}
              onChangeText={(text) => setTempPlayerNames([text, tempPlayerNames[1]])}
              placeholder="Enter Player 1 name"
              placeholderTextColor={Colors.textMuted}
              maxLength={20}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Player 2</Text>
            <TextInput
              style={styles.textInput}
              value={tempPlayerNames[1]}
              onChangeText={(text) => setTempPlayerNames([tempPlayerNames[0], text])}
              placeholder="Enter Player 2 name"
              placeholderTextColor={Colors.textMuted}
              maxLength={20}
            />
          </View>
        </View>

        {/* Game Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Game Configuration</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Target Score (1-100)</Text>
            <TextInput
              style={styles.textInput}
              value={tempTargetScore}
              onChangeText={setTempTargetScore}
              placeholder="11"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              maxLength={3}
            />
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Sound Effects</Text>
            <Switch
              value={gameSettings.soundEnabled}
              onValueChange={(value) => updateSettings({ soundEnabled: value })}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#10b981' }}
              thumbColor={gameSettings.soundEnabled ? Colors.textPrimary : '#888'}
            />
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Haptic Feedback</Text>
            <Switch
              value={gameSettings.hapticEnabled}
              onValueChange={(value) => updateSettings({ hapticEnabled: value })}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: '#10b981' }}
              thumbColor={gameSettings.hapticEnabled ? Colors.textPrimary : '#888'}
            />
          </View>
        </View>

        {/* Current Game Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Game</Text>
          <View style={styles.gameStatus}>
            <Text style={styles.gameStatusText}>
              Phase: {gameState.phase.charAt(0).toUpperCase() + gameState.phase.slice(1)}
            </Text>
            <Text style={styles.gameStatusText}>
              {gameState.players[0].name}: {gameState.players[0].score} points
            </Text>
            <Text style={styles.gameStatusText}>
              {gameState.players[1].name}: {gameState.players[1].score} points
            </Text>
            {gameState.establishedNumber && (
              <Text style={styles.gameStatusText}>
                Established Number: {gameState.establishedNumber}
              </Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <Button
            title="Save Settings"
            onPress={handleSaveSettings}
            variant="primary"
            size="lg"
          />

          <Button
            title="Reset to Defaults"
            onPress={handleResetToDefaults}
            variant="outline"
            size="md"
          />

          <Button
            title="Reset Current Game"
            onPress={handleResetGame}
            variant="secondary"
            size="md"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a', // Dark background like the board screen
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  section: {
    backgroundColor: '#0a5c3a', // Green felt
    padding: Spacing.lg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    gap: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sectionTitle: {
    color: '#FFD700', // Gold color
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    marginBottom: Spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  inputContainer: {
    gap: Spacing.xs,
  },
  inputLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
  textInput: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)', // Semi-transparent dark background
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 4,
  },
  switchLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
  },
  gameStatus: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: Spacing.md,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: Spacing.sm,
  },
  gameStatusText: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontFamily: Typography.monospace,
  },
  buttonsContainer: {
    gap: Spacing.md,
    alignItems: 'stretch',
    marginTop: Spacing.md,
  },
});
