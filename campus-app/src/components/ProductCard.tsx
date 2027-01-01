import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getProductCount } = useCart();
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} resizeMode="cover" style={styles.image} />
      {count > 0 && (
        <Text style={styles.inCart} accessibilityLabel={`${product.name}, ${count} in cart`}>
          {count} in cart
        </Text>
      )}
      <View style={styles.details}>
        <Text numberOfLines={2} style={styles.name}>{product.name}</Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <View style={styles.actions}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
            onPress={() => addToCart(product)}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
            <Text style={styles.addLabel}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D6DBCE',
    borderRadius: 12,
    backgroundColor: '#FFFEFA',
  },
  image: {
    backgroundColor: '#E5EDDF',
    width: '100%',
    height: 'auto',
    aspectRatio: 1,
  },
  inCart: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#183E32',
    color: '#FFFCF2',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 13,
    fontWeight: '600',
  },
  details: {
    flex: 1,
    padding: 10,
    gap: 4,
  },
  name: {
    color: '#183E32',
    fontSize: 17,
    fontWeight: '600',
  },
  quantity: {
    color: '#415247',
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 'auto',
    paddingTop: 6,
  },
  price: {
    color: '#183E32',
    fontSize: 18,
    fontWeight: '700',
  },
  addButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#183E32',
  },
  pressed: {
    backgroundColor: '#315C48',
  },
  addLabel: {
    color: '#FFFCF2',
    fontSize: 14,
    fontWeight: '700',
  },
});
