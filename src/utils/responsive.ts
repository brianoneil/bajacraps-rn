import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const isSmallScreen = screenWidth < 375;
export const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
export const isLargeScreen = screenWidth >= 414;

export const isShortScreen = screenHeight < 667;
export const isTallScreen = screenHeight >= 812;

// Responsive spacing
export const getResponsiveSpacing = (base: number) => {
  if (isSmallScreen) return base * 0.8;
  if (isLargeScreen) return base * 1.2;
  return base;
};

// Responsive font size
export const getResponsiveFontSize = (base: number) => {
  if (isSmallScreen) return base * 0.9;
  if (isLargeScreen) return base * 1.1;
  return base;
};

// Get dice size based on screen
export const getResponsiveDiceSize = (): 'sm' | 'md' | 'lg' | 'xl' => {
  if (isSmallScreen) return 'sm';
  if (isMediumScreen) return 'md';
  return 'lg';
};

// Check if we should use compact layout
export const shouldUseCompactLayout = () => {
  return isShortScreen || isSmallScreen;
};

export const screenDimensions = {
  width: screenWidth,
  height: screenHeight,
  isSmall: isSmallScreen,
  isMedium: isMediumScreen,
  isLarge: isLargeScreen,
  isShort: isShortScreen,
  isTall: isTallScreen,
};
