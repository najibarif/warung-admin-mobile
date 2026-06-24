/**
 * SkeletonCard — Animated shimmer loading list item skeletons
 */
import { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

function SkeletonBox({ style }: { style?: object }) {
    const shimmer = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
        const anim = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmer, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmer, {
                    toValue: 0.4,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        anim.start();
        return () => anim.stop();
    }, [shimmer]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                style,
                { opacity: shimmer },
            ]}
        />
    );
}

export function SkeletonRow() {
    const surfaceColor = useThemeColor({}, 'surface');
    const borderColor = useThemeColor({}, 'border');

    return (
        <View style={[styles.listRow, { backgroundColor: surfaceColor, borderColor }]}>
            {/* Left Image Placeholder */}
            <SkeletonBox style={styles.listImage} />

            {/* Middle Info Placeholders */}
            <View style={styles.listInfo}>
                <SkeletonBox style={styles.listLineName} />
                <SkeletonBox style={styles.listLineCat} />
                <SkeletonBox style={styles.listLinePrice} />
                <SkeletonBox style={styles.listLineStock} />
            </View>

            {/* Right Action Button Placeholders */}
            <View style={[styles.listActions, { borderLeftColor: borderColor }]}>
                <SkeletonBox style={styles.listBtn} />
                <SkeletonBox style={styles.listBtn} />
            </View>
        </View>
    );
}

export function SkeletonList({ count = 6 }: { count?: number }) {
    return (
        <View style={styles.listContainer}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonRow key={i} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#E5E7EB',
        borderRadius: 6,
    },
    // List row styles
    listRow: {
        flexDirection: 'row',
        padding: Spacing.sm,
        borderRadius: Radius.card,
        borderWidth: 1,
        marginBottom: Spacing.sm,
        alignItems: 'center',
    },
    listImage: {
        width: 76,
        height: 76,
        borderRadius: Radius.sm,
    },
    listInfo: {
        flex: 1,
        marginLeft: Spacing.md,
        justifyContent: 'center',
        gap: 6,
    },
    listLineName: {
        height: 14,
        width: '75%',
    },
    listLineCat: {
        height: 10,
        width: '35%',
    },
    listLinePrice: {
        height: 14,
        width: '50%',
    },
    listLineStock: {
        height: 14,
        width: '25%',
    },
    listActions: {
        width: 50,
        flexDirection: 'column',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderLeftWidth: 1,
        alignSelf: 'stretch',
        paddingVertical: Spacing.xs,
        paddingLeft: Spacing.sm,
    },
    listBtn: {
        width: 22,
        height: 22,
        borderRadius: 4,
    },
    listContainer: {
        padding: Spacing.sm,
    },
});
