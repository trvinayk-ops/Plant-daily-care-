import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { C } from '../../ui/theme';

const icon = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: C.green, headerStyle: { backgroundColor: C.bg }, headerTitleStyle: { color: C.text }, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon('☀️') }} />
      <Tabs.Screen name="plants" options={{ title: 'My plants', tabBarIcon: icon('🪴') }} />
      <Tabs.Screen name="add" options={{ title: 'Add', tabBarIcon: icon('➕') }} />
      <Tabs.Screen name="diagnose" options={{ title: 'Diagnose', tabBarIcon: icon('🩺') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('☰') }} />
    </Tabs>
  );
}
