import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Oswald_600SemiBold, Oswald_700Bold, useFonts } from '@expo-google-fonts/oswald';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ConnectionProvider } from '@/src/contexts/ConnectionContext';
import { GameProvider } from '@/src/contexts/GameContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded] = useFonts({
    Oswald_700Bold,
    Oswald_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ConnectionProvider>
      <GameProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="settings"
            options={{
              presentation: 'modal',
              title: 'Settings',
              headerShown: true,
              headerStyle: {
                backgroundColor: '#0a5c3a',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontFamily: 'Oswald_700Bold',
                fontSize: 18,
                letterSpacing: 2,
              },
            }}
          />
          <Stack.Screen
            name="create-game"
            options={{
              presentation: 'modal',
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="join-game"
            options={{
              presentation: 'modal',
              headerShown: false,
            }}
          />
        </Stack>
        <StatusBar style="light" />
      </ThemeProvider>
      </GameProvider>
    </ConnectionProvider>
  );
}
