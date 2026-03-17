import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants/theme';
import { Lead } from '../lib/api';

interface DealValueModalProps {
    visible: boolean;
    onClose: () => void;
    lead: Lead | null;
    onSave: (amount: number, initialPayment?: number, method?: string) => Promise<void>;
}

export const DealValueModal = ({ visible, onClose, lead, onSave }: DealValueModalProps) => {
    const [amount, setAmount] = useState('');
    const [paidAmount, setPaidAmount] = useState('');
    const [method, setMethod] = useState('UPI');
    const [isPaid, setIsPaid] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible && lead) {
            setAmount(lead.deal_value?.toString() || '');
            setPaidAmount('');
            setIsPaid(false);
        }
    }, [visible, lead]);

    const handleSave = async () => {
        if (!amount || isNaN(parseFloat(amount))) return;
        setLoading(true);
        try {
            const initialPayment = isPaid ? parseFloat(paidAmount) || 0 : undefined;
            await onSave(parseFloat(amount), initialPayment, initialPayment ? method : undefined);
            onClose();
        } catch (error) {
            console.error('Failed to save deal value:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!lead) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        style={styles.content}
                        onPress={(e) => e.stopPropagation()}
                    >
                        <View style={styles.header}>
                            <View>
                                <Text style={styles.title}>Contract Details</Text>
                                <Text style={styles.subtitle}>Set agreement for {lead.name}</Text>
                            </View>
                            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                                <MaterialIcons name="close" size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.body} bounces={false}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Total Deal Amount (Contract Value)</Text>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.currency}>₹</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        value={amount}
                                        onChangeText={setAmount}
                                        autoFocus
                                        placeholderTextColor={COLORS.muted}
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.payToggle}
                                onPress={() => setIsPaid(!isPaid)}
                            >
                                <MaterialIcons
                                    name={isPaid ? "check-box" : "check-box-outline-blank"}
                                    size={24}
                                    color={isPaid ? COLORS.primary : COLORS.muted}
                                />
                                <Text style={styles.payToggleText}>Record an initial payment now</Text>
                            </TouchableOpacity>

                            {isPaid && (
                                <View style={styles.paymentFields}>
                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>Initial Paid Amount</Text>
                                        <View style={[styles.inputContainer, { height: 48 }]}>
                                            <Text style={styles.currencySmall}>₹</Text>
                                            <TextInput
                                                style={styles.inputSmall}
                                                placeholder="0.00"
                                                keyboardType="numeric"
                                                value={paidAmount}
                                                onChangeText={setPaidAmount}
                                                placeholderTextColor={COLORS.muted}
                                            />
                                        </View>
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>Payment Method</Text>
                                        <View style={styles.methodContainer}>
                                            {['UPI', 'Cash', 'Bank'].map(m => (
                                                <TouchableOpacity
                                                    key={m}
                                                    style={[styles.methodBtn, method === m && styles.methodBtnActive]}
                                                    onPress={() => setMethod(m)}
                                                >
                                                    <Text style={[styles.methodText, method === m && styles.methodTextActive]}>{m}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                </View>
                            )}

                            <TouchableOpacity
                                style={[styles.saveBtn, (!amount || loading) && styles.disabledBtn]}
                                onPress={handleSave}
                                disabled={!amount || loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <Text style={styles.saveBtnText}>Confirm Contract & Payment</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </TouchableOpacity>
                </KeyboardAvoidingView>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    keyboardView: {
        width: '100%',
        flex: 1,
        justifyContent: 'flex-end',
    },
    content: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xl,
        borderTopRightRadius: BORDER_RADIUS.xl,
        width: '100%',
        maxHeight: '85%',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    title: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    closeBtn: {
        padding: 4,
    },
    body: {
        padding: SPACING.lg,
    },
    inputGroup: {
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.lg,
        paddingHorizontal: SPACING.md,
        height: 56,
    },
    currency: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    payToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.lg,
        gap: 10,
    },
    payToggleText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    paymentFields: {
        backgroundColor: '#F0F9FF',
        padding: SPACING.md,
        borderRadius: BORDER_RADIUS.lg,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: '#BAE6FD',
    },
    currencySmall: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginRight: 4,
    },
    inputSmall: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    methodContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    methodBtn: {
        flex: 1,
        height: 40,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    methodBtnActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    methodText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    methodTextActive: {
        color: COLORS.white,
    },
    saveBtn: {
        backgroundColor: COLORS.primary,
        height: 52,
        borderRadius: BORDER_RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.md,
    },
    disabledBtn: {
        backgroundColor: COLORS.border,
    },
    saveBtnText: {
        color: COLORS.white,
        fontWeight: '800',
        fontSize: 16,
    },
});
