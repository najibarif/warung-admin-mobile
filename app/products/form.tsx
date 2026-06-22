import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Alert, ActivityIndicator, Image, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { useStore } from '@/store/useStore';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { ScannerModal } from '@/components/ScannerModal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function ProductFormScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const token = useStore((state) => state.token);
    
    const isEdit = !!id;
    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    
    const [form, setForm] = useState({
        name: '',
        price: '',
        stock: '',
        category_id: '',
        barcode: '',
        image: '',
    });

    const [isScannerVisible, setScannerVisible] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await axios.get(`${API_URL}/categories`);
                const data = res.data?.data || res.data;
                setCategories(Array.isArray(data) ? data : []);
                if (!isEdit && Array.isArray(data) && data.length > 0) {
                    setForm(f => ({ ...f, category_id: data[0].id.toString() }));
                }
            } catch (e) {
                console.error("Gagal load kategori", e);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (isEdit) {
            const fetchProduct = async () => {
                try {
                    const res = await axios.get(`${API_URL}/products/${id}`);
                    const prod = res.data?.data || res.data;
                    setForm({
                        name: prod.name,
                        price: prod.price.toString(),
                        stock: prod.stock.toString(),
                        category_id: prod.category?.id?.toString() || prod.category_id?.toString() || '',
                        barcode: prod.barcode || '',
                        image: prod.image || '',
                    });
                } catch (e) {
                    Alert.alert('Error', 'Gagal memuat data produk');
                    router.back();
                } finally {
                    setLoading(false);
                }
            };
            fetchProduct();
        }
    }, [id]);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            setForm({ ...form, image: result.assets[0].uri });
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Izin Ditolak', 'Maaf, kami butuh izin kamera untuk mengambil foto.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            setForm({ ...form, image: result.assets[0].uri });
        }
    };

    const handleSave = async () => {
        if (!form.name || !form.price || !form.stock || !form.category_id) {
            Alert.alert('Peringatan', 'Harap isi semua field wajib (Nama, Harga, Stok, Kategori)');
            return;
        }

        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('price', form.price);
            formData.append('stock', form.stock);
            formData.append('category_id', form.category_id);
            if (form.barcode) formData.append('barcode', form.barcode);
            
            if (isEdit) {
                formData.append('_method', 'PUT');
            }

            // Append image if it's a local file (file:///...)
            if (form.image && form.image.startsWith('file://')) {
                const filename = form.image.split('/').pop() || 'photo.jpg';
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;
                formData.append('image', { uri: form.image, name: filename, type } as any);
            } else if (form.image !== undefined) {
                formData.append('image', form.image || '');
            }

            const url = isEdit ? `${API_URL}/products/${id}` : `${API_URL}/products`;
            
            await axios.post(url, formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            Alert.alert('Sukses', `Produk berhasil di${isEdit ? 'perbarui' : 'tambahkan'}!`);
            router.back();
        } catch (e: any) {
            Alert.alert('Gagal', e.response?.data?.message || 'Terjadi kesalahan saat menyimpan produk');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.center, { backgroundColor }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </SafeAreaView>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <View style={{ overflow: 'hidden', paddingBottom: 4 }}>
                <View style={[
                    Shadows.md, 
                    { 
                        backgroundColor: Colors.primary,
                        borderBottomLeftRadius: 24, 
                        borderBottomRightRadius: 24,
                        paddingBottom: Spacing.md
                    }
                ]}>
                    <SafeAreaView edges={['top']} style={styles.header}>
                        <Pressable onPress={() => router.back()} style={styles.backBtn}>
                            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
                        </Pressable>
                        <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>{isEdit ? 'Edit Produk' : 'Tambah Produk'}</Text>
                        <View style={{ width: 40 }} />
                    </SafeAreaView>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.form}>
                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Nama Produk *</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                        value={form.name}
                        onChangeText={t => setForm({ ...form, name: t })}
                        placeholder="Misal: Indomie Goreng"
                        placeholderTextColor={textSecondary}
                    />
                </View>

                <View style={styles.row}>
                    <View style={[styles.field, { flex: 1, marginRight: Spacing.sm }]}>
                        <Text style={[styles.label, { color: textColor }]}>Harga (Rp) *</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.price}
                            onChangeText={t => setForm({ ...form, price: t })}
                            placeholder="3000"
                            placeholderTextColor={textSecondary}
                            keyboardType="numeric"
                        />
                    </View>
                    <View style={[styles.field, { flex: 1, marginLeft: Spacing.sm }]}>
                        <Text style={[styles.label, { color: textColor }]}>Stok *</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.stock}
                            onChangeText={t => setForm({ ...form, stock: t })}
                            placeholder="100"
                            placeholderTextColor={textSecondary}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Kategori *</Text>
                    <View style={styles.catGrid}>
                        {categories.map((c) => (
                            <Pressable
                                key={c.id}
                                onPress={() => setForm({ ...form, category_id: c.id.toString() })}
                                style={[
                                    styles.catChip,
                                    { backgroundColor: surfaceColor, borderColor },
                                    form.category_id === c.id.toString() && styles.catChipActive
                                ]}
                            >
                                <Text style={[
                                    styles.catChipText,
                                    { color: textSecondary },
                                    form.category_id === c.id.toString() && styles.catChipTextActive
                                ]}>{c.name}</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Barcode (Opsional)</Text>
                    <View style={styles.barcodeRow}>
                        <TextInput
                            style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.barcode}
                            onChangeText={t => setForm({ ...form, barcode: t })}
                            placeholder="Scan atau ketik"
                            placeholderTextColor={textSecondary}
                        />
                        <Pressable style={styles.scanBtn} onPress={() => setScannerVisible(true)}>
                            <MaterialIcons name="qr-code-scanner" size={24} color="#FFF" />
                        </Pressable>
                    </View>
                    <Text style={styles.hint}>Bisa dikosongkan jika tidak ada barcode.</Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Gambar Produk (Opsional)</Text>
                    
                    <View style={styles.barcodeRow}>
                        <Pressable style={[styles.scanBtn, { flex: 1, backgroundColor: Colors.primary }]} onPress={pickImage}>
                            <MaterialIcons name="photo-library" size={24} color="#FFF" />
                            <Text style={styles.googleBtnText}>Galeri</Text>
                        </Pressable>
                        <Pressable style={[styles.scanBtn, { flex: 1, backgroundColor: Colors.secondary }]} onPress={takePhoto}>
                            <MaterialIcons name="camera-alt" size={24} color="#FFF" />
                            <Text style={styles.googleBtnText}>Kamera</Text>
                        </Pressable>
                    </View>

                    <View style={styles.barcodeRow}>
                        <TextInput
                            style={[styles.input, { flex: 1, marginBottom: 0, marginTop: Spacing.sm, backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.image}
                            onChangeText={t => setForm({ ...form, image: t })}
                            placeholder="Atau paste tautan gambar produk di sini"
                            placeholderTextColor={textSecondary}
                        />
                        <Pressable 
                            style={[styles.googleBtn, { marginTop: Spacing.sm }]} 
                            onPress={() => {
                                if (!form.name) {
                                    Alert.alert('Peringatan', 'Isi Nama Produk terlebih dahulu untuk mencari gambar.');
                                    return;
                                }
                                const url = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(form.name)}`;
                                Linking.openURL(url);
                            }}
                        >
                            <MaterialIcons name="search" size={20} color="#FFF" style={{ marginRight: 6 }} />
                            <Text style={styles.googleBtnText}>Cari di Google</Text>
                        </Pressable>
                    </View>
                    
                    {form.image ? (
                        <Image source={{ uri: form.image }} style={styles.previewImage} />
                    ) : (
                        <View style={[styles.previewPlaceholder, { backgroundColor: surfaceColor, borderColor }]}>
                            <MaterialIcons name="image" size={48} color={borderColor} />
                            <Text style={[styles.hint, { textAlign: 'center' }]}>Belum ada gambar</Text>
                        </View>
                    )}
                </View>

            </ScrollView>

            <View style={styles.footer}>
                <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                    {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Simpan Produk</Text>}
                </Pressable>
            </View>

            <ScannerModal
                visible={isScannerVisible}
                onClose={() => setScannerVisible(false)}
                onScan={(code) => {
                    setForm({ ...form, barcode: code });
                    setScannerVisible(false);
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: Spacing.md,
        paddingTop: Spacing.md + 8,
    },
    backBtn: { padding: 8, marginLeft: -8 },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    form: { padding: Spacing.lg },
    field: { marginBottom: Spacing.lg },
    row: { flexDirection: 'row' },
    label: { fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
    input: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: 12,
        fontSize: 16,
    },
    hint: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
    barcodeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    scanBtn: {
        backgroundColor: Colors.primary,
        width: 50,
        height: 50,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleBtn: {
        backgroundColor: Colors.secondary,
        paddingHorizontal: 16,
        height: 50,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    googleBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    catChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: Radius.pill,
        borderWidth: 1,
    },
    catChipActive: {
        backgroundColor: Colors.primaryLight + '20',
        borderColor: Colors.primary,
    },
    catChipText: {
        fontSize: 14,
        fontWeight: '500',
    },
    catChipTextActive: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    previewImage: {
        width: '100%',
        height: 200,
        borderRadius: Radius.md,
        marginTop: Spacing.md,
        resizeMode: 'cover',
    },
    previewPlaceholder: {
        width: '100%',
        height: 200,
        borderRadius: Radius.md,
        marginTop: Spacing.md,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    footer: {
        padding: Spacing.lg,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: Radius.md,
        alignItems: 'center',
    },
    saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
