import { StyleSheet, View, Pressable, Text, ScrollView } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

type Category = {
    id: number;
    name: string;
};

interface CategoryFilterProps {
    categories: Category[];
    selectedId: number;
    onSelect: (id: number) => void;
}

export function CategoryFilter({ categories, selectedId, onSelect }: CategoryFilterProps) {
    const surfaceColor = useThemeColor({}, 'surface');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {categories.map((cat) => {
                const isActive = cat.id === selectedId;
                return (
                    <Pressable
                        key={cat.id}
                        onPress={() => {
                            if (cat.id === selectedId) {
                                onSelect(0);
                            } else {
                                onSelect(cat.id);
                            }
                        }}
                        style={({ pressed }) => [
                            styles.chip,
                            { backgroundColor: surfaceColor, borderColor },
                            isActive && { backgroundColor: Colors.primary, borderColor: Colors.primary, ...Shadows.colored(Colors.primary) },
                            pressed && { transform: [{ scale: 0.96 }] },
                        ]}
                    >
                        <Text
                            style={[
                                styles.chipText,
                                { color: isActive ? '#FFFFFF' : textSecondary },
                            ]}
                        >
                            {cat.name}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.base,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    chip: {
        paddingHorizontal: Spacing.base,
        paddingVertical: 8,
        borderRadius: Radius.pill,
        borderWidth: 1.5,
    },
    chipText: {
        fontSize: Typography.xs,
        fontWeight: Typography.bold,
    },
});
