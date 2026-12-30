import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { CustomTabBar } from '@/components/navigation/BottomNavigation';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

export default function TabLayout() {
  const { colors } = useTheme();
  const onboarded = useAppSelector((s) => s.settings.onboarded);
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="quran" />
      <Tabs.Screen name="prayer" />
      <Tabs.Screen name="discover" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
