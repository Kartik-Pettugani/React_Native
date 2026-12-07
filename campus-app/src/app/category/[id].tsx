import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

function showCartAlert(product: Product) {
  const message = 'Cart is coming soon.';
  if (Platform.OS === 'web') {
    window.alert(`${product.name}\n${message}`);
    return;
  }
  Alert.alert(product.name, message);
}

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.heading}>
          {category?.name ?? 'Category not found'}
        </Text>
        {category ? (
          categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={showCartAlert} />
          ))
        ) : (
          <Text style={styles.description}>Go back to Home to choose an available category.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FAF7EF',
  },
  content: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
    gap: 10,
  },
  heading: {
    color: '#183E32',
    fontSize: 28,
    fontWeight: '700',
  },
  description: {
    color: '#415247',
    fontSize: 16,
    lineHeight: 24,
  },
});
