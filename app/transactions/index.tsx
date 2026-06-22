import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable, RefreshControl } from 'react-native';
import { useState, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { formatPrice, formatDate } from '@/constants/utils';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useFocusEffect, useRouter, Stack } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TransactionsScreen() {
  const router = useRouter();
  const token = useStore((state) => state.token);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  const fetchOrders = async () => {
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      const data = res.data.data || res.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      if (err.code === 'ECONNABORTED') {
        setError('Koneksi timeout. Periksa jaringan Anda.');
      } else if (!err.response) {
        setError('Tidak dapat terhubung ke server. Pastikan berada di jaringan yang sama.');
      } else {
        setError(err.response?.data?.message || 'Gagal memuat data transaksi.');
      }
      console.error('[Transactions] Error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ overflow: 'hidden', paddingBottom: 4 }}>
        <View style={[Shadows.md, { backgroundColor: Colors.primary, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingBottom: Spacing.md }]}>
          <SafeAreaView edges={['top']} style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
              <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
            </Pressable>
            <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Riwayat Transaksi</Text>
            <View style={{ width: 40 }} />
          </SafeAreaView>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : error ? (
        <View style={styles.errorBox}>
          <MaterialIcons name="wifi-off" size={60} color={textSecondary} />
          <Text style={[styles.errorTitle, { color: textColor }]}>Gagal Memuat</Text>
          <Text style={[styles.errorMsg, { color: textSecondary }]}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={() => { setLoading(true); fetchOrders(); }}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          removeClippedSubviews
          windowSize={5}
          maxToRenderPerBatch={10}
          initialNumToRender={8}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialIcons name="receipt-long" size={60} color={textSecondary} />
              <Text style={[styles.emptyText, { color: textSecondary }]}>Belum ada transaksi</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/transactions/${item.id}` as any)}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: surfaceColor, borderColor },
                Shadows.sm,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.orderNo, { color: textColor }]} numberOfLines={1}>
                  Pesanan #{item.order_number || item.id.toString().slice(-6).toUpperCase()}
                </Text>
                <Text style={[styles.orderDate, { color: textSecondary }]}>{formatDate(item.created_at)}</Text>
              </View>

              <View style={[styles.divider, { backgroundColor: borderColor }]} />

              {(item.items || item.order_items || []).slice(0, 3).map((orderItem: any) => (
                <View key={orderItem.product?.id || orderItem.id} style={styles.itemRow}>
                  <Text style={[styles.itemName, { color: textColor }]} numberOfLines={1}>
                    {orderItem.quantity}x {orderItem.product?.name || orderItem.name || 'Produk Dihapus'}
                  </Text>
                  <Text style={[styles.itemPrice, { color: textSecondary }]}>
                    {formatPrice(orderItem.price * orderItem.quantity)}
                  </Text>
                </View>
              ))}

              {/* Show "+N more" if more than 3 items */}
              {(item.items || item.order_items || []).length > 3 && (
                <Text style={[styles.moreItems, { color: textSecondary }]}>
                  +{(item.items || item.order_items).length - 3} item lainnya
                </Text>
              )}

              <View style={[styles.divider, { backgroundColor: borderColor }]} />

              <View style={styles.cardFooter}>
                <Text style={[styles.totalLabel, { color: textSecondary }]}>Total Pembayaran</Text>
                <View style={styles.footerRight}>
                  <Text style={[styles.totalValue, { color: Colors.primary }]}>{formatPrice(item.total_amount)}</Text>
                  <MaterialIcons name="chevron-right" size={18} color={textSecondary} style={{ marginLeft: 4 }} />
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    paddingTop: Spacing.md + 8,
  },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  loader: {
    flex: 1,
  },
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  errorMsg: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  retryBtn: {
    marginTop: 24,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  retryText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  list: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: Typography.base,
    marginTop: Spacing.base,
  },
  card: {
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  orderNo: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    flex: 1,
    marginRight: Spacing.sm,
  },
  orderDate: {
    fontSize: Typography.xs,
    flexShrink: 0,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  itemName: {
    fontSize: Typography.sm,
    flex: 1,
    marginRight: Spacing.sm,
  },
  itemPrice: {
    fontSize: Typography.sm,
  },
  moreItems: {
    fontSize: Typography.xs,
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
  },
  totalValue: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
  },
});
