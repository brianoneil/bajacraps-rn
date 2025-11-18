import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../constants/design';
import { GameEvent } from '../../types/game';

interface RollHistoryProps {
  gameHistory: GameEvent[];
  playerNames: [string, string];
  playerIds: [string, string];
}

export function RollHistory({ gameHistory, playerNames, playerIds }: RollHistoryProps) {
  // Filter to only roll events and reverse to show most recent first (on the left)
  const rollEvents = gameHistory
    .filter(event => event.type === 'roll' && event.data.roll)
    .reverse();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {rollEvents.map((event, index) => {
          const roll = event.data.roll;
          if (!roll) return null;

          // Determine player name by matching playerId
          const playerName = event.playerId === playerIds[0] ? playerNames[0] : playerNames[1];

          return (
            <View key={event.id} style={styles.rollItem}>
              {/* Dice pair */}
              <View style={styles.diceContainer}>
                <View style={styles.die}>
                  <Text style={styles.dieText} allowFontScaling={false}>{roll.die1}</Text>
                </View>
                <View style={styles.die}>
                  <Text style={styles.dieText} allowFontScaling={false}>{roll.die2}</Text>
                </View>
              </View>

              {/* Player name */}
              <Text style={styles.playerName} numberOfLines={1} allowFontScaling={false}>
                {playerName}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: 8,
    paddingVertical: 4,
  },
  scrollContent: {
    paddingHorizontal: Spacing.sm,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  rollItem: {
    alignItems: 'center',
    gap: 2,
  },
  diceContainer: {
    flexDirection: 'row',
    gap: 3,
  },
  die: {
    width: 20,
    height: 20,
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  dieText: {
    color: '#000',
    fontSize: 12,
    fontWeight: Typography.bold,
  },
  playerName: {
    color: Colors.textPrimary,
    fontSize: 8,
    maxWidth: 50,
    textAlign: 'center',
  },
});

