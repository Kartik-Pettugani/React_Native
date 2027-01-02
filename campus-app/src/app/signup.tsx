import type { AuthError } from '@supabase/supabase-js';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import {
  Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text,
  TextInput, View, type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  validateAccount, type AccountFields, type AccountMode, type FieldErrors,
} from '@/utils/accountValidation';
import { supabase } from '../../utils/supabase';

const modes = [
  { id: 'signup', label: 'Sign up' },
  { id: 'signin', label: 'Sign in' },
] as const;

const connectionError = 'Could not reach the account service. Check your connection and try again.';

function authMessage(error: AuthError) {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) return connectionError;
  if (error.status === 429) return 'Too many attempts. Wait a moment and try again.';

  switch (error.code) {
    case 'invalid_credentials':
      return 'Incorrect email or password. Try again.';
    case 'email_not_confirmed':
      return 'Confirm your email before signing in.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Try signing in with this email instead.';
    case 'weak_password':
      return 'Choose a stronger password and try again.';
    case 'email_address_invalid':
      return 'Check your email address and try again.';
    default:
      return 'Could not complete your request. Check your details and try again.';
  }
}

function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor="#647169"
        selectionColor="#315C48"
        {...input}
        accessibilityLabel={label}
        accessibilityHint={error}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.focused, error && styles.invalid]}
      />
      {error && (
        <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

export default function SignupScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const headerHeight = useHeaderHeight();
  const { mode: initialMode } = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<AccountMode>(initialMode === 'signin' ? 'signin' : 'signup');
  const [fields, setFields] = useState<AccountFields>({
    name: '', email: '', password: '', confirmation: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const signingUp = mode === 'signup';

  function switchMode(next: AccountMode) {
    if (next === mode || submitting.current) return;
    Keyboard.dismiss();
    setMode(next);
    setFields((current) => ({ ...current, password: '', confirmation: '' }));
    setErrors({});
    setMessage('');
  }

  function change(field: keyof AccountFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === 'password') delete next.confirmation;
      return next;
    });
    setMessage('');
  }

  async function submit() {
    // A second tap or keyboard submission can arrive before the disabled state renders.
    if (submitting.current) return;
    Keyboard.dismiss();
    setMessage('');
    const cleaned = { ...fields, name: fields.name.trim(), email: fields.email.trim() };
    const issues = validateAccount(mode, cleaned);
    setFields(cleaned);
    setErrors(issues);
    if (Object.keys(issues).length > 0) return;
    if (!supabase) {
      setMessage('Accounts are unavailable. Check the Supabase configuration.');
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const { name, email, password } = cleaned;
      const { data, error } = signingUp
        ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
        : await supabase.auth.signInWithPassword({ email, password });

      if (!navigation.isFocused()) return;
      if (error) {
        setMessage(authMessage(error));
        return;
      }

      setFields((current) => ({ ...current, password: '', confirmation: '' }));
      if (!data.session) {
        setMessage(signingUp
          ? 'Check your email for a confirmation link, then sign in.'
          : 'No session was started. Please sign in again.');
        return;
      }

      router.replace('/profile');
    } catch {
      if (navigation.isFocused()) setMessage(connectionError);
    } finally {
      submitting.current = false;
      if (navigation.isFocused()) setPending(false);
    }
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} style={styles.body}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View accessibilityRole="radiogroup" accessibilityLabel="Account mode" style={styles.modes}>
            {modes.map(({ id, label }) => (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityLabel={label}
                aria-checked={mode === id}
                disabled={pending}
                onPress={() => switchMode(id)}
                style={[styles.mode, mode === id && styles.selected]}>
                <Text style={[styles.modeLabel, mode === id && styles.selectedLabel]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={styles.heading}>
              {signingUp ? 'Create an account' : 'Welcome back'}
            </Text>
            <Text style={styles.note}>
              {signingUp ? 'Enter your details to join CampusStore.' : 'Sign in with your CampusStore email and password.'}
            </Text>
          </View>
          {signingUp && (
            <Field
              label="Full name"
              editable={!pending}
              autoCapitalize="words"
              autoComplete="name"
              placeholder="Your full name"
              value={fields.name}
              onChangeText={(value) => change('name', value)}
              error={errors.name}
            />
          )}
          <Field
            label="Email"
            editable={!pending}
            keyboardType="email-address"
            autoComplete="email"
            placeholder="name@example.com"
            value={fields.email}
            onChangeText={(value) => change('email', value)}
            error={errors.email}
          />
          <Field
            label="Password"
            editable={!pending}
            secureTextEntry
            autoComplete="off"
            placeholder={signingUp ? 'At least 8 characters' : 'Enter your password'}
            value={fields.password}
            onChangeText={(value) => change('password', value)}
            error={errors.password}
            onSubmitEditing={signingUp ? undefined : submit}
          />
          {signingUp && (
            <Field
              label="Confirm password"
              editable={!pending}
              secureTextEntry
              autoComplete="off"
              placeholder="Repeat your password"
              value={fields.confirmation}
              onChangeText={(value) => change('confirmation', value)}
              error={errors.confirmation}
              onSubmitEditing={submit}
            />
          )}
        </ScrollView>
        <View style={styles.footer}>
          {message !== '' && (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message}>
              {message}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: pending, disabled: pending }}
            disabled={pending}
            onPress={submit}
            style={({ pressed }) => [styles.submit, (pressed || pending) && styles.pressed]}>
            <Text accessibilityLiveRegion="polite" style={styles.submitLabel}>
              {pending
                ? (signingUp ? 'Creating account…' : 'Signing in…')
                : (signingUp ? 'Create account' : 'Sign in')}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF7EF' },
  body: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  content: { padding: 20, gap: 18 },
  modes: { flexDirection: 'row', backgroundColor: '#183E32', borderRadius: 16, padding: 5 },
  mode: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  selected: { backgroundColor: '#E8C773' },
  modeLabel: { fontSize: 16, fontWeight: '600', color: '#FFFCF2' },
  selectedLabel: { color: '#183E32' },
  intro: { gap: 6 },
  heading: { color: '#183E32', fontSize: 28, fontWeight: '700' },
  note: { color: '#415247', fontSize: 16, lineHeight: 23 },
  field: { gap: 7 },
  label: { fontSize: 16, fontWeight: '600', color: '#233B30' },
  input: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#849284',
    backgroundColor: '#FFFEFA',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#183E32',
    fontSize: 16,
  },
  focused: { borderColor: '#183E32' },
  invalid: { borderColor: '#983F30' },
  error: { color: '#983F30', fontSize: 14, lineHeight: 19 },
  footer: { paddingHorizontal: 20, paddingVertical: 14, gap: 12 },
  message: { backgroundColor: '#F7EACB', color: '#523B16', padding: 14, borderRadius: 12, fontSize: 16 },
  submit: { backgroundColor: '#183E32', borderRadius: 14, minHeight: 52, justifyContent: 'center' },
  pressed: { backgroundColor: '#315C48' },
  submitLabel: { color: '#FFFCF2', textAlign: 'center', fontSize: 17, fontWeight: '700' },
});
