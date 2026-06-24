import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useState, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { useStore } from '@/store/useStore';
import { Header } from '@/components/Header';
import { AdminStatCard } from '@/components/AdminStatCard';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors, Spacing, Typography, BOTTOM_NAV_HEIGHT } from '@/constants/theme';
import { useFocusEffect, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  const router = useRouter();
  const user = useStore((state) => state.user);
  const token = useStore((state) => state.token);
  const insets = useSafeAreaInsets();
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const surfaceColor = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  const [stats, setStats] = useState({
    sales_today: 0,
    transactions_today: 0,
    total_products: 0,
    low_stock_products: 0,
    out_of_stock_products: 0,
    almost_expired_products: 0,
    expired_products: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data?.data || res.data);
    } catch (e) {
      console.error("Gagal load stats dashboard", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (token) fetchStats();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Header />
      <ScrollView 
        contentContainerStyle={[styles.scroll, { paddingBottom: BOTTOM_NAV_HEIGHT + 24 + insets.bottom }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
      >
        <View style={styles.headerArea}>
          <Text style={[styles.greeting, { color: textColor }]}>Halo, {user?.name || 'Admin'}</Text>
          <Text style={styles.subtitle}>Selamat datang di Dashboard Admin</Text>
        </View>

        {loading ? (
            <ActivityIndicator size="large" color={Colors.primary} style={{ margin: Spacing.xl }} />
        ) : (
            <View style={styles.grid}>
              <AdminStatCard
                label="Total Produk"
                value={stats.total_products.toString()}
                icon="inventory"
                color={Colors.primaryLight}
                onPress={() => router.push('/products')}
              />
              <AdminStatCard
                label="Trx Hari Ini"
                value={stats.transactions_today.toString()}
                icon="receipt-long"
                color={Colors.secondary}
                onPress={() => router.push('/transactions')}
              />
              <AdminStatCard
                label="Stok Menipis"
                value={stats.low_stock_products.toString()}
                icon="warning"
                color={Colors.warning}
                onPress={() => router.push({ pathname: '/products', params: { filter: 'low_stock' } })}
              />
              <AdminStatCard
                label="Stok Habis"
                value={stats.out_of_stock_products.toString()}
                icon="error"
                color={Colors.danger}
                onPress={() => router.push({ pathname: '/products', params: { filter: 'out_of_stock' } })}
              />
              <AdminStatCard
                label="Hampir Expired"
                value={stats.almost_expired_products.toString()}
                icon="hourglass-empty"
                color={Colors.warning}
                onPress={() => router.push({ pathname: '/products', params: { filter: 'almost_expired' } })}
              />
              <AdminStatCard
                label="Sudah Expired"
                value={stats.expired_products.toString()}
                icon="event-busy"
                color={Colors.danger}
                onPress={() => router.push({ pathname: '/products', params: { filter: 'expired' } })}
              />
            </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Panduan Cepat</Text>
          <View style={[styles.guideCard, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={styles.guideRow}>
                <MaterialIcons name="check-circle" size={18} color={Colors.primaryLight} style={styles.guideIcon} />
                <Text style={[styles.guideText, { color: textSecondary }]}>Gunakan tab Kasir POS untuk melayani pembeli.</Text>
            </View>
            <View style={styles.guideRow}>
                <MaterialIcons name="check-circle" size={18} color={Colors.primaryLight} style={styles.guideIcon} />
                <Text style={[styles.guideText, { color: textSecondary }]}>Gunakan tab Produk untuk menambah atau mengedit stok.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {},
  headerArea: {
    padding: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: '#64748b',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.base,
  },
  section: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    marginBottom: Spacing.md,
  },
  guideCard: {
    padding: Spacing.base,
    borderRadius: 12,
    borderWidth: 1,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  guideIcon: {
    marginRight: 8,
    marginTop: 1,
  },
  guideText: {
    flex: 1,
    fontSize: Typography.sm,
    lineHeight: 20,
  }
});
