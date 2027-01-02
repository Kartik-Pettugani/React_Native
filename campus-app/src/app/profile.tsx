import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '../../utils/supabase';

export default function ProfileScreen() {
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const result = await supabase?.auth.getSession();
        if (active) setHasSession(Boolean(result?.data.session && !result.error));
      } catch {
        if (active) setHasSession(false);
      }
    }

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  if (hasSession === false) return <Redirect href="/signup" />;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      {hasSession === null ? (
        <ActivityIndicator accessibilityLabel="Checking session" color="#183E32" />
      ) : (
        <>
          <Text accessibilityRole="header" style={styles.heading}>Welcome to CampusStore</Text>
          <Text style={styles.note}>You’re signed in.</Text>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF7EF', padding: 24, gap: 12 },
  heading: { color: '#183E32', fontSize: 28, fontWeight: '700' },
  note: { color: '#415247', fontSize: 17 },
});
