import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} resizeMode="cover" style={styles.image} />
      <View style={styles.details}>
        <Text numberOfLines={2} style={styles.name}>{product.name}</Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <View style={styles.actions}>
          <Text style={styles.price}>₹{product.price}</Text>
          {count === 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name}`}
              onPress={() => addToCart(product)}
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
              <Text style={styles.addLabel}>ADD</Text>
            </Pressable>
          ) : (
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
  addLabel: {
    color: '#FFFCF2',
    fontSize: 14,
    fontWeight: '700',
  },
});
