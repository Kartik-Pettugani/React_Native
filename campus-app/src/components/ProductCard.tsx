import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { productImages, type Product } from '@/data/products';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <Image source={productImages[product.image]} style={styles.image} />
      <View style={styles.details}>
        <Text numberOfLines={2} style={styles.name}>{product.name}</Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <View style={styles.actions}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
            onPress={() => onAdd(product)}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D6DBCE',
    borderRadius: 12,
    backgroundColor: '#FFFEFA',
  },
  image: {
    width: '32%',
    maxWidth: 124,
    height: 'auto',
    aspectRatio: 1,
    borderRadius: 8,
  },
  details: {
    flex: 1,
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
    marginTop: 6,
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
