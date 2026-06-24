import { StyleSheet, View, Text, Pressable, useWindowDimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface AdminStatCardProps {
    label: string;
    value: string | number;
    icon: MaterialIconName;
    color?: string;
    onPress?: () => void;
}

export function AdminStatCard({
    label,
    value,
    icon,
    color = Colors.primary,
    onPress,
}: AdminStatCardProps) {
    const { width } = useWindowDimensions();
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');
    const lightColor = color + '20';
    
    // Dynamic width for 2-column layout: (total_width - horizontal_paddings - gap) / 2
    const cardWidth = (width - Spacing.base * 3) / 2;

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                { backgroundColor: surfaceColor, borderColor, width: cardWidth },
                Shadows.sm,
                pressed && { transform: [{ scale: 0.97 }] },
            ]}
        >
            <View style={styles.topRow}>
                <View style={[styles.iconBox, { backgroundColor: lightColor }]}>
                    <MaterialIcons name={icon} size={22} color={color} />
                </View>
            </View>

            <Text style={[styles.value, { color: textColor }]}>{value}</Text>
            <Text style={[styles.label, { color: textSecondary }]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.card,
        padding: Spacing.base,
        borderWidth: 1.5,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.md,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    value: {
        fontSize: Typography.xxl,
        fontWeight: Typography.extrabold,
        letterSpacing: -0.5,
        marginBottom: 4,
    },
    label: {
        fontSize: Typography.xs,
        fontWeight: Typography.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
