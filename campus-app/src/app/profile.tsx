import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { loadProfile, type ProfileResult } from '@/data/loadProfile';

const messages = {
  unconfigured: 'Accounts are unavailable. Check the Supabase configuration and restart the app.',
  invalid: 'Your session is no longer valid. Sign in again to view your profile.',
  unavailable: 'Could not reach the account service. Check your connection and try again.',
};

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void loadProfile().then((result) => {
      if (active) setProfile(result);
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setProfile(null);
    setAttempt((current) => current + 1);
  }

  if (profile?.status === 'guest') return <Redirect href="/signup" />;

  const needsSignIn = profile?.status === 'invalid';
  const canRetry = profile?.status === 'unavailable';

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {!profile ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#183E32" />
            <Text accessibilityLiveRegion="polite" style={styles.message}>Checking your account…</Text>
          </View>
        ) : (
          <>
            {profile.status === 'ready' ? (
              <>
                <View style={styles.identity}>
                  <View style={styles.avatar}>
                    <Text accessible={false} style={styles.initials}>{profile.details.initials}</Text>
                  </View>
                  <Text accessibilityRole="header" style={styles.name}>{profile.details.name}</Text>
                </View>
                <View style={styles.card}>
                  <View style={styles.field}>
                    <Text style={styles.label}>Email</Text>
                    <Text selectable style={styles.value}>{profile.details.email}</Text>
                  </View>
                  <View style={[styles.field, styles.divider]}>
                    <Text style={styles.label}>Member since</Text>
                    <Text style={styles.value}>{profile.details.joined}</Text>
                  </View>
                </View>
              </>
            ) : (
              <Text accessibilityRole="alert" style={styles.message}>{messages[profile.status]}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (needsSignIn) router.replace({ pathname: '/signup', params: { mode: 'signin' } });
                else if (canRetry) retry();
                else router.dismissTo('/');
              }}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
              <Text style={styles.buttonLabel}>
                {needsSignIn ? 'Sign in' : canRetry ? 'Retry' : 'Back to Home'}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF7EF' },
  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    padding: 20,
    gap: 20,
  },
  loading: { alignItems: 'center', gap: 12, paddingVertical: 32 },
  message: { color: '#415247', fontSize: 17, lineHeight: 25 },
  identity: {
    backgroundColor: '#183E32',
    alignItems: 'center',
    borderRadius: 20,
    padding: 28,
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8C773',
  },
  initials: { color: '#183E32', fontSize: 30, fontWeight: '700' },
  name: { color: '#FFFCF2', fontSize: 26, fontWeight: '700', textAlign: 'center' },
  card: {
    backgroundColor: '#FFFEFA',
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D6DBCE',
  },
  field: { gap: 6, paddingVertical: 18 },
  divider: { borderTopWidth: 1, borderTopColor: '#D6DBCE' },
  label: { fontSize: 14, color: '#415247' },
  value: { fontSize: 17, fontWeight: '600', color: '#183E32' },
  button: {
    backgroundColor: '#183E32',
    borderRadius: 14,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: { backgroundColor: '#315C48' },
  buttonLabel: { color: '#FFFCF2', fontSize: 17, fontWeight: '700' },
});
