import { Pressable, StyleSheet, Text } from 'react-native';

export default function CatalogueRetry({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Loads the catalogue again without leaving this screen"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.label}>Retry</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 24,
    backgroundColor: '#183E32',
    borderRadius: 12,
  },
  pressed: { backgroundColor: '#315C48' },
  label: { color: '#FFFCF2', fontSize: 16, fontWeight: '700' },
});
