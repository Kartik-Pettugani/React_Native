import { Link } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories, categoryImages } from '@/data/categories';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Explore categories</Text>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={{ pathname: '/category/[id]', params: { id: category.id } }}
            asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={category.name}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <Image source={categoryImages[category.image]} style={styles.thumbnail} />
              <Text style={styles.name}>{category.name}</Text>
              <Text accessible={false} style={styles.arrow}>›</Text>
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
