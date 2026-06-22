import { StyleSheet, View, TextInput, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    autoFocus?: boolean;
}

export function SearchBar({ value, onChangeText, placeholder, autoFocus }: SearchBarProps) {
    const backgroundColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const placeholderColor = useThemeColor({}, 'placeholder');

    return (
        <View style={styles.container}>
            <View style={[styles.bar, { backgroundColor, borderColor }, Shadows.sm]}>
                <MaterialIcons name="search" size={20} color={placeholderColor} style={styles.icon} />
                <TextInput
                    style={[styles.input, { color: textColor }]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder || 'Cari barang...'}
                    placeholderTextColor={placeholderColor}
                    autoFocus={autoFocus}
                />
                {value.length > 0 && (
                    <Pressable onPress={() => onChangeText('')} style={styles.clearBtn} hitSlop={10}>
                        <MaterialIcons name="close" size={18} color={placeholderColor} />
                    </Pressable>
                )}

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.base,
        marginVertical: Spacing.sm,
    },
    bar: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        borderRadius: Radius.pill,
        borderWidth: 1,
        paddingHorizontal: Spacing.md,
    },
    icon: {
        marginRight: Spacing.xs,
    },
    input: {
        flex: 1,
        fontSize: Typography.sm,
        fontWeight: Typography.medium,
        height: '100%',
    },
    clearBtn: {
        padding: 4,
    },
});
