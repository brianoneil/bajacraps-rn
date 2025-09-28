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
    ComponentStyles,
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

    updateTargetScore(newTargetScore);
    updatePlayerName(0, tempPlayerNames[0].trim());
    updatePlayerName(1, tempPlayerNames[1].trim());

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
            updateTargetScore(11);
            updatePlayerName(0, 'Player 1');
            updatePlayerName(1, 'Player 2');
            updateSettings({
              soundEnabled: true,
              hapticEnabled: true,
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
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Game Settings</Text>

        {/* Player Names */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Player Names</Text>
          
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
              trackColor={{ false: Colors.surfaceLight, true: Colors.primary }}
              thumbColor={gameSettings.soundEnabled ? Colors.primaryLight : Colors.textMuted}
            />
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Haptic Feedback</Text>
            <Switch
              value={gameSettings.hapticEnabled}
              onValueChange={(value) => updateSettings({ hapticEnabled: value })}
              trackColor={{ false: Colors.surfaceLight, true: Colors.primary }}
              thumbColor={gameSettings.hapticEnabled ? Colors.primaryLight : Colors.textMuted}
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
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.bold,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  section: {
    ...ComponentStyles.card,
    gap: Spacing.md,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    marginBottom: Spacing.sm,
  },
  inputContainer: {
    gap: Spacing.xs,
  },
  inputLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
  textInput: {
    backgroundColor: Colors.background,
    color: Colors.textPrimary,
    fontSize: Typography.base,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  switchLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
  },
  gameStatus: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: 8,
    gap: Spacing.xs,
  },
  gameStatusText: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontFamily: Typography.monospace,
  },
  buttonsContainer: {
    gap: Spacing.md,
    alignItems: 'center',
  },
});
