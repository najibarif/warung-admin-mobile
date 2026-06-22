import { Tabs } from 'expo-router';
import { BottomNavigation } from '@/components/BottomNavigation';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
        }}
      />
      <Tabs.Screen
        name="pos"
        options={{
          title: 'Kasir',
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Produk',
        }}
      />
    </Tabs>
  );
}
