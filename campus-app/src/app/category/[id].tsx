import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, Platform, StyleSheet, Text, View } from 'react-native';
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
  const category = categories.find((item) => item.id === id || item.slug === id);
  const categoryProducts = products.filter((product) => product.categoryId === category?.slug);

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      {category ? (
        <FlatList
          data={categoryProducts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ProductCard product={item} onAdd={showCartAlert} />}
          numColumns={2}
          contentContainerStyle={styles.content}
          columnWrapperStyle={styles.row}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.heading}>{category.name}</Text>
              <Text style={styles.description}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'product' : 'products'}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.description}>No products are listed in this category yet.</Text>
          }
        />
      ) : (
        <View style={styles.content}>
          <Text accessibilityRole="header" style={styles.heading}>Category not found</Text>
          <Text style={styles.description}>Go back to Home to choose an available category.</Text>
        </View>
      )}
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
  header: {
    gap: 4,
    paddingBottom: 6,
  },
  row: {
    justifyContent: 'space-between',
  },
  description: {
    color: '#415247',
    fontSize: 16,
    lineHeight: 24,
  },
});
