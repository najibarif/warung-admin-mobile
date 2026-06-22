import { useState, useEffect } from 'react';
import { Modal, StyleSheet, View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { formatPrice } from '@/constants/utils';
import { useThemeColor } from '@/hooks/use-theme-color';

interface CheckoutModalProps {
    visible: boolean;
    onClose: () => void;
    total: number;
    onConfirm: (amountPaid: number) => void;
    isProcessing: boolean;
}

export function CheckoutModal({ visible, onClose, total, onConfirm, isProcessing }: CheckoutModalProps) {
    const [amountPaidStr, setAmountPaidStr] = useState('');
    
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');

    useEffect(() => {
        if (visible) {
            setAmountPaidStr('');
        }
    }, [visible]);

    const amountPaid = parseInt(amountPaidStr.replace(/[^0-9]/g, ''), 10) || 0;
    const change = amountPaid - total;
    const isEnough = amountPaid >= total;

    const handleConfirm = () => {
        if (!isEnough) return;
        onConfirm(amountPaid);
    };

    const presetAmounts = [
        total,
        Math.ceil(total / 10000) * 10000,
        Math.ceil(total / 50000) * 50000,
        Math.ceil(total / 100000) * 100000,
    ].filter((value, index, self) => self.indexOf(value) === index && value >= total);

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <KeyboardAvoidingView 
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}>
                    <View style={[styles.header, { borderBottomColor: borderColor }]}>
                        <Text style={[styles.title, { color: textColor }]}>Proses Pembayaran</Text>
                        <Pressable onPress={onClose} style={styles.closeBtn} disabled={isProcessing}>
                            <MaterialIcons name="close" size={24} color={textColor} />
                        </Pressable>
                    </View>

                    <View style={styles.body}>
                        <View style={[styles.totalBox, { backgroundColor: Colors.primary }]}>
                            <Text style={styles.totalLabel}>Total Tagihan</Text>
                            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                        </View>

                        <Text style={[styles.label, { color: textColor }]}>Uang Dibayar</Text>
                        <TextInput
                            style={[styles.input, { color: textColor, borderColor }]}
                            value={amountPaidStr}
                            onChangeText={setAmountPaidStr}
                            keyboardType="numeric"
                            placeholder="0"
                            placeholderTextColor={textSecondary}
                        />

                        <View style={styles.presetRow}>
                            {presetAmounts.map((amt, idx) => (
                                <Pressable 
                                    key={idx}
                                    style={[styles.presetBtn, { borderColor: Colors.primary }]}
                                    onPress={() => setAmountPaidStr(amt.toString())}
                                >
                                    <Text style={styles.presetText}>{idx === 0 ? 'Uang Pas' : formatPrice(amt)}</Text>
                                </Pressable>
                            ))}
                        </View>

                        <View style={[styles.changeBox, { borderTopColor: borderColor }]}>
                            <Text style={[styles.changeLabel, { color: textSecondary }]}>Kembalian</Text>
                            {amountPaid > 0 ? (
                                isEnough ? (
                                    <Text style={styles.changeValue}>{formatPrice(change)}</Text>
                                ) : (
                                    <Text style={styles.errorValue}>Kurang {formatPrice(Math.abs(change))}</Text>
                                )
                            ) : (
                                <Text style={styles.changeValue}>Rp0</Text>
                            )}
                        </View>
                    </View>

                    <View style={[styles.footer, { borderTopColor: borderColor }]}>
                        <Pressable 
                            style={[
                                styles.confirmBtn, 
                                (!isEnough || isProcessing) && { backgroundColor: textSecondary }
                            ]} 
                            onPress={handleConfirm}
                            disabled={!isEnough || isProcessing}
                        >
                            <Text style={styles.confirmBtnText}>
                                {isProcessing ? 'Memproses...' : 'Selesaikan Pembayaran'}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    card: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.lg,
        borderBottomWidth: 1,
    },
    title: {
        fontSize: Typography.lg,
        fontWeight: 'bold',
    },
    closeBtn: {
        padding: 4,
    },
    body: {
        padding: Spacing.lg,
    },
    totalBox: {
        padding: Spacing.base,
        borderRadius: Radius.md,
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    totalLabel: {
        fontSize: 14,
        color: '#FFFFFF',
        fontWeight: 'bold',
        marginBottom: 4,
    },
    totalValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: 12,
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'right',
        marginBottom: Spacing.md,
    },
    presetRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: Spacing.lg,
    },
    presetBtn: {
        borderWidth: 1,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: Radius.pill,
        backgroundColor: Colors.primaryLight + '10',
    },
    presetText: {
        color: Colors.primary,
        fontWeight: 'bold',
        fontSize: 14,
    },
    changeBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderStyle: 'dashed',
    },
    changeLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    changeValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.secondary,
    },
    errorValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.danger,
    },
    footer: {
        padding: Spacing.lg,
        borderTopWidth: 1,
    },
    confirmBtn: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: Radius.md,
        alignItems: 'center',
    },
    confirmBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
