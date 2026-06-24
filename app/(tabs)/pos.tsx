import { memo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, Image, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import axios from 'axios';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_URL } from '@/constants/api';
import { formatPrice, getProductImageUrl } from '@/constants/utils';
import { Header } from '@/components/Header';
import { ScannerModal } from '@/components/ScannerModal';
import { ProductSearchModal } from '@/components/ProductSearchModal';
import { CheckoutModal } from '@/components/CheckoutModal';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';

interface CartItem {
  product: any;
  quantity: number;
}

const CartItemRow = memo(function CartItemRow({ item, surfaceColor, borderColor, textColor, backgroundColor, onUpdateQty }: {
  item: CartItem;
  surfaceColor: string;
  borderColor: string;
  textColor: string;
  backgroundColor: string;
  onUpdateQty: (productId: number, delta: number) => void;
}) {
  const price = item.product.is_promo ? item.product.promo_price : item.product.price;
  return (
    <View style={[styles.cartItem, Shadows.sm, { backgroundColor: surfaceColor, borderColor }]}>
      <Image 
        source={{ uri: getProductImageUrl(item.product) }} 
        style={[styles.itemImg, { backgroundColor: borderColor }]} 
      />
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: textColor }]} numberOfLines={1}>{item.product.name}</Text>
        <Text style={styles.itemPrice}>{formatPrice(price)}</Text>
      </View>
      <View style={[styles.qtyBox, { backgroundColor: backgroundColor }]}>
        <Pressable style={styles.qtyBtn} onPress={() => onUpdateQty(item.product.id, -1)}>
          <MaterialIcons name="remove" size={20} color={Colors.primaryLight} />
        </Pressable>
        <Text style={[styles.qtyText, { color: textColor }]}>{item.quantity}</Text>
        <Pressable style={styles.qtyBtn} onPress={() => onUpdateQty(item.product.id, 1)}>
          <MaterialIcons name="add" size={20} color={Colors.primaryLight} />
        </Pressable>
      </View>
    </View>
  );
});

