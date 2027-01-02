import { NativeTabs } from 'expo-router/native-tabs';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { ActivityIndicator, Platform, StyleSheet, useColorScheme, View } from 'react-native';

import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const tabs = (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );

  return Platform.OS === 'web' ? <WebTabs>{tabs}</WebTabs> : tabs;
}

function WebTabs({ children }: PropsWithChildren) {
  // Mount the web navigator after hydration so its generated tab IDs and theme agree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <View style={styles.webTabs}>
      {mounted ? children : <ActivityIndicator accessibilityLabel="Loading tabs" color="#183E32" />}
    </View>
  );
}

const styles = StyleSheet.create({
  webTabs: {
    flex: 1,
    backgroundColor: '#FAF7EF',
    // The web tab bar sits 24px from the top and is 40px tall.
    paddingTop: 64,
  },
});
