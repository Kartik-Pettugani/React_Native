import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CatalogueRetry from '@/components/CatalogueRetry';
import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import { useCategories } from '@/data/loadCategories';
import type { Category } from '@/types/category';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [campus, setCampus] = useState('New Campus');
  const [searchQuery, setSearchQuery] = useState('');
  const catalogue = useCategories();
  const trimmedQuery = searchQuery.trim();

  function openCategory(category: Category) {
    router.navigate({ pathname: '/category/[id]', params: { id: category.id } });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Campus" style={styles.locationRow}>
            {['New Campus', 'Old Campus'].map((name) => {
              const selected = campus === name;
              return (
                <Pressable
                  key={name}
                  accessibilityRole="radio"
                  accessibilityLabel={name}
                  aria-checked={selected}
                  onPress={() => setCampus(name)}
                  style={[styles.campusOption, selected && styles.selectedOption]}>
                  <Text style={[styles.campusLabel, selected && styles.selectedLabel]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.titleRow}>
            <Text accessibilityRole="header" style={[styles.title, width < 360 && styles.smallTitle]}>
              CampusStore
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              accessibilityHint="View your profile or open the account form"
              onPress={() => router.navigate('/profile')}
              style={({ pressed }) => [styles.account, pressed && styles.accountPressed]}>
              <View style={styles.head} />
              <View style={styles.shoulders} />
            </Pressable>
          </View>
          <Text style={styles.tagline}>For the hours between lectures.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.inputLabel}>Search campus essentials</Text>
          <TextInput
            accessibilityLabel="Search campus essentials"
            placeholder="Try notebooks, snacks or bottles"
            placeholderTextColor="#5B665C"
            returnKeyType="done"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}>
              <Text style={styles.clearLabel}>Clear search</Text>
            </Pressable>
          )}
          {trimmedQuery.length > 0 && (
            <Text style={styles.intro}>Searching for: {trimmedQuery}</Text>
          )}
        </View>

        <View style={[styles.section, styles.categories]}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.intro}>
            Stock your pencil case, pack a study snack, or find the everyday essentials
            that make your room feel like home.
          </Text>
          {catalogue.message ? (
            <>
              <Text accessibilityLiveRegion="polite" style={styles.intro}>{catalogue.message}</Text>
              {catalogue.retry && <CatalogueRetry onPress={catalogue.retry} />}
            </>
          ) : (
            <View style={styles.grid}>
              {catalogue.categories.map((category) => (
                <CategoryCard key={category.id} category={category} onPress={openCategory} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
    padding: 20,
    paddingBottom: 40,
    gap: 28,
  },
  header: {
    backgroundColor: '#183E32',
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  locationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 24,
  },
  campusOption: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8EA99A',
  },
  selectedOption: {
    backgroundColor: '#E8C773',
    borderColor: '#E8C773',
  },
  campusLabel: {
    color: '#FFFCF2',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedLabel: {
    color: '#183E32',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  account: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: '#FFFCF2',
  },
  accountPressed: { backgroundColor: '#E8C773' },
  head: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#183E32',
  },
  shoulders: {
    width: 21,
    height: 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 2,
    borderColor: '#183E32',
  },
  smallTitle: { fontSize: 28 },
  title: {
    flexShrink: 1,
    color: '#FFFCF2',
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -1,
  },
  tagline: {
    marginTop: 6,
    color: '#E0EAE0',
    fontSize: 17,
  },
  section: {
    gap: 10,
  },
  inputLabel: {
    color: '#233B30',
    fontSize: 16,
    fontWeight: '600',
  },
  searchInput: {
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#849284',
    borderRadius: 12,
    backgroundColor: '#FFFEFA',
    color: '#233B30',
    fontSize: 16,
  },
  categories: {
    borderTopWidth: 1,
    borderColor: '#D6DBCE',
    paddingTop: 24,
  },
  clearButton: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#E5EDDF',
  },
  clearLabel: {
    color: '#183E32',
    fontWeight: '600',
    fontSize: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginTop: 4,
  },
  sectionTitle: {
    color: '#183E32',
    fontSize: 26,
    fontWeight: '700',
  },
  intro: {
    color: '#415247',
    fontSize: 16,
    lineHeight: 25,
  },
});
