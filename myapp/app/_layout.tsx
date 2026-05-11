import "../global.css";
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';
import { useFonts, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold, Poppins_900Black } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_900Black,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(seller)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="register" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="scan/scan-result" options={{ headerShown: false }} />
        <Stack.Screen name="scan/scan-history" options={{ headerShown: false }} />
        <Stack.Screen name="notifications/alert" options={{ headerShown: false }} />
        <Stack.Screen name="farm/my-farm" options={{ headerShown: false }} />
        <Stack.Screen name="farm/edit-farm" options={{ headerShown: false }} />
        <Stack.Screen name="farm/crops-details" options={{ headerShown: false }} />
        <Stack.Screen name="store/index" options={{ headerShown: false }} />
        <Stack.Screen name="profile/personal-info" options={{ headerShown: false }} />
        <Stack.Screen name="profile/language" options={{ headerShown: false }} />
        <Stack.Screen name="profile/orders" options={{ headerShown: false }} />
        <Stack.Screen name="profile/support" options={{ headerShown: false }} />
        <Stack.Screen name="store/wishlist" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/essential-info" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/farm-setup" options={{ headerShown: false }} />

        <Stack.Screen name="404" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}