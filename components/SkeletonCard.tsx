/**
 * SkeletonCard — Animated shimmer loading card
 */
import { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { Radius } from '@/constants/theme';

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

export function SkeletonCard() {
    return (
        <View style={styles.card}>
            <SkeletonBox style={styles.image} />
            <View style={styles.content}>
                <SkeletonBox style={styles.line1} />
                <SkeletonBox style={styles.line2} />
                <SkeletonBox style={styles.price} />
            </View>
        </View>
    );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
    return (
        <View style={styles.grid}>
            {Array.from({ length: count }).map((_, i) => (
                <View key={i} style={styles.gridCell}>
                    <SkeletonCard />
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#E5E7EB',
        borderRadius: 6,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: Radius.card,
        overflow: 'hidden',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    image: {
        width: '100%',
        height: 140,
        borderRadius: 0,
    },
    content: {
        padding: 12,
        gap: 8,
    },
    line1: {
        height: 14,
        width: '65%',
        borderRadius: 6,
    },
    line2: {
        height: 12,
        width: '40%',
        borderRadius: 6,
    },
    price: {
        height: 18,
        width: '55%',
        borderRadius: 6,
        marginTop: 4,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 8,
    },
    gridCell: {
        width: '50%',
        padding: 6,
    },
});
