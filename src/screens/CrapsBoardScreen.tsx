import React from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedDice } from '../components/game/AnimatedDice';
import { CrapsMarker } from '../components/game/CrapsMarker';
import { HighlightMarker } from '../components/game/HighlightMarker';
import { LastRollMarker } from '../components/game/LastRollMarker';
import { Button } from '../components/ui/Button';
import { GradientBackground } from '../components/ui/GradientBackground';
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from '../constants/design';
import { useGame } from '../contexts/GameContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function CrapsBoardScreen() {
  const { gameState, rollDice, resetGame, isRolling } = useGame();
  const [boxLayouts, setBoxLayouts] = React.useState<{ [key: number]: { x: number; y: number; width: number; height: number } }>({});
  const [infoBoxLayouts, setInfoBoxLayouts] = React.useState<{ win?: any; crapOut?: any; sevenOut?: any }>({});
  const [showTotal, setShowTotal] = React.useState(false);
  const [displayedDiceValues, setDisplayedDiceValues] = React.useState<{die1: number, die2: number} | null>(null);
  const [highlightedBox, setHighlightedBox] = React.useState<'win' | 'crapOut' | 'sevenOut' | null>(null);

  const tableRef = React.useRef<View>(null);
  const [bottomInfoAreaOffset, setBottomInfoAreaOffset] = React.useState({ x: 0, y: 0 });
  const [pointNumbersRowOffset, setPointNumbersRowOffset] = React.useState({ x: 0, y: 0 });
  const [otherNumbersRowOffset, setOtherNumbersRowOffset] = React.useState({ x: 0, y: 0 });

  const markerPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const markerOpacity = React.useRef(new Animated.Value(1)).current;
  const markerScale = React.useRef(new Animated.Value(1)).current;

  const highlightPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const highlightOpacity = React.useRef(new Animated.Value(0)).current;

  const lastRollPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastRollOpacity = React.useRef(new Animated.Value(0)).current;

  const pointNumbers = [4, 5, 6, 8, 9, 10];
  const otherNumbers = [2, 3, 11, 12];
  const establishedNumber = gameState.establishedNumber;

  // Handle dice values callback - memoized to prevent infinite loop
  const handleDiceValuesSet = React.useCallback((values: {die1: number, die2: number}) => {
    setDisplayedDiceValues(values);
  }, []);

  // Determine which info box to highlight based on last roll result
  React.useEffect(() => {
    if (!gameState.lastRollResult || isRolling) {
      setHighlightedBox(null);
      return;
    }

    switch (gameState.lastRollResult) {
      case 'point':
        setHighlightedBox('win');
        break;
      case 'crap_out':
        setHighlightedBox('crapOut');
        break;
      case 'seven_out':
        setHighlightedBox('sevenOut');
        break;
      default:
        setHighlightedBox(null);
    }
  }, [gameState.lastRollResult, isRolling]);

  // Reset showTotal when starting a new roll
  React.useEffect(() => {
    if (isRolling) {
      setShowTotal(false);
      setDisplayedDiceValues(null);
    }
  }, [isRolling]);

  // Handle marker position animation when established number changes
  React.useEffect(() => {
    if (establishedNumber !== null && boxLayouts[establishedNumber]) {
      const layout = boxLayouts[establishedNumber];
      const targetX = layout.x + layout.width / 2;
      // Position marker just overlapping the top border of the box
      const targetY = layout.y - 10;

      // Animate to new position
      Animated.parallel([
        Animated.spring(markerPosition, {
          toValue: { x: targetX, y: targetY },
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.sequence([
          Animated.timing(markerScale, {
            toValue: 1.2,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(markerScale, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [establishedNumber, boxLayouts]);

  // Handle highlight marker animation
  React.useEffect(() => {
    if (highlightedBox && infoBoxLayouts[highlightedBox]) {
      const layout = infoBoxLayouts[highlightedBox];
      // Add the bottomInfoArea offset to get position relative to table
      // Position marker in the bottom right corner of the box
      const markerSize = 20;
      const paddingFromEdge = 10; // Distance from right and bottom edges
      const targetX = bottomInfoAreaOffset.x + layout.x + layout.width - paddingFromEdge - markerSize / 2;
      const targetY = bottomInfoAreaOffset.y + layout.y + layout.height - paddingFromEdge - markerSize / 2;

      console.log(`🎯 Highlight marker target for ${highlightedBox}:`, {
        layoutX: layout.x,
        layoutY: layout.y,
        offsetX: bottomInfoAreaOffset.x,
        offsetY: bottomInfoAreaOffset.y,
        targetX,
        targetY
      });

      // Initialize position if this is the first time
      if (highlightOpacity._value === 0) {
        highlightPosition.setValue({ x: targetX, y: targetY });
      }

      // Animate highlight marker to position and fade in
      Animated.parallel([
        Animated.spring(highlightPosition, {
          toValue: { x: targetX, y: targetY },
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.timing(highlightOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Fade out when no highlight
      Animated.timing(highlightOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [highlightedBox, infoBoxLayouts, bottomInfoAreaOffset]);

  // Handle last roll marker animation
  React.useEffect(() => {
    if (!isRolling && gameState.lastRoll && displayedDiceValues) {
      const total = displayedDiceValues.die1 + displayedDiceValues.die2;

      // Check if this total has a box (all numbers 2-12)
      if (boxLayouts[total]) {
        const layout = boxLayouts[total];

        // Determine which row this number is in and add the appropriate offset
        const isOtherNumber = layout.isOtherNumber;
        const rowOffset = isOtherNumber ? otherNumbersRowOffset : pointNumbersRowOffset;

        const targetX = rowOffset.x + layout.x + layout.width / 2;
        // Position at bottom of box, overlapping the border slightly (similar to point marker at top)
        const targetY = rowOffset.y + layout.y + layout.height - 2;

        console.log(`🎲 Last roll marker for ${total}:`, {
          layoutX: layout.x,
          layoutY: layout.y,
          layoutWidth: layout.width,
          layoutHeight: layout.height,
          isOtherNumber,
          rowOffsetX: rowOffset.x,
          rowOffsetY: rowOffset.y,
          targetX,
          targetY
        });

        // Initialize position if this is the first time
        if (lastRollOpacity._value === 0) {
          lastRollPosition.setValue({ x: targetX, y: targetY });
        }

        // Animate to new position
        Animated.parallel([
          Animated.spring(lastRollPosition, {
            toValue: { x: targetX, y: targetY },
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }),
          Animated.timing(lastRollOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        // Fade out if no box for this number
        Animated.timing(lastRollOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    }
  }, [isRolling, gameState.lastRoll, displayedDiceValues, boxLayouts, pointNumbersRowOffset, otherNumbersRowOffset]);

  const handleBoxLayout = React.useCallback((number: number, event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;

    console.log(`📍 Box ${number} layout (relative to parent):`, { x, y, width, height });

    setBoxLayouts(prev => ({
      ...prev,
      [number]: {
        x,
        y,
        width,
        height,
        // Store which row this is in so we can add offset later
        isOtherNumber: otherNumbers.includes(number)
      }
    }));

    // Initialize marker position to first box if this is the first layout
    if (Object.keys(boxLayouts).length === 0 && number === 4) {
      markerPosition.setValue({
        x: x + width / 2,
        y: y - 10 // Position just overlapping the top border
      });
    }
  }, [boxLayouts, markerPosition]);

  const handlePointNumbersRowLayout = (event: any) => {
    const { x, y } = event.nativeEvent.layout;
    console.log(`📍 pointNumbersRow offset:`, { x, y });
    setPointNumbersRowOffset({ x, y });
  };

  const handleOtherNumbersRowLayout = (event: any) => {
    const { x, y } = event.nativeEvent.layout;
    console.log(`📍 otherNumbersRow offset:`, { x, y });
    setOtherNumbersRowOffset({ x, y });
  };

  const handleBottomInfoAreaLayout = (event: any) => {
    const { x, y } = event.nativeEvent.layout;
    console.log(`📍 bottomInfoArea offset:`, { x, y });
    setBottomInfoAreaOffset({ x, y });
  };

  const handleInfoBoxLayout = React.useCallback((boxType: 'win' | 'crapOut' | 'sevenOut', event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;

    console.log(`📍 ${boxType} box onLayout (relative to bottomInfoArea):`, { x, y, width, height });

    setInfoBoxLayouts(prev => {
      // Only update if position has changed significantly
      const existing = prev[boxType];
      if (existing &&
          Math.abs(existing.x - x) < 1 &&
          Math.abs(existing.y - y) < 1) {
        return prev;
      }

      return {
        ...prev,
        [boxType]: { x, y, width, height }
      };
    });
  }, []);

  const handleRollDice = () => {
    rollDice();
  };

  const handleResetGame = () => {
    Alert.alert(
      'Reset Game',
      'Are you sure you want to reset the game? All progress will be lost.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetGame,
        },
      ]
    );
  };

  const getRollButtonTitle = () => {
    if (gameState.phase === 'setup') {
      return 'Start Game';
    }
    if (gameState.phase === 'finished') {
      return 'Game Over';
    }
    if (isRolling) {
      return 'Rolling...';
    }
    return 'Roll Dice';
  };

  const canRoll = gameState.phase === 'playing' || gameState.phase === 'setup';

  const formatRollResult = (result: string) => {
    switch (result) {
      case 'point':
        return '🎯 Point! Keep rolling!';
      case 'crap_out':
        return '💥 Crap Out! Turn changes';
      case 'establish_number':
        return `📍 Point ${gameState.establishedNumber} established`;
      case 'made_number':
        return '✨ Made the point! Keep rolling!';
      case 'seven_out':
        return '7️⃣ Seven Out! Turn changes';
      default:
        return '';
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.boardContainer}>
          {/* Main Craps Table */}
          <View style={styles.table} ref={tableRef}>

            {/* Point Numbers Row - Top */}
            <View style={styles.pointNumbersRow} onLayout={handlePointNumbersRowLayout}>
              {pointNumbers.map((number) => (
                <View
                  key={number}
                  style={styles.pointBoxContainer}
                  onLayout={(event) => handleBoxLayout(number, event)}
                >
                  <View style={styles.pointBox}>
                    <Text style={styles.pointNumber}>{number}</Text>
                  </View>
                </View>
              ))}

              {/* Animated Point Marker - positioned absolutely within this row */}
              <Animated.View
                style={[
                  styles.animatedMarkerContainer,
                  {
                    opacity: markerOpacity,
                    transform: [
                      { translateX: markerPosition.x },
                      { translateY: markerPosition.y },
                      { translateX: -20 }, // Half of marker size (40/2)
                      { translateY: -20 }, // Half of marker size (40/2)
                      { scale: markerScale },
                    ],
                  },
                ]}
              >
                <CrapsMarker isOn={establishedNumber !== null} size={40} />
              </Animated.View>
            </View>

            {/* Other Numbers Row - Small boxes below point numbers */}
            <View style={styles.otherNumbersRow} onLayout={handleOtherNumbersRowLayout}>
              {otherNumbers.map((number) => (
                <View
                  key={number}
                  style={styles.otherBoxContainer}
                  onLayout={(event) => handleBoxLayout(number, event)}
                >
                  <View style={styles.otherBox}>
                    <Text style={styles.otherNumber}>{number}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Animated Last Roll Marker - positioned absolutely within table to move between rows */}
            <Animated.View
              style={[
                styles.animatedMarkerContainer,
                {
                  opacity: lastRollOpacity,
                  transform: [
                    { translateX: lastRollPosition.x },
                    { translateY: lastRollPosition.y },
                    { translateX: -12 }, // Half of marker size (24/2)
                    { translateY: -12 }, // Half of marker size (24/2)
                  ],
                },
              ]}
              pointerEvents="none"
            >
              <LastRollMarker size={24} />
            </Animated.View>

            {/* Center Area - For Dice Rolling */}
            <View style={styles.centerArea}>
              <View style={styles.diceArea}>
                {/* Dice */}
                <View style={styles.diceContainer}>
                  <AnimatedDice
                    roll={isRolling ? null : gameState.lastRoll}
                    isRolling={isRolling}
                    size="lg"
                    onValuesSet={handleDiceValuesSet}
                  />
                </View>
              </View>
            </View>

            {/* Bottom Info Area */}
            <View style={styles.bottomInfoArea} onLayout={handleBottomInfoAreaLayout}>
              <View
                style={styles.infoBox}
                onLayout={(e) => handleInfoBoxLayout('win', e)}
              >
                <Text style={styles.infoLabel}>WIN</Text>
                <Text style={styles.infoNumbers}>7 or 11</Text>
                <Text style={styles.infoSubtext}>(No Point)</Text>
              </View>

              <View
                style={styles.infoBox}
                onLayout={(e) => handleInfoBoxLayout('crapOut', e)}
              >
                <Text style={styles.infoLabel}>CRAP OUT</Text>
                <Text style={styles.infoNumbers}>2, 3, 12</Text>
                <Text style={styles.infoSubtext}>(No Point)</Text>
              </View>

              <View
                style={styles.infoBox}
                onLayout={(e) => handleInfoBoxLayout('sevenOut', e)}
              >
                <Text style={styles.infoLabel}>SEVEN OUT</Text>
                <Text style={styles.infoNumbers}>7</Text>
                <Text style={styles.infoSubtext}>(With Point)</Text>
              </View>
            </View>

            {/* Highlight Marker - positioned absolutely */}
            <Animated.View
              style={[
                styles.animatedHighlightContainer,
                {
                  opacity: highlightOpacity,
                  transform: [
                    { translateX: highlightPosition.x },
                    { translateY: highlightPosition.y },
                    { translateX: -10 }, // Half of marker size (20/2)
                    { translateY: -10 }, // Half of marker size (20/2)
                  ],
                },
              ]}
              pointerEvents="none"
            >
              <HighlightMarker size={20} />
            </Animated.View>

            {/* Player Info and Controls */}
            <View style={styles.bottomSection}>
              {/* Players Row */}
              <View style={styles.playersRow}>
                {gameState.players.map((player, index) => (
                  <View
                    key={player.id}
                    style={[
                      styles.playerBox,
                      gameState.currentPlayerIndex === index && styles.playerBoxActive,
                      gameState.leadingPlayerIndex === index && styles.playerBoxLeading,
                    ]}
                  >
                    {/* Player indicators */}
                    <View style={styles.playerIndicators}>
                      {gameState.leadingPlayerIndex === index && (
                        <Text style={styles.playerIndicator}>👑</Text>
                      )}
                      {gameState.currentPlayerIndex === index && (
                        <Text style={styles.playerIndicator}>▶</Text>
                      )}
                    </View>

                    {/* Player name */}
                    <Text style={styles.playerName} numberOfLines={1}>
                      {player.name}
                    </Text>

                    {/* Player score */}
                    <Text style={styles.playerScore}>{player.score}</Text>
                  </View>
                ))}
              </View>

              {/* Game Controls */}
              <View style={styles.controlsContainer}>
                {/* Fixed height message area to prevent UI jumping */}
                <View style={styles.messageArea}>
                  {gameState.phase === 'finished' && gameState.winner ? (
                    <View style={styles.winnerMessageContainer}>
                      <Text style={styles.winnerMessage}>
                        🎉 {gameState.winner.name} Wins! 🎉
                      </Text>
                    </View>
                  ) : gameState.lastRollResult && gameState.lastRoll && !isRolling ? (
                    <View style={styles.resultMessageContainer}>
                      <Text style={styles.resultMessage}>
                        {formatRollResult(gameState.lastRollResult)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Control Buttons */}
                <View style={styles.buttonsRow}>
                  <Button
                    title={getRollButtonTitle()}
                    onPress={handleRollDice}
                    disabled={!canRoll || isRolling}
                    loading={isRolling}
                    variant="primary"
                    size="lg"
                    style={styles.rollButton}
                  />
                  {gameState.phase !== 'setup' && (
                    <Button
                      title="Reset"
                      onPress={handleResetGame}
                      variant="outline"
                      size="md"
                      style={styles.resetButton}
                    />
                  )}
                </View>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  boardContainer: {
    flex: 1,
    padding: Spacing.md,
  },
  table: {
    flex: 1,
    backgroundColor: '#0a5c3a', // Dark green felt
    borderRadius: BorderRadius.xl,
    borderWidth: 8,
    borderColor: '#8B4513', // Brown wood edge
    padding: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  pointNumbersRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg, // Space for marker to overlap
    position: 'relative',
  },
  pointBoxContainer: {
    flex: 1,
    alignItems: 'center',
  },
  pointBox: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#0a5c3a',
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointNumber: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
  },
  otherNumbersRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
    position: 'relative',
    justifyContent: 'center',
  },
  otherBoxContainer: {
    width: '18%', // Smaller fixed width instead of flex
    alignItems: 'center',
  },
  otherBox: {
    width: '100%',
    aspectRatio: 1.2, // Slightly taller to accommodate marker below
    backgroundColor: '#0a5c3a',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otherNumber: {
    color: Colors.textPrimary,
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  animatedMarkerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
  },
  animatedHighlightContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 9,
  },
  centerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  diceArea: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  diceContainer: {
    // Dice have their own white background, no extra container needed
    marginBottom: Spacing.sm,
  },
  rollTotalContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.md,
  },
  rollTotal: {
    color: Colors.textPrimary,
    fontSize: Typography['2xl'],
    fontWeight: Typography.extrabold,
    textAlign: 'center',
    letterSpacing: 1,
  },
  bottomInfoArea: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#0a5c3a',
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  infoLabel: {
    color: Colors.textPrimary,
    fontSize: 9,
    fontWeight: Typography.extrabold,
    marginBottom: 1,
    letterSpacing: 0.5,
  },
  infoNumbers: {
    color: Colors.textPrimary,
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
  infoSubtext: {
    color: Colors.textMuted,
    fontSize: 8,
    marginTop: 1,
  },
  bottomSection: {
    gap: Spacing.xs,
  },
  playersRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  playerBox: {
    flex: 1,
    backgroundColor: '#0a5c3a',
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
    minHeight: 70,
  },
  playerBoxActive: {
    borderColor: '#FFD700', // Bright gold for active
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  playerBoxLeading: {
    backgroundColor: '#0d6b42', // Slightly lighter green for leader
  },
  playerIndicators: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: 2,
    minHeight: 18,
  },
  playerIndicator: {
    fontSize: Typography.sm,
  },
  playerName: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginBottom: 4,
    textAlign: 'center',
  },
  playerScore: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    textAlign: 'center',
    letterSpacing: 1,
  },
  controlsContainer: {
    gap: Spacing.sm,
  },
  messageArea: {
    minHeight: 50, // Fixed height to prevent jumping
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  resultMessageContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 2,
    borderColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.xs,
  },
  resultMessage: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  winnerMessageContainer: {
    backgroundColor: 'rgba(251, 191, 36, 0.3)',
    borderWidth: 3,
    borderColor: Colors.gold,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  winnerMessage: {
    color: Colors.textPrimary,
    fontSize: Typography.xl,
    fontWeight: Typography.extrabold,
    textAlign: 'center',
    letterSpacing: 1,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rollButton: {
    minWidth: 140,
  },
  resetButton: {
    minWidth: 80,
  },
});

