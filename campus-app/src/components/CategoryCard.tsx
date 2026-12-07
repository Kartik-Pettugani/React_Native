import { Image, Pressable, StyleSheet, Text } from 'react-native';

import { categoryImages, type Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={category.name}
      onPress={() => onPress(category)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={categoryImages[category.image]} resizeMode="cover" style={styles.image} />
      <Text style={styles.name}>{category.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    overflow: 'hidden',
    backgroundColor: '#FFFEFA',
    borderColor: '#D6DBCE',
    borderWidth: 1,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  image: {
    width: '100%',
    height: 'auto',
    aspectRatio: 1.5,
  },
  name: {
    padding: 12,
    color: '#183E32',
    fontSize: 16,
    fontWeight: '600',
  },
});
