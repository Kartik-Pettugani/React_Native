import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

type CategoryResult =
  | { id: string; status: 'error'; message: string }
  | { id: string; status: 'missing' }
  | { id: string; status: 'ready'; category: Category; products: Product[] };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cartItems } = useCart();
  const cartCount = cartItems.reduce((total, item) => total + item.count, 0);
  const [result, setResult] = useState<CategoryResult | null>(null);

  useEffect(() => {
    let active = true;
    setResult(null);

    async function loadCategory() {
      if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
        setResult({ id, status: 'missing' });
        return;
      }
      if (!supabase) {
        setResult({ id, status: 'error', message: 'Check the Supabase URL and publishable key in .env.local.' });
        return;
      }

      try {
        const [categoryResponse, productsResponse] = await Promise.all([
          supabase.from('category').select('id, name, image').eq('id', id).maybeSingle(),
          supabase
            .from('products')
            .select('id, name, image, category_id, quantity, price')
            .eq('category_id', id)
            .order('id'),
        ]);

        if (!active) return;
        if (categoryResponse.error) throw categoryResponse.error;
        if (productsResponse.error) throw productsResponse.error;

        const category = categoryResponse.data;
        if (!category) {
          setResult({ id, status: 'missing' });
          return;
        }

        const products = productsResponse.data.map((product) => ({
          ...product,
          id: String(product.id),
          category_id: String(product.category_id),
          price: Number(product.price),
        }));
        setResult({
          id,
          status: 'ready',
          category: { ...category, id: String(category.id) },
          products,
        });
      } catch {
        if (active) {
          setResult({ id, status: 'error', message: 'Check your connection and reopen this category.' });
        }
      }
    }

    void loadCategory();
    return () => {
      active = false;
    };
  }, [id]);

  // Never display the previous route's result while the new effect is starting.
  const current = result?.id === id ? result : null;
  const category = current?.status === 'ready' ? current.category : null;
  const products = current?.status === 'ready' ? current.products : [];
  const cells = products.length % 2 === 1 ? [...products, null] : products;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      {category ? (
        <FlatList<Product | null>
          key={id}
          data={cells}
          keyExtractor={(item) => item?.id ?? 'layout-spacer'}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              {item && <ProductCard product={item} />}
            </View>
          )}
          numColumns={2}
          contentContainerStyle={styles.content}
          columnWrapperStyle={styles.row}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.heading}>{category.name}</Text>
              <View style={styles.counts}>
                <Text style={styles.description}>
                  {products.length} {products.length === 1 ? 'product' : 'products'}
                </Text>
                <Text style={styles.cartCount} accessibilityLiveRegion="polite">
                  Cart · {cartCount} {cartCount === 1 ? 'item' : 'items'}
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.description}>No products are listed in this category yet.</Text>
          }
        />
      ) : current?.status === 'missing' ? (
        <View style={styles.content}>
          <Text accessibilityRole="header" style={styles.heading}>Category not found</Text>
          <Text style={styles.description}>Go back to Home to choose an available category.</Text>
        </View>
      ) : current?.status === 'error' ? (
        <View style={styles.content}>
          <Text accessibilityRole="alert" style={styles.heading}>Could not load category</Text>
          <Text style={styles.description}>{current.message}</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <Text accessibilityLiveRegion="polite" style={styles.description}>Loading products…</Text>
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
  counts: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  cartCount: {
    color: '#183E32',
    backgroundColor: '#E8C773',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  description: {
    color: '#415247',
    fontSize: 16,
    lineHeight: 24,
  },
});