export default function POSScreen() {
  const token = useStore((state) => state.token);
  const insets = useSafeAreaInsets();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isScannerVisible, setScannerVisible] = useState(false);
  const [isSearchVisible, setSearchVisible] = useState(false);
  const [isCheckoutVisible, setCheckoutVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');
  
  const primaryTextColor = Colors.primaryLight;

  const handleScan = async (barcode: string) => {
    setScannerVisible(false);
    
    try {
      const response = await axios.get(`${API_URL}/products/barcode/${barcode}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const product = response.data.data || response.data;
      if (!product || !product.id) {
        Alert.alert('Gagal', 'Produk tidak ditemukan!');
        return;
      }

      setCart(prev => {
        const exists = prev.find(item => item.product.id === product.id);
        if (exists) {
          if (exists.quantity >= product.stock) {
            Alert.alert('Peringatan', 'Stok tidak mencukupi!');
            return prev;
          }
          return prev.map(item => 
            item.product.id === product.id 
              ? { ...item, quantity: item.quantity + 1 } 
              : item
          );
        }
        if (product.stock < 1) {
          Alert.alert('Peringatan', 'Stok produk habis!');
          return prev;
        }
        return [...prev, { product, quantity: 1 }];
      });

    } catch (err: any) {
      if (err.response?.status === 404) {
        Alert.alert('Tidak Ditemukan', `Barcode ${barcode} belum terdaftar.`);
      } else {
        Alert.alert('Error', 'Gagal memuat data produk.');
      }
    }
  };

  const handleManualSelect = (product: any) => {
    setSearchVisible(false);
    
    setCart(prev => {
      const exists = prev.find(item => item.product.id === product.id);
      if (exists) {
        if (exists.quantity >= product.stock) {
          Alert.alert('Peringatan', 'Stok tidak mencukupi!');
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      if (product.stock < 1) {
        Alert.alert('Peringatan', 'Stok produk habis!');
        return prev;
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        if (newQty > item.product.stock) {
            Alert.alert('Peringatan', 'Melebihi stok yang ada!');
            return item;
        }
        return { ...item, quantity: Math.max(0, newQty) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutVisible(true);
  };
    
  const submitCheckout = async (amountPaid: number) => {
    setIsProcessing(true);
    try {
      const payload = {
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity
        })),
        amount_paid: amountPaid,
      };

      await axios.post(`${API_URL}/orders`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      Alert.alert('Sukses', 'Transaksi berhasil!');
      setCart([]);
      setCheckoutVisible(false);
    } catch (err: any) {
      Alert.alert('Gagal', err.response?.data?.message || 'Gagal memproses transaksi');
    } finally {
      setIsProcessing(false);
    }
  };

  const total = cart.reduce((sum, item) => {
    const price = item.product.is_promo ? item.product.promo_price : item.product.price;
    return sum + (price * item.quantity);
  }, 0);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Header />
      
      <View style={styles.content}>
        <FlatList
          data={cart}
          keyExtractor={(item) => item.product.id.toString()}
          contentContainerStyle={[styles.list, { paddingBottom: cart.length > 0 ? (insets.bottom + 250) : (insets.bottom + 150) }]}
          removeClippedSubviews
          windowSize={5}
          maxToRenderPerBatch={10}
          initialNumToRender={8}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialIcons name="shopping-cart" size={60} color={textSecondary} />
              <Text style={[styles.emptyText, { color: textSecondary }]}>Keranjang masih kosong</Text>
              <Text style={[styles.emptySub, { color: textSecondary }]}>Scan barcode produk untuk menambah ke keranjang</Text>
            </View>
          }
          renderItem={({ item }) => (
            <CartItemRow
              item={item}
              surfaceColor={surfaceColor}
              borderColor={borderColor}
              textColor={textColor}
              backgroundColor={backgroundColor}
              onUpdateQty={updateQty}
            />
          )}
        />
      </View>

      <View style={[styles.footer, Shadows.lg, { backgroundColor: surfaceColor, borderColor, bottom: (insets.bottom + 16) + 64 + 12 }]}>
        {cart.length > 0 && (
          <>
            <Pressable
              style={[styles.checkoutBtn, isProcessing && { opacity: 0.7 }]}
              onPress={handleCheckout}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <MaterialIcons name="payments" size={22} color="#FFF" />
                  <Text style={styles.checkoutBtnText}>Proses Transaksi</Text>
                </>
              )}
            </Pressable>

            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total Tagihan:</Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          </>
        )}

        <View style={styles.actionRow}>
          <Pressable 
            style={[styles.manualBtn, { borderColor: primaryTextColor, backgroundColor: primaryTextColor + '15' }]} 
            onPress={() => setSearchVisible(true)}
          >
            <MaterialIcons name="search" size={24} color={primaryTextColor} />
            <Text style={[styles.manualBtnText, { color: primaryTextColor }]}>Cari Manual</Text>
          </Pressable>
          <Pressable style={styles.scanBtn} onPress={() => setScannerVisible(true)}>
            <MaterialIcons name="qr-code-scanner" size={24} color="#FFF" />
            <Text style={styles.scanBtnText}>Scan</Text>
          </Pressable>
        </View>
      </View>

      <ScannerModal
        visible={isScannerVisible}
        onClose={() => setScannerVisible(false)}
        onScan={handleScan}
      />
      
      <ProductSearchModal
        visible={isSearchVisible}
        onClose={() => setSearchVisible(false)}
        onSelect={handleManualSelect}
      />

      <CheckoutModal
        visible={isCheckoutVisible}
        onClose={() => setCheckoutVisible(false)}
        total={total}
        onConfirm={submitCheckout}
        isProcessing={isProcessing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  scanBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: Radius.md,
    gap: 8,
  },
  manualBtn: {
    flex: 1,
    backgroundColor: Colors.primaryLight + '20',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: Radius.md,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  scanBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  manualBtnText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  list: {
    padding: Spacing.base,
    paddingBottom: 100, // Make room for floating nav
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#64748b',
    marginTop: 16,
  },
  emptySub: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8,
    textAlign: 'center',
  },
  cartItem: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
  },
  itemImg: {
    width: 50,
    height: 50,
    borderRadius: Radius.sm,
    backgroundColor: '#f1f5f9',
  },
  itemInfo: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: Colors.primaryLight,
    fontWeight: 'bold',
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.pill,
    paddingHorizontal: 4,
  },
  qtyBtn: {
    padding: 6,
  },
  qtyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 8,
    color: '#0f172a',
  },
  footer: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  totalBox: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.primaryLight,
  },
  totalValue: {
    fontSize: Typography.xl,
    fontWeight: '800',
    color: Colors.primaryLight,
    flexShrink: 1,
    textAlign: 'right',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    gap: 8,
  },
  checkoutBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
