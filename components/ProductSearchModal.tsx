import { useState, useEffect } from 'react';
import { Modal, StyleSheet, View, Text, Pressable, FlatList, Image, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { SearchBar } from '@/components/SearchBar';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { formatPrice, getProductImageUrl } from '@/constants/utils';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ProductSearchModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (product: any) => void;
}

export function ProductSearchModal({ visible, onClose, onSelect }: ProductSearchModalProps) {
    const token = useStore((state) => state.token);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');

    useEffect(() => {
        if (visible) {
            fetchProducts();
        }
    }, [visible, searchQuery]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/products`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { search: searchQuery }
            });
            setProducts(response.data.data || response.data);
        } catch {
            console.warn('Product search failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.container}>
                <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}>
                    <View style={[styles.header, { borderBottomColor: borderColor }]}>
                        <Text style={[styles.title, { color: textColor }]}>Cari Produk</Text>
                        <Pressable onPress={onClose} style={styles.closeBtn}>
                            <MaterialIcons name="close" size={24} color={textColor} />
                        </Pressable>
                    </View>

                    <View style={styles.searchBox}>
                        <SearchBar 
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Ketik nama produk..."
                        />
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
                    ) : (
                        <FlatList
                            data={products}
                            keyExtractor={item => item.id.toString()}
                            contentContainerStyle={styles.list}
                            renderItem={({ item }) => {
                                const price = item.is_promo ? item.promo_price : item.price;
                                const isOutOfStock = item.stock < 1;
                                return (
                                    <Pressable 
                                        style={[styles.item, { borderBottomColor: borderColor, opacity: isOutOfStock ? 0.5 : 1 }]}
                                        onPress={() => {
                                            if (!isOutOfStock) {
                                                onSelect(item);
                                            }
                                        }}
                                    >
                                        <Image 
                                            source={{ uri: getProductImageUrl(item) }} 
                                            style={styles.itemImg} 
                                            resizeMode="cover"
                                        />
                                        <View style={styles.itemInfo}>
                                            <Text style={[styles.itemName, { color: textColor }]} numberOfLines={1}>{item.name}</Text>
                                            <Text style={[styles.itemPrice, { color: Colors.primaryLight }]}>{formatPrice(price)}</Text>
                                        </View>
                                        <View style={styles.stockBox}>
                                            <Text style={[styles.stockText, { color: textSecondary }]}>Stok: {item.stock}</Text>
                                        </View>
                                    </Pressable>
                                );
                            }}
                            ListEmptyComponent={
                                <Text style={[styles.emptyText, { color: textSecondary }]}>Tidak ada produk ditemukan</Text>
                            }
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    card: {
        height: '80%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.lg,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: Typography.lg,
        fontWeight: 'bold',
    },
    closeBtn: {
        padding: 4,
    },
    searchBox: {
        padding: Spacing.base,
    },
    loader: {
        marginTop: Spacing.xl,
    },
    list: {
        paddingHorizontal: Spacing.base,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        borderBottomWidth: 1,
    },
    itemImg: {
        width: 50,
        height: 50,
        borderRadius: Radius.sm,
        backgroundColor: '#e2e8f0',
        marginRight: Spacing.md,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    stockBox: {
        paddingLeft: Spacing.sm,
    },
    stockText: {
        fontSize: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: Spacing.xl,
    }
});
