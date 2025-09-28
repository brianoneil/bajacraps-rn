# Baja Craps 🎲

A beautiful React Native Expo application implementing the unique Baja Craps dice game with stunning animations and intuitive gameplay.

## 🎮 Game Overview

Baja Craps is a two-player dice game with unique scoring rules that create exciting gameplay dynamics. Players take turns rolling two dice, with the goal of being the first to reach the target score.

### Game Rules

- **Point Scoring**: Roll 7 or 11 with no established number to score a point and continue your turn
- **Crap Out**: Roll 2, 3, or 12 with no established number to end your turn (no point lost)
- **Establish Number**: Roll any other number (4, 5, 6, 8, 9, 10) to establish a point
- **Make Your Point**: Once a number is established, roll it again to score and reset
- **Seven Out**: Roll 7 before making your established number to end your turn
- **Leading Player System**: Points are added to the leading player or subtracted when the non-leading player scores

## ✨ Features

- 🎲 **Realistic Dice Animations**: Beautiful 3D-style dice with rolling animations
- 👥 **Two-Player Gameplay**: Local multiplayer on a single device
- 💾 **Persistent Storage**: Player names and settings saved across app restarts
- 🎨 **Beautiful UI**: Dark theme with casino-inspired design
- 📱 **Responsive Design**: Works on phones, tablets, and web
- ⚙️ **Customizable Settings**: Adjustable target score, player names, and preferences
- 🔊 **Haptic Feedback**: Tactile feedback for different game events
- 📊 **Game History**: Track game events and progress

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (optional, but recommended)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd baja-craps-expo-v4
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open the app:
   - **Web**: Press `w` in the terminal or visit `http://localhost:8081`
   - **iOS**: Press `i` to open in iOS Simulator
   - **Android**: Press `a` to open in Android Emulator
   - **Physical Device**: Scan the QR code with Expo Go app

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── game/           # Game-specific components
│   │   ├── AnimatedDice.tsx
│   │   ├── DiceFace.tsx
│   │   ├── GameControls.tsx
│   │   └── PlayerCard.tsx
│   └── ui/             # Generic UI components
│       └── Button.tsx
├── contexts/           # React Context providers
│   └── GameContext.tsx # Main game state management
├── screens/            # Screen components
│   ├── GameScreen.tsx
│   └── SettingsScreen.tsx
├── types/              # TypeScript type definitions
│   └── game.ts
├── utils/              # Utility functions
│   ├── gameLogic.ts
│   └── __tests__/      # Unit tests
└── constants/          # App constants
    └── design.ts       # Design system tokens
```

## 🎯 How to Play

1. **Setup**: Enter player names and set target score (default: 11 points)
2. **Start Game**: Tap "Start Game" to begin
3. **Roll Dice**: Current player taps "Roll Dice" to roll
4. **Follow Rules**: Game automatically handles scoring and turn changes
5. **Win**: First player to reach target score wins!

### Scoring Examples

- Roll 7 with no point → Score 1 point, continue turn
- Roll 2 with no point → Crap out, turn changes
- Roll 6 with no point → 6 becomes the established number
- Roll 6 again → Score 1 point, reset established number
- Roll 7 with 6 established → Seven out, turn changes

## 🛠️ Development

### Architecture

The app uses a clean, maintainable architecture:

- **State Management**: React Context API with useReducer for complex state
- **Type Safety**: Full TypeScript implementation
- **Component Design**: Reusable components with consistent design system
- **Data Persistence**: AsyncStorage for settings and player data
- **Animation**: React Native Animated API for smooth dice animations

### Key Technologies

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Navigation between screens
- **AsyncStorage**: Local data persistence
- **Expo Haptics**: Tactile feedback

### Testing

Run the test suite:
```bash
npm test
```

The app includes comprehensive unit tests for game logic to ensure rule compliance.

## 🎨 Design System

The app features a cohesive design system with:

- **Color Palette**: Casino-inspired dark theme with green, red, and gold accents
- **Typography**: Clear hierarchy with monospace fonts for scores
- **Spacing**: Consistent spacing scale
- **Components**: Reusable UI components with variants
- **Animations**: Smooth transitions and feedback

## 📱 Platform Support

- ✅ **iOS**: Native iOS app
- ✅ **Android**: Native Android app
- ✅ **Web**: Progressive Web App
- 🔄 **Future**: Bluetooth multiplayer (Phase 2)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by traditional Craps gameplay
- Built with Expo and React Native
- Design inspired by casino aesthetics
