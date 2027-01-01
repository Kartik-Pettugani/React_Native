import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { loadCategories, loadingCatalogue } from '@/data/loadCategories';

export default function ExploreScreen() {
  const [catalogue, setCatalogue] = useState(loadingCatalogue);

  useEffect(() => loadCategories(setCatalogue), []);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Explore categories</Text>
        {catalogue.message ? (
          <Text accessibilityLiveRegion="polite" style={styles.message}>{catalogue.message}</Text>
        ) : null}
        {catalogue.categories.map((category) => (
          <Link
            key={category.id}
            href={{ pathname: '/category/[id]', params: { id: category.id } }}
            asChild>
            <Pressable accessibilityRole="link" accessibilityLabel={category.name}>
              {({ pressed }) => (
                <View style={[styles.row, pressed && styles.pressed]}>
                  <Image source={{ uri: category.image }} style={styles.thumbnail} />
                  <Text style={styles.name}>{category.name}</Text>
                  <Text accessible={false} style={styles.arrow}>›</Text>
                </View>
              )}
            </Pressable>
          </Link>
        ))}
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
    padding: 20,
    gap: 12,
  },
  title: {
    marginBottom: 6,
    color: '#183E32',
    fontSize: 28,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D6DBCE',
    backgroundColor: '#FFFEFA',
  },
  message: {
    color: '#415247',
    fontSize: 16,
    lineHeight: 25,
  },
  pressed: {
    backgroundColor: '#E5EDDF',
  },
  thumbnail: {
    width: 72,
    height: 64,
    borderRadius: 7,
  },
  name: {
    flex: 1,
    color: '#183E32',
    fontSize: 17,
    fontWeight: '600',
  },
  arrow: {
    marginRight: 6,
    color: '#415247',
    fontSize: 24,
  },
});
