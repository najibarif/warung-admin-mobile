import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { formatPrice, formatDate } from '@/constants/utils';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const token = useStore((state) => state.token);

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      setOrder(res.data?.data || res.data);
    } catch (err: any) {
      if (err.code === 'ECONNABORTED') {
        setError('Koneksi timeout. Periksa jaringan Anda.');
      } else if (!err.response) {
        setError('Tidak dapat terhubung ke server. Pastikan berada di jaringan yang sama.');
      } else {
        setError(err.response?.data?.message || 'Gagal memuat detail transaksi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'completed': return Colors.success;
      case 'pending': return Colors.warning;
      case 'cancelled': return Colors.danger;
      default: return Colors.primary;
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Selesai';
      case 'pending': return 'Menunggu';
      case 'cancelled': return 'Dibatalkan';
      default: return status;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={{ overflow: 'hidden', paddingBottom: 4 }}>
        <View style={[Shadows.md, { backgroundColor: Colors.primary, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingBottom: Spacing.md }]}>
          <SafeAreaView edges={['top']} style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
              <MaterialIcons name="arrow-back" size={24} color="#FFF" />
            </Pressable>
            <Text style={[styles.headerTitle, { color: '#FFF' }]}>
              Detail Transaksi
            </Text>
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
          <Pressable style={styles.retryBtn} onPress={fetchDetail}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </Pressable>
        </View>
      ) : order ? (
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Order Number & Status */}
          <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
            <View style={styles.orderHeader}>
              <View>
                <Text style={[styles.orderLabel, { color: textSecondary }]}>No. Pesanan</Text>
                <Text style={[styles.orderNo, { color: textColor }]}>
                  #{order.order_number || String(order.id).slice(-6).toUpperCase()}
                </Text>
              </View>
              {order.status && (
                <View style={[styles.statusBadge, { backgroundColor: statusColor(order.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: statusColor(order.status) }]}>
                    {statusLabel(order.status)}
                  </Text>
                </View>
              )}
            </View>
            <View style={[styles.divider, { backgroundColor: borderColor }]} />
            <View style={styles.metaRow}>
              <MaterialIcons name="schedule" size={16} color={textSecondary} />
              <Text style={[styles.metaText, { color: textSecondary }]}>{formatDate(order.created_at, 'long')}</Text>
            </View>
            {order.cashier && (
              <View style={styles.metaRow}>
                <MaterialIcons name="person" size={16} color={textSecondary} />
                <Text style={[styles.metaText, { color: textSecondary }]}>{order.cashier?.name || order.cashier}</Text>
              </View>
            )}
          </View>

          {/* Items */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>Daftar Item</Text>
          <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
            {(order.items || order.order_items || []).map((item: any, idx: number) => (
              <View key={item.product?.id || item.id || idx}>
                {idx > 0 && <View style={[styles.divider, { backgroundColor: borderColor }]} />}
                <View style={styles.itemRow}>
                  <View style={styles.itemLeft}>
                    <Text style={[styles.itemName, { color: textColor }]} numberOfLines={2}>
                      {item.product?.name || item.name || 'Produk Dihapus'}
                    </Text>
                    <Text style={[styles.itemUnit, { color: textSecondary }]}>
                      {formatPrice(item.price)} × {item.quantity}
                    </Text>
                  </View>
                  <Text style={[styles.itemTotal, { color: textColor }]}>
                    {formatPrice(item.price * item.quantity)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Payment Summary */}
          <Text style={[styles.sectionTitle, { color: textColor }]}>Ringkasan Pembayaran</Text>
          <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: textSecondary }]}>Subtotal</Text>
              <Text style={[styles.summaryValue, { color: textColor }]}>{formatPrice(order.total_amount)}</Text>
            </View>
            {order.amount_paid != null && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: textSecondary }]}>Dibayar</Text>
                <Text style={[styles.summaryValue, { color: textColor }]}>{formatPrice(order.amount_paid)}</Text>
              </View>
            )}
            {order.change_amount != null && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: textSecondary }]}>Kembalian</Text>
                <Text style={[styles.summaryValue, { color: Colors.success }]}>{formatPrice(order.change_amount)}</Text>
              </View>
            )}
            <View style={[styles.divider, { backgroundColor: borderColor }]} />
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { color: textColor }]}>Total</Text>
              <Text style={[styles.totalValue, { color: Colors.primary }]}>{formatPrice(order.total_amount)}</Text>
            </View>
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    paddingTop: Spacing.md + 8,
  },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  loader: { flex: 1 },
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
  scroll: { padding: Spacing.base, paddingBottom: 60 },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.base,
    marginBottom: Spacing.sm,
    marginLeft: 2,
  },
  card: {
    borderRadius: Radius.md,
    padding: Spacing.base,
    borderWidth: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  orderLabel: { fontSize: Typography.xs, marginBottom: 2 },
  orderNo: { fontSize: Typography.xl, fontWeight: Typography.bold },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusText: { fontSize: Typography.xs, fontWeight: Typography.bold },
  divider: { height: 1, marginVertical: Spacing.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metaText: { fontSize: Typography.sm },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  itemLeft: { flex: 1, marginRight: Spacing.sm },
  itemName: { fontSize: Typography.sm, fontWeight: Typography.medium },
  itemUnit: { fontSize: Typography.xs, marginTop: 2 },
  itemTotal: { fontSize: Typography.sm, fontWeight: Typography.bold },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  summaryLabel: { fontSize: Typography.sm },
  summaryValue: { fontSize: Typography.sm },
  totalLabel: { fontSize: Typography.base, fontWeight: Typography.bold },
  totalValue: { fontSize: Typography.xl, fontWeight: Typography.bold },
});
