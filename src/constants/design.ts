/**
 * Design system constants for Baja Craps
 */

export const Colors = {
  // Primary colors - Modern gradient scheme
  primary: '#667eea', // Modern blue-purple
  primaryLight: '#764ba2',
  primaryDark: '#4c63d2',
  
  // Secondary colors - Vibrant accent
  secondary: '#f093fb', // Pink gradient
  secondaryLight: '#f5576c',
  secondaryDark: '#4facfe',
  
  // Accent colors - Electric
  accent: '#00d4ff', // Electric blue
  accentLight: '#00a8ff',
  accentDark: '#0099cc',
  
  // Neutral colors - Dark modern theme
  background: '#0a0e27', // Deep dark blue
  surface: '#1a1d3a',
  surfaceLight: '#2d3142',
  surfaceGlass: 'rgba(255, 255, 255, 0.1)',
  
  // Text colors
  textPrimary: '#ffffff',
  textSecondary: '#e2e8f0',
  textMuted: '#94a3b8',
  
  // Status colors - Modern
  success: '#10b981', // Emerald
  warning: '#f59e0b', // Amber
  error: '#ef4444', // Red
  info: '#3b82f6', // Blue
  
  // Dice colors - Enhanced
  diceWhite: '#ffffff',
  diceDots: '#1f2937',
  diceShadow: 'rgba(0, 0, 0, 0.4)',
  diceGradient: ['#ffffff', '#f8fafc'],
  
  // Game table colors - Modern felt
  tableGreen: '#064e3b',
  tableFelt: '#065f46',
  tableEdge: '#a78bfa',
  tableGradient: ['#064e3b', '#065f46', '#047857'],
  
  // Enhanced accent colors - Metallic
  gold: '#fbbf24',
  goldLight: '#fde68a',
  goldDark: '#d97706',
  goldGradient: ['#fbbf24', '#f59e0b'],
  
  // Glassmorphism
  glass: 'rgba(255, 255, 255, 0.1)',
  glassBorder: 'rgba(255, 255, 255, 0.2)',
  
  // Neon effects
  neon: '#00ffff',
  neonPink: '#ff00ff',
  neonGreen: '#00ff00',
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
  // Modern glow effects
  glow: {
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 0,
  },
  glowGold: {
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 0,
  },
  glowPink: {
    shadowColor: '#f093fb',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 0,
  },
  // Glassmorphism
  glass: {
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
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
