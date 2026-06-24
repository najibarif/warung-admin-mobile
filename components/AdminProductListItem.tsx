import { memo } from 'react';
import { StyleSheet, View, Text, Image, Pressable, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { getProductImageUrl } from '@/constants/utils';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PriceBadge } from './PriceBadge';

interface AdminProductListItemProps {
    product: any;
    onPress: () => void;  // klik area utama → detail
    onEdit: () => void;
    onDelete: () => void;
}

export const AdminProductListItem = memo(function AdminProductListItem({ product, onPress, onEdit, onDelete }: AdminProductListItemProps) {
    const backgroundColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const isOutOfStock = product.stock === 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;

    const stockColor = isOutOfStock ? Colors.danger : isLowStock ? Colors.warning : Colors.success;
    const stockBg = isOutOfStock ? Colors.dangerLight : isLowStock ? Colors.warningLight : Colors.successLight;

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                { backgroundColor, borderColor },
                Shadows.sm,
                pressed && styles.pressed,
            ]}
        >
            <Image
                source={{ uri: getProductImageUrl(product) }}
                style={styles.image}
                resizeMode="cover"
            />

            {/* Info produk */}
            <View style={styles.info}>
                <Text style={[styles.name, { color: textColor }]} numberOfLines={2}>
                    {product.name}
                </Text>

                <Text style={[styles.category, { color: Colors.primaryLight }]}>
                    {product.category?.name || 'Tanpa Kategori'}
                </Text>

                <PriceBadge price={product.price} promoPrice={product.is_promo ? product.promo_price : null} size="sm" />

                <View style={styles.badgeRow}>
                    {product.is_best_seller && (
                        <View style={[styles.stockBadge, { backgroundColor: '#fef3c7', marginTop: 0 }]}>
                            <Text style={[styles.stockText, { color: '#d97706' }]}>★ Best</Text>
                        </View>
                    )}
                    <View style={[styles.stockBadge, { backgroundColor: stockBg, marginTop: 0 }]}>
                        <Text style={[styles.stockText, { color: stockColor }]}>
                            Stok: {product.stock}
                        </Text>
                    </View>
                    {(() => {
                        if (!product.expired_at) return null;
                        const expDate = new Date(product.expired_at);
                        expDate.setHours(0, 0, 0, 0);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        
                        const diffTime = expDate.getTime() - today.getTime();
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        
                        if (diffDays < 0) {
                            return (
                                <View style={[styles.stockBadge, { backgroundColor: Colors.dangerLight, marginTop: 0 }]}>
                                    <Text style={[styles.stockText, { color: Colors.danger }]}>Expired</Text>
                                </View>
                            );
                        } else if (diffDays <= 30) {
                            return (
                                <View style={[styles.stockBadge, { backgroundColor: Colors.warningLight, marginTop: 0 }]}>
                                    <Text style={[styles.stockText, { color: Colors.warning }]}>Hampir Exp</Text>
                                </View>
                            );
                        }
                        return null;
                    })()}
                </View>
            </View>

            {/* Tombol aksi */}
            <View style={[styles.actions, { borderLeftColor: borderColor }]}>
                {/* Tombol Edit */}
                <Pressable
                    onPress={(e) => {
                        e.stopPropagation?.();
                        onEdit();
                    }}
                    style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.6 }]}
                    hitSlop={12}
                >
                    <MaterialIcons name="edit" size={22} color={Colors.warning} />
                </Pressable>

                {/* Tombol Hapus */}
                <Pressable
                    onPress={(e) => {
                        e.stopPropagation?.();
                        Alert.alert(
                            'Hapus Produk',
                            `Yakin ingin menghapus "${product.name}"?\n\nTindakan ini tidak bisa dibatalkan.`,
                            [
                                { text: 'Batal', style: 'cancel' },
                                { text: 'Hapus', style: 'destructive', onPress: onDelete },
                            ]
                        );
                    }}
                    style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && { opacity: 0.6 }]}
                    hitSlop={12}
                >
                    <MaterialIcons name="delete" size={22} color={Colors.danger} />
                </Pressable>
            </View>
        </Pressable>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: Spacing.sm,
        borderRadius: Radius.card,
        borderWidth: 1,
        marginBottom: Spacing.sm,
        alignItems: 'center',
    },
    pressed: {
        opacity: 0.75,
        transform: [{ scale: 0.99 }],
    },
    image: {
        width: 76,
        height: 76,
        borderRadius: Radius.sm,
        backgroundColor: '#F3F4F6',
        alignSelf: 'center',
    },
    info: {
        flex: 1,
        marginLeft: Spacing.md,
        justifyContent: 'center',
    },
    name: {
        fontSize: Typography.sm,
        fontWeight: Typography.bold,
        marginBottom: 2,
    },
    category: {
        fontSize: 10,
        fontWeight: Typography.medium,
        marginBottom: 4,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginTop: 4,
    },
    stockBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: Radius.xs,
        marginTop: 4,
    },
    stockText: {
        fontSize: 10,
        fontWeight: Typography.bold,
    },
    actions: {
        flexDirection: 'column',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingLeft: Spacing.sm,
        borderLeftWidth: 1,
        alignSelf: 'stretch',
        paddingVertical: Spacing.xs,
    },
    actionBtn: {
        padding: Spacing.xs,
        borderRadius: Radius.sm,
    },
    deleteBtn: {
        marginTop: Spacing.xs,
    },
});
