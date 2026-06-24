import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import axios from 'axios';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';
import { useStore } from '../store/useStore';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Logo } from '../components/Logo';

export default function RootLayout() {
  const { user, isAuthReady, checkAuth } = useStore();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    MaterialIcons.loadFont()
      .then(() => setFontsLoaded(true))
      .catch(() => setFontsLoaded(true));
  }, []);
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    checkAuth();

    // Auto logout jika token invalid / expired (401)
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          useStore.getState().logout().then(() => {
            router.replace('/login');
          });
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  useEffect(() => {
    if (!navigationState?.key || !isAuthReady) return;

    const inTabsGroup = segments[0] === '(tabs)';

    if (!user && inTabsGroup) {
      // Belum login → langsung ke login
      router.replace('/login');
    } else if (!user && segments[0] !== 'login') {
      // Halaman lain selain login tanpa user → ke login
      router.replace('/login');
    } else if (user && segments[0] === 'login') {
      router.replace('/(tabs)');
    }
  }, [user, isAuthReady, segments, navigationState?.key]);

  // Tampilkan loading splash selama checkAuth() berjalan atau font belum siap
  if (!fontsLoaded || !isAuthReady) {
    return (
      <View style={styles.splash}>
        <Logo size="lg" />
        <Text style={styles.splashTitle}>Toko Nabil</Text>
        <ActivityIndicator size="small" color="#FFFFFF" style={styles.splashSpinner} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="products/form" options={{ headerShown: false }} />
        <Stack.Screen name="products/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="transactions/index" options={{ headerShown: false }} />
        <Stack.Screen name="transactions/[id]" options={{ headerShown: false }} />
      </Stack>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: '#FFFFFF',
    marginTop: 20,
  },
  splashSpinner: {
    marginTop: 40,
  },
});
