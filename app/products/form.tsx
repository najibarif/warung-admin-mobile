import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Alert, ActivityIndicator, Image, Linking, Switch, Modal } from 'react-native';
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
    const placeholderColor = useThemeColor({ light: '#94a3b8', dark: '#6b7280' }, 'placeholder');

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
        description: '',
        is_promo: false,
        promo_price: '',
        is_best_seller: false,
        expired_at: '',
        expiration_discount: '20',
    });

    const [isScannerVisible, setScannerVisible] = useState(false);
    const [isDatePickerVisible, setDatePickerVisible] = useState(false);
    const [currentPickerDate, setCurrentPickerDate] = useState(new Date());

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
                        description: prod.description || '',
                        is_promo: !!prod.is_promo,
                        promo_price: prod.promo_price ? prod.promo_price.toString() : '',
                        is_best_seller: !!prod.is_best_seller,
                        expired_at: prod.expired_at || '',
                        expiration_discount: prod.expiration_discount !== undefined && prod.expiration_discount !== null ? prod.expiration_discount.toString() : '20',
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

        if (form.is_promo && !form.promo_price) {
            Alert.alert('Peringatan', 'Harap isi harga promo jika Promo diaktifkan');
            return;
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (form.expired_at && !dateRegex.test(form.expired_at)) {
            Alert.alert('Format Tanggal Salah', 'Format Tanggal kedaluwarsa harus YYYY-MM-DD (contoh: 2026-07-31)');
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
            formData.append('description', form.description || '');
            formData.append('is_promo', form.is_promo ? '1' : '0');
            formData.append('promo_price', form.is_promo ? form.promo_price : '');
            formData.append('is_best_seller', form.is_best_seller ? '1' : '0');
            formData.append('expired_at', form.expired_at || '');
            formData.append('expiration_discount', form.expiration_discount || '20');
            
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
                        placeholderTextColor={placeholderColor}
                    />
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Deskripsi (Opsional)</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor, minHeight: 80, textAlignVertical: 'top' }]}
                        value={form.description}
                        onChangeText={t => setForm({ ...form, description: t })}
                        placeholder="Penjelasan singkat mengenai produk..."
                        placeholderTextColor={placeholderColor}
                        multiline
                        numberOfLines={3}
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
                            placeholderTextColor={placeholderColor}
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
                            placeholderTextColor={placeholderColor}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Kategori *</Text>
                    <View style={styles.catGrid}>
                        {categories.map((c) => {
                            const isActive = form.category_id === c.id.toString();
                            return (
                                <Pressable
                                    key={c.id}
                                    onPress={() => setForm({ ...form, category_id: c.id.toString() })}
                                    style={[
                                        styles.catChip,
                                        { backgroundColor: surfaceColor, borderColor },
                                        isActive && { backgroundColor: Colors.primary, borderColor: Colors.primary, ...Shadows.colored(Colors.primary) }
                                    ]}
                                >
                                    <Text style={[
                                        styles.catChipText,
                                        { color: isActive ? '#FFFFFF' : textSecondary }
                                    ]}>{c.name}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={[styles.row, { alignItems: 'center', marginBottom: Spacing.lg }]}>
                    <View style={[styles.switchField, { flex: 1 }]}>
                        <View style={styles.switchRow}>
                            <Text style={[styles.label, { color: textColor, marginBottom: 0 }]}>Best Seller</Text>
                            <Switch
                                value={form.is_best_seller}
                                onValueChange={val => setForm({ ...form, is_best_seller: val })}
                                trackColor={{ false: '#cbd5e1', true: Colors.primary + '80' }}
                                thumbColor={form.is_best_seller ? Colors.primary : '#f4f3f4'}
                            />
                        </View>
                        <Text style={styles.hint}>Lencana Best Seller</Text>
                    </View>

                    {/* Vertical Divider */}
                    <View style={{ width: 1, height: 40, backgroundColor: borderColor, marginHorizontal: Spacing.md }} />

                    <View style={[styles.switchField, { flex: 1 }]}>
                        <View style={styles.switchRow}>
                            <Text style={[styles.label, { color: textColor, marginBottom: 0 }]}>Promo</Text>
                            <Switch
                                value={form.is_promo}
                                onValueChange={val => setForm({ ...form, is_promo: val })}
                                trackColor={{ false: '#cbd5e1', true: Colors.primary + '80' }}
                                thumbColor={form.is_promo ? Colors.primary : '#f4f3f4'}
                            />
                        </View>
                        <Text style={styles.hint}>Gunakan harga promo</Text>
                    </View>
                </View>

                {form.is_promo && (
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: textColor }]}>Harga Promo (Rp) *</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.promo_price}
                            onChangeText={t => setForm({ ...form, promo_price: t })}
                            placeholder="Misal: 2500"
                            placeholderTextColor={placeholderColor}
                            keyboardType="numeric"
                        />
                    </View>
                )}

                <View style={[styles.field, { marginTop: Spacing.xl }]}>
                    <Text style={[styles.label, { color: textColor }]}>Tanggal Kedaluwarsa (Opsional)</Text>
                    <Pressable 
                        onPress={() => setDatePickerVisible(true)}
                        style={[styles.input, { backgroundColor: surfaceColor, borderColor, justifyContent: 'center', minHeight: 50 }]}
                    >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: form.expired_at ? textColor : placeholderColor, fontSize: 16 }}>
                                {form.expired_at || 'Pilih Tanggal Kedaluwarsa'}
                            </Text>
                            <MaterialIcons name="event" size={22} color={Colors.primary} />
                        </View>
                    </Pressable>
                    <Text style={styles.hint}>Klik untuk memilih tanggal kedaluwarsa.</Text>
                </View>

                {!!form.expired_at && (
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: textColor }]}>Diskon Hampir Kedaluwarsa (%)</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.expiration_discount}
                            onChangeText={t => setForm({ ...form, expiration_discount: t })}
                            placeholder="20"
                            placeholderTextColor={placeholderColor}
                            keyboardType="numeric"
                        />
                        <Text style={styles.hint}>Persentase diskon yang diberikan otomatis dalam waktu 30 hari sebelum kedaluwarsa.</Text>
                    </View>
                )}

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Barcode (Opsional)</Text>
                    <View style={styles.barcodeRow}>
                        <TextInput
                            style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.barcode}
                            onChangeText={t => setForm({ ...form, barcode: t })}
                            placeholder="Scan atau ketik"
                            placeholderTextColor={placeholderColor}
                        />
                        <Pressable style={styles.scanBtn} onPress={() => setScannerVisible(true)}>
                            <MaterialIcons name="qr-code-scanner" size={24} color="#FFF" />
                        </Pressable>
                    </View>
                    <Text style={styles.hint}>Bisa dikosongkan jika tidak ada barcode.</Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: textColor }]}>Gambar Produk (Opsional)</Text>
                    
                    <View style={[styles.barcodeRow, { marginBottom: Spacing.sm }]}>
                        <Pressable style={[styles.imageBtn, { backgroundColor: Colors.primary }]} onPress={pickImage}>
                            <MaterialIcons name="photo-library" size={20} color="#FFF" />
                            <Text style={styles.imageBtnText}>Galeri</Text>
                        </Pressable>
                        <Pressable style={[styles.imageBtn, { backgroundColor: Colors.secondary }]} onPress={takePhoto}>
                            <MaterialIcons name="camera-alt" size={20} color="#FFF" />
                            <Text style={styles.imageBtnText}>Kamera</Text>
                        </Pressable>
                    </View>

                    <View style={styles.barcodeRow}>
                        <TextInput
                            style={[styles.imageInput, { backgroundColor: surfaceColor, borderColor, color: textColor }]}
                            value={form.image}
                            onChangeText={t => setForm({ ...form, image: t })}
                            placeholder="Tempel tautan gambar..."
                            placeholderTextColor={placeholderColor}
                            multiline={false}
                            numberOfLines={1}
                        />
                        <Pressable 
                            style={[styles.imageBtn, { backgroundColor: '#4285F4' }]} 
                            onPress={() => {
                                if (!form.name) {
                                    Alert.alert('Peringatan', 'Isi Nama Produk terlebih dahulu untuk mencari gambar.');
                                    return;
                                }
                                const url = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(form.name)}`;
                                Linking.openURL(url);
                            }}
                        >
                            <MaterialIcons name="search" size={20} color="#FFF" />
                            <Text style={styles.imageBtnText}>Cari di Google</Text>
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

            <View style={[styles.footer, { backgroundColor: surfaceColor, borderTopColor: borderColor }]}>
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

            {/* Custom Calendar Date Picker Modal */}
            <Modal
                visible={isDatePickerVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setDatePickerVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.calendarContainer, { backgroundColor: surfaceColor, borderColor }]}>
                        {/* Header */}
                        <View style={styles.calendarHeader}>
                            <Pressable 
                                onPress={() => {
                                    const d = new Date(currentPickerDate);
                                    d.setMonth(d.getMonth() - 1);
                                    setCurrentPickerDate(d);
                                }}
                                style={styles.calNavBtn}
                            >
                                <MaterialIcons name="chevron-left" size={24} color={textColor} />
                            </Pressable>
                            <Text style={[styles.calendarMonthText, { color: textColor }]}>
                                {MONTH_NAMES[currentPickerDate.getMonth()]} {currentPickerDate.getFullYear()}
                            </Text>
                            <Pressable 
                                onPress={() => {
                                    const d = new Date(currentPickerDate);
                                    d.setMonth(d.getMonth() + 1);
                                    setCurrentPickerDate(d);
                                }}
                                style={styles.calNavBtn}
                            >
                                <MaterialIcons name="chevron-right" size={24} color={textColor} />
                            </Pressable>
                        </View>

                        {/* Weekdays */}
                        <View style={styles.weekdayRow}>
                            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((w, idx) => (
                                <Text key={idx} style={[styles.weekdayText, { color: textSecondary }]}>{w}</Text>
                            ))}
                        </View>

                        {/* Days Grid */}
                        <View style={styles.daysGrid}>
                            {(() => {
                                const year = currentPickerDate.getFullYear();
                                const month = currentPickerDate.getMonth();
                                const firstDay = new Date(year, month, 1).getDay();
                                const numDays = new Date(year, month + 1, 0).getDate();
                                
                                const days = [];
                                for (let i = 0; i < firstDay; i++) {
                                    days.push(null);
                                }
                                for (let d = 1; d <= numDays; d++) {
                                    days.push(d);
                                }
                                
                                return days.map((day, idx) => {
                                    if (day === null) {
                                        return <View key={idx} style={styles.dayCellEmpty} />;
                                    }
                                    
                                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                    const isSelected = form.expired_at === dateStr;
                                    
                                    return (
                                        <Pressable
                                            key={idx}
                                            style={[
                                                styles.dayCell,
                                                isSelected && { backgroundColor: Colors.primary, borderRadius: Radius.sm }
                                            ]}
                                            onPress={() => {
                                                const yearStr = currentPickerDate.getFullYear();
                                                const monthStr = String(currentPickerDate.getMonth() + 1).padStart(2, '0');
                                                const dayStr = String(day).padStart(2, '0');
                                                setForm({ ...form, expired_at: `${yearStr}-${monthStr}-${dayStr}` });
                                                setDatePickerVisible(false);
                                            }}
                                        >
                                            <Text style={[
                                                styles.dayText,
                                                { color: isSelected ? '#FFF' : textColor }
                                            ]}>{day}</Text>
                                        </Pressable>
                                    );
                                });
                            })()}
                        </View>

                        {/* Footer */}
                        <View style={styles.calendarFooter}>
                            <Pressable 
                                style={[styles.calBtn, { backgroundColor: Colors.danger }]} 
                                onPress={() => {
                                    setForm({ ...form, expired_at: '' });
                                    setDatePickerVisible(false);
                                }}
                            >
                                <Text style={styles.calBtnText}>Hapus</Text>
                            </Pressable>
                            <Pressable 
                                style={[styles.calBtn, { backgroundColor: textSecondary }]} 
                                onPress={() => setDatePickerVisible(false)}
                            >
                                <Text style={styles.calBtnText}>Tutup</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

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
    switchField: {
        justifyContent: 'center',
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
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
    imageBtn: {
        flexDirection: 'row',
        height: 50,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        flex: 1,
    },
    imageBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    imageInput: {
        height: 50,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: 12,
        fontSize: 14,
        flex: 1,
    },
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    catChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: Radius.pill,
        borderWidth: 1,
    },
    catChipText: {
        fontSize: 14,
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
        borderTopWidth: 1,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: Radius.md,
        alignItems: 'center',
    },
    saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.lg,
    },
    calendarContainer: {
        width: '100%',
        borderRadius: Radius.card,
        borderWidth: 1,
        padding: Spacing.base,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    calendarHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    calNavBtn: {
        padding: Spacing.xs,
        borderRadius: Radius.sm,
    },
    calendarMonthText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    weekdayRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: Spacing.sm,
    },
    weekdayText: {
        fontSize: 12,
        fontWeight: 'bold',
        width: '14%',
        textAlign: 'center',
    },
    daysGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    dayCell: {
        width: '14.28%',
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayCellEmpty: {
        width: '14.28%',
        height: 40,
    },
    dayText: {
        fontSize: 14,
        fontWeight: '500',
    },
    calendarFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: Spacing.sm,
        marginTop: Spacing.md,
    },
    calBtn: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: Radius.md,
    },
    calBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
