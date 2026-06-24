import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable, Alert, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { getProductImageUrl } from '@/constants/utils';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PriceBadge } from '@/components/PriceBadge';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const token = useStore((state) => state.token);

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      setProduct(res.data?.data || res.data);
    } catch (err: any) {
      if (!err.response) {
        setError('Tidak dapat terhubung ke server.');
      } else {
        setError(err.response?.data?.message || 'Gagal memuat produk.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus Produk',
      `Yakin ingin menghapus "${product?.name}"?\n\nTindakan ini tidak bisa dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await axios.delete(`${API_URL}/products/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              Alert.alert('Berhasil', 'Produk berhasil dihapus.', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch {
              Alert.alert('Gagal', 'Gagal menghapus produk.');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const isOutOfStock = product?.stock === 0;
  const isLowStock = product?.stock > 0 && product?.stock <= 5;
  const stockColor = isOutOfStock ? Colors.danger : isLowStock ? Colors.warning : Colors.success;
  const stockBg = isOutOfStock ? Colors.dangerLight : isLowStock ? Colors.warningLight : Colors.successLight;

  const imageUri = getProductImageUrl(product);

  const getExpirationStatus = () => {
    if (!product?.expired_at) return null;
    const expDate = new Date(product.expired_at);
    expDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { status: 'expired', label: `Kedaluwarsa (${Math.abs(diffDays)} hari lalu)`, color: Colors.danger, bg: Colors.dangerLight };
    } else if (diffDays === 0) {
      return { status: 'expiring_today', label: 'Kedaluwarsa Hari Ini', color: Colors.danger, bg: Colors.dangerLight };
    } else if (diffDays <= 30) {
      return { status: 'expiring_soon', label: `Hampir Kedaluwarsa (${diffDays} hari lagi)`, color: Colors.warning, bg: Colors.warningLight };
    } else {
      return { status: 'safe', label: product.expired_at, color: textSecondary, bg: borderColor };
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
              Detail Produk
            </Text>
            <View style={{ width: 40 }} />
          </SafeAreaView>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : error ? (
        <View style={styles.errorBox}>
          <MaterialIcons name="error-outline" size={60} color={textSecondary} />
          <Text style={[styles.errorTitle, { color: textColor }]}>Gagal Memuat</Text>
          <Text style={[styles.errorMsg, { color: textSecondary }]}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={fetchProduct}>
            <Text style={styles.retryText}>Coba Lagi</Text>
          </Pressable>
        </View>
      ) : product ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Foto Produk */}
          <Image
            source={{ uri: imageUri }}
            style={styles.productImage}
            resizeMode="cover"
          />

          {/* Info Utama */}
          <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
            <Text style={[styles.productName, { color: textColor }]}>{product.name}</Text>

            <Text style={[styles.categoryText, { color: Colors.primary }]}>
              {product.category?.name || 'Tanpa Kategori'}
            </Text>

            <View style={styles.priceRow}>
              <PriceBadge price={product.price} promoPrice={product.is_promo ? product.promo_price : null} size="lg" />
            </View>

            <View style={[styles.divider, { backgroundColor: borderColor }]} />

            {/* Best Seller */}
            {product.is_best_seller && (
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <MaterialIcons name="star" size={18} color="#f59e0b" />
                  <Text style={[styles.infoLabel, { color: textSecondary }]}>Rekomendasi</Text>
                </View>
                <View style={[styles.stockBadge, { backgroundColor: '#fef3c7' }]}>
                  <Text style={[styles.stockText, { color: '#d97706' }]}>Best Seller</Text>
                </View>
              </View>
            )}

            {/* Stok */}
            <View style={styles.infoRow}>
              <View style={styles.infoLeft}>
                <MaterialIcons name="inventory" size={18} color={textSecondary} />
                <Text style={[styles.infoLabel, { color: textSecondary }]}>Stok</Text>
              </View>
              <View style={[styles.stockBadge, { backgroundColor: stockBg }]}>
                <Text style={[styles.stockText, { color: stockColor }]}>
                  {isOutOfStock ? 'Habis' : isLowStock ? `Menipis (${product.stock})` : product.stock + ' unit'}
                </Text>
              </View>
            </View>

            {/* Barcode */}
            {product.barcode && (
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <MaterialIcons name="qr-code" size={18} color={textSecondary} />
                  <Text style={[styles.infoLabel, { color: textSecondary }]}>Barcode</Text>
                </View>
                <Text style={[styles.infoValue, { color: textColor }]}>{product.barcode}</Text>
              </View>
            )}

            {/* Expiration Date */}
            {product.expired_at && (() => {
              const expStatus = getExpirationStatus();
              if (!expStatus) return null;
              const isWarning = expStatus.status === 'expired' || expStatus.status === 'expiring_today' || expStatus.status === 'expiring_soon';
              return (
                <View style={styles.infoRow}>
                  <View style={styles.infoLeft}>
                    <MaterialIcons name="event-busy" size={18} color={isWarning ? expStatus.color : textSecondary} />
                    <Text style={[styles.infoLabel, { color: isWarning ? expStatus.color : textSecondary, fontWeight: isWarning ? 'bold' : 'normal' }]}>Expired</Text>
                  </View>
                  <View style={[styles.stockBadge, { backgroundColor: expStatus.bg }]}>
                    <Text style={[styles.stockText, { color: expStatus.color }]}>
                      {expStatus.label}
                    </Text>
                  </View>
                </View>
              );
            })()}
          </View>

          {/* Deskripsi */}
          {product.description && (
            <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>Deskripsi</Text>
              <Text style={[styles.description, { color: textSecondary }]}>{product.description}</Text>
            </View>
          )}

          {/* Tombol Aksi */}
          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.8 }, deleting && { opacity: 0.5 }]}
              onPress={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <MaterialIcons name="delete" size={20} color="#FFF" />
                  <Text style={styles.deleteBtnText}>Hapus</Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.8 }]}
              onPress={() => router.push(`/products/form?id=${id}` as any)}
            >
              <MaterialIcons name="edit" size={20} color="#FFF" />
              <Text style={styles.editBtnText}>Edit Produk</Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : null}

      {deleting && (
        <View style={styles.deleteOverlay}>
          <View style={[styles.deleteBox, { backgroundColor: surfaceColor }]}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={[styles.deleteText, { color: textColor }]}>Menghapus produk...</Text>
          </View>
        </View>
      )}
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
  scroll: { paddingBottom: 40 },
  productImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#f1f5f9',
  },
  card: {
    borderRadius: Radius.md,
    padding: Spacing.base,
    borderWidth: 1,
    margin: Spacing.base,
    marginBottom: 0,
  },
  productName: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    marginBottom: Spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  bestSellerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    gap: 3,
  },
  bestSellerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#d97706',
  },
  divider: { height: 1, marginVertical: Spacing.sm },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoLabel: { fontSize: Typography.sm },
  infoValue: { fontSize: Typography.sm, fontWeight: Typography.medium },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  stockText: { fontSize: Typography.sm, fontWeight: Typography.bold },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: Typography.sm,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.base,
    marginTop: Spacing.sm,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.warning,
    paddingVertical: 14,
    borderRadius: Radius.md,
    gap: 6,
  },
  editBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.danger,
    paddingVertical: 14,
    borderRadius: Radius.md,
    gap: 6,
  },
  deleteBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  deleteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  deleteBox: {
    padding: Spacing.xl,
    borderRadius: Radius.card,
    alignItems: 'center',
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  deleteText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    marginTop: 8,
  },
});
