import { StyleSheet, View, Text } from 'react-native';
import { Colors, Typography } from '@/constants/theme';
import { formatPrice } from '@/constants/utils';

interface PriceBadgeProps {
    price: number;
    promoPrice?: number | null;
    size?: 'sm' | 'md' | 'lg';
}

export function PriceBadge({ price, promoPrice, size = 'md' }: PriceBadgeProps) {
    const isPromo = promoPrice != null && promoPrice < price;

    const fontSize = size === 'sm' ? Typography.base : size === 'lg' ? Typography.xxl : Typography.xl;
    const strikeFontSize = size === 'sm' ? Typography.xs : Typography.sm;

    return (
        <View style={styles.wrapper}>
            {isPromo && (
                <Text style={[styles.strike, { fontSize: strikeFontSize }]}>
                    {formatPrice(price)}
                </Text>
            )}
            <Text style={[styles.price, { fontSize, color: Colors.secondary }]}>
                {formatPrice(isPromo ? promoPrice! : price)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flexDirection: 'column',
    },
    price: {
        fontWeight: Typography.bold,
        letterSpacing: -0.3,
    },
    strike: {
        color: Colors.light.textTertiary,
        textDecorationLine: 'line-through',
        marginBottom: 2,
    },
});
