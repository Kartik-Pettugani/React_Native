import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantitySelector from '@/components/QuantitySelector';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';
import { formatPrice } from '@/utils/cartFormatting';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getProductCount } = useCart();
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} resizeMode="cover" style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <View style={styles.actions}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {count === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name}`}
              onPress={() => addToCart(product)}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
              <Text style={styles.addLabel}>ADD</Text>
            </Pressable>
          ) : (
            <QuantitySelector product={product} count={count} />
          )}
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
    alignItems: 'center',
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
