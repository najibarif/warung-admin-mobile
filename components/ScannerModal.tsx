import { useState, useRef, useEffect } from 'react';
import { Modal, StyleSheet, View, Text, Pressable, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography } from '@/constants/theme';

interface ScannerModalProps {
    visible: boolean;
    onClose: () => void;
    onScan: (data: string) => void;
}

export function ScannerModal({ visible, onClose, onScan }: ScannerModalProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
        };
    }, []);

    if (!visible) return null;

    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <Modal visible={visible} animationType="slide" transparent>
                <View style={styles.container}>
                    <View style={styles.card}>
                        <Text style={styles.title}>Izin Kamera Dibutuhkan</Text>
                        <Text style={styles.subtitle}>Kami membutuhkan akses kamera untuk melakukan pemindaian barcode.</Text>
                        <Pressable style={styles.btn} onPress={requestPermission}>
                            <Text style={styles.btnText}>Beri Akses Kamera</Text>
                        </Pressable>
                        <Pressable style={styles.closeBtn} onPress={onClose}>
                            <Text style={styles.closeBtnText}>Batal</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        );
    }

    const handleBarcodeScanned = ({ type, data }: { type: string, data: string }) => {
        if (scanned) return;
        setScanned(true);
        onScan(data);
        // Reset scanned after 1.5 seconds so it can scan again if modal isn't closed
        scanTimeoutRef.current = setTimeout(() => setScanned(false), 1500);
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.cameraContainer}>
                {Platform.OS === 'web' ? (
                    <View style={styles.webFallback}>
                        <MaterialIcons name="qr-code-scanner" size={80} color="#ccc" />
                        <Text style={styles.webFallbackText}>Scanner kamera belum didukung penuh di Web Simulator. Harap jalankan di perangkat fisik via Expo Go.</Text>
                        <Pressable style={styles.btn} onPress={() => onScan('123456789')}>
                            <Text style={styles.btnText}>Simulasi Scan (123456789)</Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        <CameraView
                            style={StyleSheet.absoluteFillObject}
                            facing={facing}
                            onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                            barcodeScannerSettings={{
                                barcodeTypes: ["qr", "ean13", "ean8", "upc_e", "code128", "code39"],
                            }}
                        />
                        <View style={[StyleSheet.absoluteFillObject, styles.overlay]}>
                            <View style={styles.header}>
                                <Pressable onPress={onClose} style={styles.iconBtn}>
                                    <MaterialIcons name="close" size={28} color="#FFF" />
                                </Pressable>
                                <Text style={styles.headerTitle}>Scan Barcode</Text>
                                <Pressable onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')} style={styles.iconBtn}>
                                    <MaterialIcons name="flip-camera-ios" size={24} color="#FFF" />
                                </Pressable>
                            </View>

                            <View style={styles.targetBox}>
                                <View style={[styles.corner, styles.topLeft]} />
                                <View style={[styles.corner, styles.topRight]} />
                                <View style={[styles.corner, styles.bottomLeft]} />
                                <View style={[styles.corner, styles.bottomRight]} />
                            </View>

                            <View style={styles.footer}>
                                <Text style={styles.footerText}>Arahkan kamera ke barcode produk</Text>
                            </View>
                        </View>
                    </>
                )}
                
                {Platform.OS === 'web' && (
                    <Pressable onPress={onClose} style={[styles.iconBtn, { position: 'absolute', top: 40, left: 20 }]}>
                        <MaterialIcons name="close" size={28} color="#333" />
                    </Pressable>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: Spacing.xl,
        width: '100%',
        alignItems: 'center',
    },
    title: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
        marginBottom: Spacing.sm,
    },
    subtitle: {
        fontSize: Typography.sm,
        color: '#666',
        textAlign: 'center',
        marginBottom: Spacing.xl,
    },
    btn: {
        backgroundColor: Colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    btnText: {
        color: '#FFF',
        fontWeight: Typography.bold,
    },
    closeBtn: {
        paddingVertical: 12,
        width: '100%',
        alignItems: 'center',
    },
    closeBtnText: {
        color: Colors.danger,
        fontWeight: Typography.bold,
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    webFallback: {
        flex: 1,
        backgroundColor: '#f1f5f9',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    webFallbackText: {
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 40,
        color: '#64748b',
    },
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingBottom: 20,
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    iconBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 20,
    },
    targetBox: {
        alignSelf: 'center',
        width: 250,
        height: 250,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: Colors.primary,
    },
    topLeft: {
        top: 0,
        left: 0,
        borderTopWidth: 4,
        borderLeftWidth: 4,
    },
    topRight: {
        top: 0,
        right: 0,
        borderTopWidth: 4,
        borderRightWidth: 4,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 4,
        borderLeftWidth: 4,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 4,
        borderRightWidth: 4,
    },
    footer: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 40,
        alignItems: 'center',
    },
    footerText: {
        color: '#FFF',
        fontSize: 14,
    }
});
