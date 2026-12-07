import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [campus, setCampus] = useState('New Campus');

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Campus" style={styles.locationRow}>
            {['New Campus', 'Old Campus'].map((name) => {
              const selected = campus === name;
              return (
                <Pressable
                  key={name}
                  accessibilityRole="radio"
                  accessibilityLabel={name}
                  accessibilityState={{ checked: selected }}
                  onPress={() => setCampus(name)}
                  style={[styles.campusOption, selected && styles.selectedOption]}>
                  <Text style={[styles.campusLabel, selected && styles.selectedLabel]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text accessibilityRole="header" style={styles.title}>CampusStore</Text>
          <Text style={styles.tagline}>For the hours between lectures.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.inputLabel}>Search campus essentials</Text>
          <TextInput
            accessibilityLabel="Search campus essentials"
            placeholder="Try notebooks, snacks or bottles"
            placeholderTextColor="#5B665C"
            returnKeyType="done"
            style={styles.searchInput}
          />
        </View>

        <View style={[styles.section, styles.categories]}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.intro}>
            Stock your pencil case, pack a study snack, or find the everyday essentials
            that make your room feel like home.
          </Text>
        </View>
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
  title: {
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
