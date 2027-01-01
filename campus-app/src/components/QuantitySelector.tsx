import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types/cart';

export default function QuantitySelector({ product, count }: CartItem) {
  const { addToCart, decrementQuantity } = useCart();

  return (
    <View style={styles.selector}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease quantity of ${product.name}`}
        onPress={() => decrementQuantity(product.id)}
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
        <Text style={styles.symbol}>−</Text>
      </Pressable>
      <Text
        accessibilityLabel={`${product.name}, ${count} in cart`}
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.count}>
        {count}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase quantity of ${product.name}`}
        onPress={() => addToCart(product)}
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
        <Text style={styles.symbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#183E32',
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: {
    color: '#FFFCF2',
    fontSize: 22,
    fontWeight: '600',
  },
  count: {
    flex: 1,
    textAlign: 'center',
    color: '#E8C773',
    fontSize: 17,
    fontWeight: '700',
  },
  pressed: {
    backgroundColor: '#315C48',
  },
});
