import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CatalogueRetry from '@/components/CatalogueRetry';
import FloatingCartBar from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

type CategoryResult =
  | { id: string; status: 'error'; message: string }
  | { id: string; status: 'missing' }
  | { id: string; status: 'ready'; category: Category; products: Product[] };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [result, setResult] = useState<CategoryResult | null>(null);
  const [attempt, setAttempt] = useState(0);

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
          setResult({ id, status: 'error', message: 'Check your connection and try again.' });
        }
      }
    }

    void loadCategory();
    return () => {
      active = false;
    };
  }, [id, attempt]);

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
              <Text style={styles.description}>
                {products.length} {products.length === 1 ? 'product' : 'products'}
              </Text>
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
          {supabase && <CatalogueRetry onPress={() => setAttempt((value) => value + 1)} />}
        </View>
      ) : (
        <View style={styles.content}>
          <Text accessibilityLiveRegion="polite" style={styles.description}>Loading products…</Text>
        </View>
      )}
      <FloatingCartBar />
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
