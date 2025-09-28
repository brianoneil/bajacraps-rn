/**
 * Design system constants for Baja Craps
 */

export const Colors = {
  // Primary colors
  primary: '#2E7D32', // Green for craps table
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
  
  // Secondary colors
  secondary: '#D32F2F', // Red for dice
  secondaryLight: '#F44336',
  secondaryDark: '#B71C1C',
  
  // Accent colors
  accent: '#FF9800', // Orange for highlights
  accentLight: '#FFB74D',
  accentDark: '#F57C00',
  
  // Neutral colors
  background: '#0D1B2A', // Dark blue background
  surface: '#1B263B',
  surfaceLight: '#415A77',
  
  // Text colors
  textPrimary: '#FFFFFF',
  textSecondary: '#E0E1DD',
  textMuted: '#778DA9',
  
  // Status colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Dice colors
  diceWhite: '#FFFFFF',
  diceDots: '#000000',
  diceShadow: 'rgba(0, 0, 0, 0.3)',
  
  // Game table colors
  tableGreen: '#0F5132',
  tableFelt: '#1B5E20',
  tableEdge: '#8D6E63',
} as const;

export const Typography = {
  // Font families
  primary: 'System',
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
