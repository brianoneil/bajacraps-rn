import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedDice } from '../components/game/AnimatedDice';
import { CrapsMarker } from '../components/game/CrapsMarker';
import { HighlightMarker } from '../components/game/HighlightMarker';
import { LastRollMarker } from '../components/game/LastRollMarker';
import { OnlineGameModal } from '../components/game/OnlineGameModal';
import { RollHistory } from '../components/game/RollHistory';
import { Button } from '../components/ui/Button';
import { GradientBackground } from '../components/ui/GradientBackground';
import {
  BorderRadius,
  Colors,
  Spacing,
  Typography,
} from '../constants/design';
import { useConnection } from '../contexts/ConnectionContext';
import { useGame } from '../contexts/GameContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function CrapsBoardScreen() {
  const { gameState, rollDice, resetGame, isRolling, isOnlineMode, isMyTurn } = useGame();
  const { isConnected } = useConnection();
  const router = useRouter();
  const [boxLayouts, setBoxLayouts] = React.useState<{ [key: number]: { x: number; y: number; width: number; height: number } }>({});
  const [infoBoxLayouts, setInfoBoxLayouts] = React.useState<{ win?: any; crapOut?: any; sevenOut?: any }>({});
  const [showTotal, setShowTotal] = React.useState(false);
  const [displayedDiceValues, setDisplayedDiceValues] = React.useState<{die1: number, die2: number} | null>(null);
  const [highlightedBox, setHighlightedBox] = React.useState<'win' | 'crapOut' | 'sevenOut' | null>(null);
  const [showOnlineModal, setShowOnlineModal] = React.useState(false);

  const tableRef = React.useRef<View>(null);
  const [bottomInfoAreaOffset, setBottomInfoAreaOffset] = React.useState({ x: 0, y: 0 });
  const [pointNumbersRowOffset, setPointNumbersRowOffset] = React.useState({ x: 0, y: 0 });
  const [otherNumbersRowOffset, setOtherNumbersRowOffset] = React.useState({ x: 0, y: 0 });

  const markerPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const markerOpacity = React.useRef(new Animated.Value(1)).current;
  const markerScale = React.useRef(new Animated.Value(1)).current;

  // Pulsing dot animation for online indicator
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  const highlightPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const highlightOpacity = React.useRef(new Animated.Value(0)).current;

  const lastRollPosition = React.useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastRollOpacity = React.useRef(new Animated.Value(0)).current;

  // Score change animations for each player
  const [scoreChanges, setScoreChanges] = React.useState<{ player0: number | null; player1: number | null }>({
    player0: null,
    player1: null,
  });
  const scoreChangeOpacity0 = React.useRef(new Animated.Value(0)).current;
  const scoreChangeScale0 = React.useRef(new Animated.Value(1)).current;
  const scoreChangeOpacity1 = React.useRef(new Animated.Value(0)).current;
  const scoreChangeScale1 = React.useRef(new Animated.Value(1)).current;

  const pointNumbers = [4, 5, 6, 8, 9, 10];
  const otherNumbers = [2, 3, 11, 12];
  const establishedNumber = gameState.establishedNumber;

  // Track previous scores to detect changes
  const prevScoresRef = React.useRef<[number, number]>([
    gameState.players[0].score,
    gameState.players[1].score,
  ]);

  // Handle dice values callback - memoized to prevent infinite loop
  const handleDiceValuesSet = React.useCallback((values: {die1: number, die2: number}) => {
    setDisplayedDiceValues(values);
  }, []);

  // Pulsing animation for online indicator
  React.useEffect(() => {
    if (isConnected) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isConnected, pulseAnim]);

  // Determine which info box to highlight based on last roll result
  React.useEffect(() => {
    if (!gameState.lastRollResult || isRolling) {
      setHighlightedBox(null);
      return;
    }

    // Only highlight for specific outcomes that match the info boxes
    switch (gameState.lastRollResult) {
      case 'point':
        // WIN: 7 or 11 with no established number
        setHighlightedBox('win');
        break;
      case 'crap_out':
        // CRAP OUT: 2, 3, or 12 with no established number
        setHighlightedBox('crapOut');
        break;
      case 'seven_out':
        // SEVEN OUT: 7 with an established number
        setHighlightedBox('sevenOut');
        break;
      case 'establish_number':
      case 'made_number':
        // Don't highlight for these - they don't match any info box
        setHighlightedBox(null);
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

      // Don't show last roll marker for crap outs since we already show the highlight marker
      if (gameState.lastRollResult === 'crap_out') {
        Animated.timing(lastRollOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
        return;
      }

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
  }, [isRolling, gameState.lastRoll, displayedDiceValues, boxLayouts, pointNumbersRowOffset, otherNumbersRowOffset, gameState.lastRollResult]);

  // Detect score changes and trigger animations
  React.useEffect(() => {
    const currentScores: [number, number] = [
      gameState.players[0].score,
      gameState.players[1].score,
    ];
    const prevScores = prevScoresRef.current;

    console.log('🎯 Score change check:', {
      currentScores,
      prevScores,
      isRolling,
    });

    // Check player 0
    if (currentScores[0] !== prevScores[0]) {
      const change = currentScores[0] - prevScores[0];
      console.log('✨ Player 0 score changed:', { from: prevScores[0], to: currentScores[0], change });
      setScoreChanges(prev => ({ ...prev, player0: change }));

      // Animate
      scoreChangeOpacity0.setValue(1);
      scoreChangeScale0.setValue(1);
      Animated.parallel([
        Animated.timing(scoreChangeOpacity0, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scoreChangeScale0, {
          toValue: 2,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setScoreChanges(prev => ({ ...prev, player0: null }));
      });
    }

    // Check player 1
    if (currentScores[1] !== prevScores[1]) {
      const change = currentScores[1] - prevScores[1];
      console.log('✨ Player 1 score changed:', { from: prevScores[1], to: currentScores[1], change });
      setScoreChanges(prev => ({ ...prev, player1: change }));

      // Animate
      scoreChangeOpacity1.setValue(1);
      scoreChangeScale1.setValue(1);
      Animated.parallel([
        Animated.timing(scoreChangeOpacity1, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scoreChangeScale1, {
          toValue: 2,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setScoreChanges(prev => ({ ...prev, player1: null }));
      });
    }

    // Update ref
    prevScoresRef.current = currentScores;
  }, [gameState.players, scoreChangeOpacity0, scoreChangeScale0, scoreChangeOpacity1, scoreChangeScale1]);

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
    if (isRolling && isOnlineMode && !isMyTurn) {
      return 'Opponent Rolling...';
    }
    if (isRolling) {
      return 'Rolling...';
    }
    if (isOnlineMode && !isMyTurn) {
      return "Opponent's Turn";
    }
    return 'Roll';
  };

  const canRoll = (gameState.phase === 'playing' || gameState.phase === 'setup') &&
                  (!isOnlineMode || isMyTurn);



  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.boardContainer}>
          {/* Main Craps Table */}
          <View style={styles.table} ref={tableRef}>
            {/* Header - inside the table */}
            <View style={styles.header}>
              <Text style={styles.headerTitle} allowFontScaling={false}>🎲 Baja Craps</Text>
            </View>

            {/* Point Numbers Row - Top */}
            <View style={styles.pointNumbersRow} onLayout={handlePointNumbersRowLayout}>
              {pointNumbers.map((number) => (
                <View
                  key={number}
                  style={styles.pointBoxContainer}
                  onLayout={(event) => handleBoxLayout(number, event)}
                >
                  <View style={styles.pointBox}>
                    {number === 6 || number === 9 ? (
                      <View style={styles.skewedTextContainer}>
                        <Text
                          style={styles.pointNumberSkewed}
                          allowFontScaling={false}
                        >
                          {number === 6 ? 'SIX' : 'NINE'}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.pointNumber} allowFontScaling={false}>{number}</Text>
                    )}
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
                    <Text style={styles.otherNumber} allowFontScaling={false}>{number}</Text>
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
                <Text style={[styles.infoLabel, styles.infoLabelWin]} allowFontScaling={false}>WIN</Text>
                <Text style={[styles.infoNumbers, styles.infoNumbersWin]} allowFontScaling={false}>7 or 11</Text>
                <Text style={styles.infoSubtext} allowFontScaling={false}>(No Point)</Text>
              </View>

              <View
                style={styles.infoBox}
                onLayout={(e) => handleInfoBoxLayout('crapOut', e)}
              >
                <Text style={[styles.infoLabel, styles.infoLabelCrapOut]} allowFontScaling={false}>CRAP OUT</Text>
                <Text style={[styles.infoNumbers, styles.infoNumbersCrapOut]} allowFontScaling={false}>2, 3, 12</Text>
                <Text style={styles.infoSubtext} allowFontScaling={false}>(No Point)</Text>
              </View>

              <View
                style={styles.infoBox}
                onLayout={(e) => handleInfoBoxLayout('sevenOut', e)}
              >
                <Text style={[styles.infoLabel, styles.infoLabelSevenOut]} allowFontScaling={false}>SEVEN OUT</Text>
                <Text style={[styles.infoNumbers, styles.infoNumbersSevenOut]} allowFontScaling={false}>7</Text>
                <Text style={styles.infoSubtext} allowFontScaling={false}>(With Point)</Text>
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
                    <Text style={styles.playerName} numberOfLines={1} allowFontScaling={false}>
                      {player.name}
                    </Text>

                    {/* Player score with animated change indicator */}
                    <View style={styles.scoreContainer}>
                      <Text style={styles.playerScore} allowFontScaling={false}>{player.score}</Text>

                      {/* Animated score change indicator */}
                      {index === 0 && scoreChanges.player0 !== null && (
                        <Animated.Text
                          style={[
                            styles.scoreChange,
                            {
                              opacity: scoreChangeOpacity0,
                              transform: [{ scale: scoreChangeScale0 }],
                            },
                          ]}
                          allowFontScaling={false}
                        >
                          {scoreChanges.player0 > 0 ? '+1' : '-1'}
                        </Animated.Text>
                      )}
                      {index === 1 && scoreChanges.player1 !== null && (
                        <Animated.Text
                          style={[
                            styles.scoreChange,
                            {
                              opacity: scoreChangeOpacity1,
                              transform: [{ scale: scoreChangeScale1 }],
                            },
                          ]}
                          allowFontScaling={false}
                        >
                          {scoreChanges.player1 > 0 ? '+1' : '-1'}
                        </Animated.Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Game Controls */}
              <View style={styles.controlsContainer}>
                {/* Winner Message */}
                {gameState.phase === 'finished' && gameState.winner && (
                  <View style={styles.winnerMessageContainer}>
                    <Text style={styles.winnerMessage} allowFontScaling={false}>
                      🎉 {gameState.winner.name} Wins! 🎉
                    </Text>
                  </View>
                )}

                {/* Turn Indicator (Online Mode Only) */}
                {isOnlineMode && gameState.phase === 'playing' && (
                  <View style={styles.turnIndicatorContainer}>
                    <Text
                      style={[
                        styles.turnIndicator,
                        isMyTurn && !isRolling && styles.turnIndicatorActive
                      ]}
                      allowFontScaling={false}
                    >
                      {isRolling && !isMyTurn
                        ? `🎲 ${gameState.players[gameState.currentPlayerIndex].name} is rolling...`
                        : isMyTurn
                          ? '🎲 Your Turn'
                          : `⏳ ${gameState.players[gameState.currentPlayerIndex].name}'s Turn`
                      }
                    </Text>
                  </View>
                )}

                {/* Control Buttons */}
                <View style={styles.buttonsWrapper}>
                  <Button
                    title="Roll"
                    onPress={handleRollDice}
                    disabled={!canRoll || isRolling}
                    loading={isRolling}
                    variant="secondary"
                    size="lg"
                    style={styles.rollButton}
                    icon={<MaterialCommunityIcons name="dice-multiple" size={24} color={Colors.textPrimary} />}
                  />

                  {/* Small Online Button - Positioned to the right */}
                  <TouchableOpacity
                    style={styles.onlineButton}
                    onPress={() => setShowOnlineModal(true)}
                    activeOpacity={0.7}
                  >
                    <MaterialCommunityIcons name="wifi" size={16} color="#000" />
                    {isConnected && (
                      <Animated.View
                        style={[
                          styles.connectedDot,
                          { opacity: pulseAnim }
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Reset Icon - Lower Right Corner */}
                {gameState.phase !== 'setup' && (
                  <TouchableOpacity
                    style={styles.resetIcon}
                    onPress={handleResetGame}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.resetIconText}>🚫</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Bar - Roll History and Settings */}
        <View style={styles.bottomBar}>
          <RollHistory
            gameHistory={gameState.gameHistory}
            playerNames={[gameState.players[0].name, gameState.players[1].name]}
          />

          {/* Settings Icon */}
          <TouchableOpacity
            style={styles.bottomIcon}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="cog" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Online Game Modal */}
      <OnlineGameModal
        visible={showOnlineModal}
        onClose={() => setShowOnlineModal(false)}
      />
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
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  bottomIcon: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 92, 58, 0.95)', // Green felt with opacity
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    letterSpacing: 3,
    textAlign: 'center',
    textTransform: 'uppercase',
    fontStyle: 'italic',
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
  skewedTextContainer: {
    transform: [{ rotate: '-15deg' }],
  },
  pointNumberSkewed: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.extrabold,
    letterSpacing: 0.5,
    fontStyle: 'italic',
  },
  otherNumbersRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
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
    // Fixed height to prevent layout shifts during dice animation
    // Dice are 80px (lg size) and scale to 1.2x (96px) during animation
    // Add gap between dice (16px) and some extra space
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: Typography.sm, // Increased from 9 to 14
    fontWeight: Typography.extrabold,
    marginBottom: 2,
    letterSpacing: 0.5,
  },
  infoNumbers: {
    color: Colors.textPrimary,
    fontSize: Typography.base, // Increased from xs (12) to base (16)
    fontWeight: Typography.bold,
  },
  infoSubtext: {
    color: Colors.textMuted,
    fontSize: 8,
    marginTop: 1,
  },
  // Color variants for info boxes
  infoLabelWin: {
    color: '#FFD700', // Gold/Yellow
  },
  infoNumbersWin: {
    color: '#FFD700', // Gold/Yellow
  },
  infoLabelCrapOut: {
    color: '#ef4444', // Red
  },
  infoNumbersCrapOut: {
    color: '#ef4444', // Red
  },
  infoLabelSevenOut: {
    color: '#ef4444', // Red
  },
  infoNumbersSevenOut: {
    color: '#ef4444', // Red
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
  scoreContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerScore: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    textAlign: 'center',
    letterSpacing: 1,
  },
  scoreChange: {
    position: 'absolute',
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontWeight: Typography.extrabold,
    right: -40,
    top: 0,
  },
  controlsContainer: {
    gap: Spacing.sm,
  },
  winnerMessageContainer: {
    backgroundColor: 'rgba(251, 191, 36, 0.3)',
    borderWidth: 3,
    borderColor: Colors.gold,
    borderRadius: BorderRadius.md,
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
  turnIndicatorContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  turnIndicator: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    textAlign: 'center',
    opacity: 0.7,
  },
  turnIndicatorActive: {
    color: '#FFD700',
    opacity: 1,
    fontWeight: Typography.bold,
  },

  buttonsWrapper: {
    height: 80, // Fixed height to absorb any border/shadow changes
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
    position: 'relative',
  },
  rollButton: {
    width: 180,
  },
  onlineButton: {
    position: 'absolute',
    left: 0,
    width: 60,
    height: 32,
    backgroundColor: Colors.textPrimary, // White
    borderRadius: 16, // Oval shape
    borderWidth: 2,
    borderColor: '#000', // Black border
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  connectedDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e', // Green
    borderWidth: 1,
    borderColor: '#fff',
  },
  resetIcon: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  resetIconText: {
    fontSize: 18,
  },
});

