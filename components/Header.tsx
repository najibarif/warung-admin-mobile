import { StyleSheet, View, Text, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { useStore } from '@/store/useStore';
import { useRouter } from 'expo-router';
import { Logo } from '@/components/Logo';

export function Header() {
    const themeMode = useStore((state) => state.themeMode);
    const toggleTheme = useStore((state) => state.toggleTheme);
    const logout = useStore((state) => state.logout);
    const router = useRouter();
    const titleColor = '#FFFFFF';
    const subTitleColor = 'rgba(255,255,255,0.85)';

    return (
        <View style={styles.container}>
            <View style={[styles.gradient, { backgroundColor: Colors.primary }, Shadows.md]}>
                <SafeAreaView edges={['top']} style={styles.safe}>
                    <View style={styles.topRow}>
                        <View style={styles.logoArea}>
                            <Logo />
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.title, { color: titleColor }]} numberOfLines={1} ellipsizeMode="tail">Toko Nabil</Text>
                                <Text style={[styles.subtitle, { color: subTitleColor }]} numberOfLines={1} ellipsizeMode="tail">Kelola toko Anda dengan mudah</Text>
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <Pressable
                                onPress={toggleTheme}
                                style={({ pressed }) => [
                                    styles.toggleBtn,
                                    { backgroundColor: 'rgba(255,255,255,0.2)' },
                                    pressed && { opacity: 0.7 }
                                ]}
                            >
                                <MaterialIcons
                                    name={themeMode === 'light' ? 'wb-sunny' : 'nightlight-round'}
                                    size={22}
                                    color="#FFFFFF"
                                />
                            </Pressable>
                            <Pressable
                                onPress={async () => {
                                    await logout();
                                    router.replace('/login');
                                }}
                                style={({ pressed }) => [
                                    styles.toggleBtn,
                                    { backgroundColor: 'rgba(255,255,255,0.2)' },
                                    pressed && { opacity: 0.7 }
                                ]}
                            >
                                <MaterialIcons
                                    name="logout"
                                    size={22}
                                    color="#FFFFFF"
                                />
                            </Pressable>
                        </View>
                    </View>
                </SafeAreaView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        paddingBottom: 4, // for shadow
    },
    gradient: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        paddingBottom: Spacing.xl,
    },
    safe: {
        paddingHorizontal: Spacing.base,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Spacing.md,
    },
    logoArea: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        flex: 1,
        marginRight: Spacing.sm,
    },
    title: {
        fontSize: Typography.xl,
        fontWeight: Typography.bold,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: Typography.xs,
        fontWeight: Typography.medium,
        marginTop: 2,
    },
    toggleBtn: {
        width: 42,
        height: 42,
        borderRadius: Radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
});
