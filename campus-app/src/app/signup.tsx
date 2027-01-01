import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState } from 'react';
import {
  Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text,
  TextInput, View, type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  validateAccount, type AccountFields, type AccountMode, type FieldErrors,
} from '@/utils/accountValidation';

const modes = [
  { id: 'signup', label: 'Sign up' },
  { id: 'signin', label: 'Sign in' },
] as const;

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
  const headerHeight = useHeaderHeight();
  const [mode, setMode] = useState<AccountMode>('signup');
  const [fields, setFields] = useState<AccountFields>({
    name: '', email: '', password: '', confirmation: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [validated, setValidated] = useState(false);
  const signingUp = mode === 'signup';

  function switchMode(next: AccountMode) {
    if (next === mode) return;
    Keyboard.dismiss();
    setMode(next);
    setFields((current) => ({ ...current, password: '', confirmation: '' }));
    setErrors({});
    setValidated(false);
  }

  function change(field: keyof AccountFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === 'password') delete next.confirmation;
      return next;
    });
    setValidated(false);
  }

  function submit() {
    Keyboard.dismiss();
    const cleaned = { ...fields, name: fields.name.trim(), email: fields.email.trim() };
    const issues = validateAccount(mode, cleaned);
    const valid = Object.keys(issues).length === 0;
    setFields(valid ? { ...cleaned, password: '', confirmation: '' } : cleaned);
    setErrors(issues);
    setValidated(valid);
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
            <Text style={styles.note}>This preview checks your details on this device only.</Text>
          </View>
          {signingUp && (
            <Field
              label="Full name"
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
            keyboardType="email-address"
            autoComplete="email"
            placeholder="name@example.com"
            value={fields.email}
            onChangeText={(value) => change('email', value)}
            error={errors.email}
          />
          <Field
            label="Password"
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
          {validated && (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.success}>
              {signingUp
                ? 'Sign-up details are valid. No account was created.'
                : 'Sign-in details are valid. You are still signed out.'}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={submit}
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}>
            <Text style={styles.submitLabel}>Check details</Text>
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
  success: { backgroundColor: '#E5EDDF', color: '#183E32', padding: 14, borderRadius: 12, fontSize: 16 },
  submit: { backgroundColor: '#183E32', borderRadius: 14, minHeight: 52, justifyContent: 'center' },
  pressed: { backgroundColor: '#315C48' },
  submitLabel: { color: '#FFFCF2', textAlign: 'center', fontSize: 17, fontWeight: '700' },
});
