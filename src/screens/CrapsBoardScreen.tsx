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
  const { isConnected, opponentIsActive } = useConnection();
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

  // Win announcement entrance animation
  const winnerAnim = React.useRef(new Animated.Value(0)).current;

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
  const isFinished = gameState.phase === 'finished';

  // Spring entrance for winner banner
  React.useEffect(() => {
    if (isFinished && gameState.winner) {
      winnerAnim.setValue(0);
      Animated.spring(winnerAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 70,
        friction: 9,
      }).start();
    }
  }, [isFinished, gameState.winner, winnerAnim]);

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

    // Check player 0
    if (currentScores[0] !== prevScores[0]) {
      const change = currentScores[0] - prevScores[0];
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
    setPointNumbersRowOffset({ x, y });
  };

  const handleOtherNumbersRowLayout = (event: any) => {
    const { x, y } = event.nativeEvent.layout;
    setOtherNumbersRowOffset({ x, y });
  };

  const handleBottomInfoAreaLayout = (event: any) => {
    const { x, y } = event.nativeEvent.layout;
    setBottomInfoAreaOffset({ x, y });
  };

  const handleInfoBoxLayout = React.useCallback((boxType: 'win' | 'crapOut' | 'sevenOut', event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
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
      'Start Over?',
      'This will clear the score and start a new game.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Start Over',
          style: 'destructive',
          onPress: resetGame,
        },
      ]
    );
  };

  const getRollButtonTitle = () => {
    if (gameState.phase === 'finished') {
      return 'New Game';
    }
    if (gameState.phase === 'setup') {
      return 'Roll to Start';
    }
    if (isRolling) {
      return 'Rolling...';
    }
    if (isOnlineMode && !isMyTurn) {
      return 'Waiting...';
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
              <Text style={styles.headerTitle} allowFontScaling={false}>Baja Craps</Text>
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
                      !isFinished && gameState.currentPlayerIndex === index && styles.playerBoxActive,
                      !isFinished && gameState.leadingPlayerIndex === index && styles.playerBoxLeading,
                      isFinished && gameState.winner?.id === player.id && styles.playerBoxWinner,
                    ]}
                  >
                    {/* Player indicators */}
                    <View style={styles.playerIndicators}>
                      {isFinished && gameState.winner?.id === player.id && (
                        <Text style={styles.playerIndicator}>🏆</Text>
                      )}
                      {!isFinished && gameState.leadingPlayerIndex === index && (
                        <Text style={styles.playerIndicator}>👑</Text>
                      )}
                      {!isFinished && gameState.currentPlayerIndex === index && (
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
                {isFinished && gameState.winner && (
                  <Animated.View style={{
                    transform: [{
                      scale: winnerAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.75, 1],
                      })
                    }],
                    opacity: winnerAnim,
                  }}>
                    <View style={styles.winnerMessageContainer}>
                      <Text style={styles.winnerMessage} allowFontScaling={false}>
                        {gameState.winner.name}
                      </Text>
                      <Text style={styles.winnerSubtext} allowFontScaling={false}>
                        WINS
                      </Text>
                      <View style={styles.finalScoresRow}>
                        {gameState.players.map((p, i) => (
                          <React.Fragment key={p.id}>
                            {i > 0 && <Text style={styles.finalScoreDivider} allowFontScaling={false}>·</Text>}
                            <Text
                              style={[
                                styles.finalScoreText,
                                p.id === gameState.winner?.id && styles.finalScoreTextWinner,
                              ]}
                              allowFontScaling={false}
                            >
                              {p.name}  {p.score}
                            </Text>
                          </React.Fragment>
                        ))}
                      </View>
                    </View>
                  </Animated.View>
                )}

                {/* Turn Indicator (Online Mode Only) */}
                {isOnlineMode && (
                  <View style={styles.turnIndicatorContainer}>
                    <Text
                      style={[
                        styles.turnIndicator,
                        isMyTurn && !isRolling && gameState.phase === 'playing' && styles.turnIndicatorActive
                      ]}
                      allowFontScaling={false}
                    >
                      {gameState.phase === 'setup'
                        ? 'Connected — roll to start'
                        : isRolling && !isMyTurn
                          ? `${gameState.players[gameState.currentPlayerIndex].name} is rolling`
                          : isMyTurn
                            ? 'Your roll'
                            : `${gameState.players[gameState.currentPlayerIndex].name}'s roll`
                      }
                    </Text>
                  </View>
                )}

                {/* Control Buttons */}
                <View style={styles.buttonsWrapper}>
                  <Button
                    title={getRollButtonTitle()}
                    onPress={isFinished ? handleResetGame : handleRollDice}
                    disabled={!isFinished && (!canRoll || isRolling)}
                    loading={isRolling}
                    variant="secondary"
                    size="lg"
                    style={styles.rollButton}
                    icon={
                      <MaterialCommunityIcons
                        name={isFinished ? 'restart' : 'dice-multiple'}
                        size={24}
                        color={Colors.textPrimary}
                      />
                    }
                  />

                  <TouchableOpacity
                    style={styles.onlineButton}
                    onPress={() => setShowOnlineModal(true)}
                    activeOpacity={0.7}
                  >
                    <MaterialCommunityIcons name="wifi" size={13} color="#000" />
                    <Text style={styles.onlineButtonLabel}>ONLINE</Text>
                    {isConnected && opponentIsActive && (
                      <Animated.View
                        style={[
                          styles.connectedDot,
                          { opacity: pulseAnim }
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Reset — always rendered to hold layout space, tappable during playing only */}
                <TouchableOpacity
                  style={[styles.resetButton, gameState.phase !== 'playing' && styles.invisible]}
                  onPress={handleResetGame}
                  activeOpacity={0.7}
                  disabled={gameState.phase !== 'playing'}
                >
                  <MaterialCommunityIcons name="restart" size={12} color={Colors.textMuted} />
                  <Text style={styles.resetButtonText}>RESET</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Bar - Roll History and Settings */}
        <View style={styles.bottomBar}>
          <RollHistory
            gameHistory={gameState.gameHistory}
            playerNames={[gameState.players[0].name, gameState.players[1].name]}
            playerIds={[gameState.players[0].id, gameState.players[1].id]}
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
    fontFamily: Typography.display,
    letterSpacing: 4,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  table: {
    flex: 1,
    backgroundColor: Colors.tableGreen,
    borderRadius: BorderRadius.xl,
    borderWidth: 8,
    borderColor: Colors.rail,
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
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointNumber: {
    color: Colors.textPrimary,
    fontSize: Typography['3xl'],
    fontFamily: Typography.display,
    letterSpacing: 1,
  },
  skewedTextContainer: {
    transform: [{ rotate: '-15deg' }],
  },
  pointNumberSkewed: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontFamily: Typography.display,
    letterSpacing: 1,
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
    aspectRatio: 1.2,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otherNumber: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    fontFamily: Typography.displayMedium,
    letterSpacing: 1,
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
  bottomInfoArea: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  infoBox: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  infoLabel: {
    color: Colors.textPrimary,
    fontSize: Typography.sm,
    fontFamily: Typography.display,
    marginBottom: 2,
    letterSpacing: 1,
  },
  infoNumbers: {
    color: Colors.textPrimary,
    fontSize: Typography.base,
    fontFamily: Typography.displayMedium,
  },
  infoSubtext: {
    color: Colors.textMuted,
    fontSize: 8,
    marginTop: 1,
  },
  infoLabelWin: {
    color: Colors.gold,
  },
  infoNumbersWin: {
    color: Colors.gold,
  },
  infoLabelCrapOut: {
    color: Colors.error,
  },
  infoNumbersCrapOut: {
    color: Colors.error,
  },
  infoLabelSevenOut: {
    color: Colors.error,
  },
  infoNumbersSevenOut: {
    color: Colors.error,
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
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
    minHeight: 70,
  },
  playerBoxActive: {
    borderColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  playerBoxLeading: {
    backgroundColor: Colors.tableFelt,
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
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginBottom: 4,
    textAlign: 'center',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  scoreContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerScore: {
    color: Colors.textPrimary,
    fontSize: Typography['4xl'],
    fontFamily: Typography.display,
    textAlign: 'center',
    letterSpacing: 2,
  },
  scoreChange: {
    position: 'absolute',
    color: Colors.gold,
    fontSize: Typography.xl,
    fontFamily: Typography.display,
    right: -44,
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
    color: Colors.gold,
    fontSize: Typography['2xl'],
    fontFamily: Typography.display,
    textAlign: 'center',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  winnerSubtext: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontFamily: Typography.displayMedium,
    textAlign: 'center',
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: 2,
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
    color: Colors.gold,
    opacity: 1,
    fontWeight: Typography.bold,
  },

  buttonsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rollButton: {
    flex: 1,
  },
  onlineButton: {
    height: 44,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  onlineButtonLabel: {
    fontSize: 10,
    fontFamily: 'Oswald_700Bold',
    color: '#000',
    letterSpacing: 1,
  },
  connectedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.success,
    borderWidth: 1,
    borderColor: '#fff',
  },
  resetButton: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginTop: 2,
    opacity: 0.6,
  },
  resetButtonText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Oswald_600SemiBold',
    letterSpacing: 1.5,
  },
  invisible: {
    opacity: 0,
  },
  playerBoxWinner: {
    borderColor: Colors.gold,
    borderWidth: 4,
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  finalScoresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(212, 175, 55, 0.3)',
  },
  finalScoreText: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
    fontFamily: 'Oswald_600SemiBold',
    letterSpacing: 1,
  },
  finalScoreTextWinner: {
    color: Colors.gold,
  },
  finalScoreDivider: {
    color: Colors.textMuted,
    fontSize: Typography.xs,
  },
});

