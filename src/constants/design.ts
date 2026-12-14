/**
 * Design system constants for Baja Craps
 */

export const Colors = {
  // Casino felt — primary surface
  primary: '#0a5c3a',
  primaryLight: '#0d6b42',
  primaryDark: '#064e3b',

  // Deeper action green
  secondary: '#15803d',
  secondaryLight: '#16a34a',
  secondaryDark: '#0f5f2e',

  // Casino gold — active states, leading player, wins
  accent: '#D4AF37',
  accentLight: '#F0D060',
  accentDark: '#B8962A',

  // Casino floor / table surround
  background: '#1a0c06',
  surface: '#2a1208',
  surfaceLight: '#3a1a0a',
  surfaceGlass: 'rgba(10, 92, 58, 0.5)',

  // Text — warm cream (not cold white)
  textPrimary: '#f5f0e8',
  textSecondary: '#d4c8b0',
  textMuted: '#9c8a6e',

  // Status
  success: '#10b981',
  warning: '#D4AF37',
  error: '#c0392b',
  info: '#4a90a4',

  // Dice
  diceWhite: '#f5f0e8',
  diceDots: '#1a0c06',
  diceShadow: 'rgba(0, 0, 0, 0.5)',
  diceGradient: ['#f5f0e8', '#ede8de'],

  // Game table
  tableGreen: '#0a5c3a',
  tableFelt: '#0d6b42',
  tableEdge: '#D4AF37',
  tableGradient: ['#064e3b', '#0a5c3a', '#0d6b42'],

  // Gold
  gold: '#D4AF37',
  goldLight: '#F0D060',
  goldDark: '#B8962A',
  goldGradient: ['#D4AF37', '#B8962A'],

  // Wood rail
  rail: '#7a3410',
  railDark: '#5a2608',

  // Border / glass aliases (kept for backward compat)
  glass: 'rgba(10, 92, 58, 0.5)',
  glassBorder: 'rgba(245, 240, 232, 0.2)',
} as const;

export const Typography = {
  // Font families
  display: 'Oswald_700Bold',       // Casino display: title, numbers, scores
  displayMedium: 'Oswald_600SemiBold', // Secondary display: labels, subheadings
  primary: 'System',               // UI text: player names, info, settings
  monospace: 'Courier New',
  
  // Font sizes
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
  
  // Font weights
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

export const BorderRadius = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.37,
    shadowRadius: 7.49,
    elevation: 12,
  },
  // Casino glow effects
  glow: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 0,
  },
  glowGold: {
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 0,
  },
  glowWarm: {
    shadowColor: '#f5f0e8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 0,
  },
} as const;

export const Layout = {
  // Screen dimensions
  minTouchTarget: 44,
  
  // Component sizes
  buttonHeight: {
    sm: 32,
    md: 44,
    lg: 56,
  },
  
  // Dice dimensions
  diceSize: {
    sm: 40,
    md: 60,
    lg: 80,
    xl: 100,
  },
  
  // Container widths
  container: {
    sm: 320,
    md: 768,
    lg: 1024,
  },
} as const;

export const Animation = {
  // Duration
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
    dice: 1500,
  },
  
  // Easing
  easing: {
    linear: 'linear',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
} as const;

// Component-specific styles
export const ComponentStyles = {
  dice: {
    borderRadius: BorderRadius.md,
    shadowColor: Colors.diceShadow,
    backgroundColor: Colors.diceWhite,
  },
  
  button: {
    primary: {
      backgroundColor: Colors.primary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
    },
    secondary: {
      backgroundColor: Colors.secondary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
    },
  },
  
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  
  gameTable: {
    backgroundColor: Colors.tableGreen,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.lg,
  },
} as const;
