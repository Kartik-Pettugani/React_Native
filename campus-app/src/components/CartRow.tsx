import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { lineTotalPaise, useCart } from '@/context/CartContext';
import type { CartItem } from '@/types/cart';

export default function CartRow({ item }: { item: CartItem }) {
  const { removeFromCart } = useCart();
  const { product } = item;

  return (
    <View style={styles.card}>
      <View style={styles.details}>
        <Image source={{ uri: product.image }} style={styles.image} />
        <View style={styles.description}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.secondary}>{product.quantity}</Text>
          <Text style={styles.unitPrice}>₹{product.price.toFixed(2)} each</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.selector}>
          <QuantitySelector product={product} count={item.count} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${product.name}`}
          onPress={() => removeFromCart(product.id)}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
          <Text style={styles.removeLabel}>Remove</Text>
        </Pressable>
        <View style={styles.subtotal}>
          <Text style={styles.secondary}>Line total</Text>
          <Text style={styles.amount}>₹{(lineTotalPaise(item) / 100).toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFEFA',
    borderColor: '#D6DBCE',
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 16,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 12,
    backgroundColor: '#E5EDDF',
  },
  description: { flex: 1, gap: 4 },
  name: { color: '#183E32', fontSize: 18, fontWeight: '700' },
  secondary: { color: '#415247', fontSize: 14 },
  unitPrice: { color: '#183E32', fontSize: 15, fontWeight: '600' },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  selector: { width: 118 },
  remove: { minHeight: 44, justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  removeLabel: { color: '#983F30', fontSize: 14, fontWeight: '600' },
  subtotal: { alignItems: 'flex-end', marginLeft: 'auto', gap: 2 },
  amount: { color: '#183E32', fontSize: 17, fontWeight: '700' },
});
