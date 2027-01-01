import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';

export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <Text accessibilityRole="header" style={styles.heading}>Your cart</Text>
      <Text style={styles.summary}>
        {totalItems === 0
          ? 'Your cart is empty.'
          : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} · ₹${totalAmount.toFixed(2)}`}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FAF7EF',
    padding: 24,
    gap: 12,
  },
  heading: {
    color: '#183E32',
    fontSize: 28,
    fontWeight: '700',
  },
  summary: {
    color: '#415247',
    fontSize: 20,
  },
});
