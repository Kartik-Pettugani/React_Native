import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform, StatusBar } from 'react-native';

import { CartProvider } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

// Keep Home in the stack when a screen is opened from a direct link.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web' || !supabase) return;

    const { auth } = supabase;
    function updateRefresh(state: typeof AppState.currentState) {
      if (state === 'active') void auth.startAutoRefresh();
      else void auth.stopAutoRefresh();
    }

    const listener = AppState.addEventListener('change', updateRefresh);
    updateRefresh(AppState.currentState);
    return () => {
      listener.remove();
      void auth.stopAutoRefresh();
    };
  }, []);

  return (
    <CartProvider>
      <StatusBar barStyle="dark-content" />
      <Stack screenOptions={{ headerTintColor: '#183E32' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'CampusStore' }} />
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
        <Stack.Screen name="cart" options={{ title: 'Cart' }} />
        <Stack.Screen name="signup" options={{ title: 'Account' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      </Stack>
    </CartProvider>
  );
}
