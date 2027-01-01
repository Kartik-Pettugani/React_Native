import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import { formatItemCount, formatPrice } from '@/utils/cartFormatting';

export default function FloatingCartBar() {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();
  if (totalItems === 0) return null;
  const count = formatItemCount(totalItems);
  const amount = formatPrice(totalAmount);

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        <View
          accessible
          accessibilityLabel={`Cart total, ${count}, ${amount}`}
          accessibilityLiveRegion="polite"
          style={styles.summary}>
          <Text style={styles.count}>{count}</Text>
          <Text style={styles.amount}>{amount}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/cart')}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.label}>View Cart</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 'auto',
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
    paddingLeft: 18,
    backgroundColor: '#183E32',
    borderRadius: 20,
    boxShadow: '0 3px 8px rgba(24, 62, 50, 0.18)',
  },
  summary: {
    gap: 2,
  },
  count: {
    color: '#FAF7EF',
    fontSize: 14,
  },
  amount: {
    color: '#FFFCF2',
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  button: {
    backgroundColor: '#E8C773',
    borderRadius: 12,
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    color: '#183E32',
    fontSize: 16,
    fontWeight: '700',
  },
});
