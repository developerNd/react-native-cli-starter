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
    ScrollView,
    FlatList
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING } from '../constants/theme';
import { Lead, Payment, getPayments, createPayment } from '../lib/api';

interface PaymentsModalProps {
    visible: boolean;
    onClose: () => void;
    lead: Lead | null;
    onPaymentAdded?: () => void;
}

export const PaymentsModal = ({ visible, onClose, lead, onPaymentAdded }: PaymentsModalProps) => {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(false);
    const [adding, setAdding] = useState(false);
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState('UPI');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (visible && lead) {
            fetchPayments();
        }
    }, [visible, lead]);

    const fetchPayments = async () => {
        if (!lead) return;
        setLoading(true);
        try {
            const data = await getPayments(lead.id);
            setPayments(data || []);
        } catch (error) {
            console.error('Failed to fetch payments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddPayment = async () => {
        if (!lead || !amount || isNaN(parseFloat(amount))) return;
        setAdding(true);
        try {
            await createPayment({
                lead_id: lead.id,
                amount: parseFloat(amount),
                payment_method: method,
                notes: notes,
                status: 'Completed',
                payment_date: new Date().toISOString()
            });
            setAmount('');
            setNotes('');
            fetchPayments();
            if (onPaymentAdded) onPaymentAdded();
        } catch (error) {
            console.error('Failed to add payment:', error);
        } finally {
            setAdding(false);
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
                                <Text style={styles.title}>Payments</Text>
                                <Text style={styles.subtitle}>{lead.name}</Text>
                            </View>
                            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                                <MaterialIcons name="close" size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {loading && payments.length === 0 ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator color={COLORS.primary} size="large" />
                            </View>
                        ) : (
                            <ScrollView style={styles.scrollContainer}>
                                {/* Add Payment Form */}
                                <View style={styles.addSection}>
                                    <Text style={styles.sectionTitle}>Add New Payment</Text>
                                    <View style={styles.row}>
                                        <View style={[styles.inputGroup, { flex: 1 }]}>
                                            <Text style={styles.label}>Amount</Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="₹ 0.00"
                                                keyboardType="numeric"
                                                value={amount}
                                                onChangeText={setAmount}
                                                placeholderTextColor={COLORS.muted}
                                            />
                                        </View>
                                        <View style={[styles.inputGroup, { flex: 1 }]}>
                                            <Text style={styles.label}>Method</Text>
                                            <View style={styles.methodRow}>
                                                {['UPI', 'Cash', 'Bank'].map((m) => (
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
                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>Notes (Optional)</Text>
                                        <TextInput
                                            style={[styles.input, { height: 60 }]}
                                            placeholder="Payment description..."
                                            value={notes}
                                            onChangeText={setNotes}
                                            multiline
                                            placeholderTextColor={COLORS.muted}
                                        />
                                    </View>
                                    <TouchableOpacity
                                        style={[styles.addBtn, (!amount || adding) && styles.disabledBtn]}
                                        onPress={handleAddPayment}
                                        disabled={!amount || adding}
                                    >
                                        {adding ? (
                                            <ActivityIndicator color={COLORS.white} size="small" />
                                        ) : (
                                            <Text style={styles.addBtnText}>Collect Payment</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>

                                {/* Payment List */}
                                <View style={styles.listSection}>
                                    <Text style={styles.sectionTitle}>Payment History</Text>
                                    {payments.length === 0 ? (
                                        <Text style={styles.emptyText}>No payments recorded yet.</Text>
                                    ) : (
                                        payments.map((item) => (
                                            <View key={item.id} style={styles.paymentCard}>
                                                <View style={styles.paymentIcon}>
                                                    <MaterialIcons name="payments" size={20} color={COLORS.success} />
                                                </View>
                                                <View style={styles.paymentInfo}>
                                                    <Text style={styles.paymentAmount}>₹{item.amount.toLocaleString()}</Text>
                                                    <Text style={styles.paymentMeta}>{item.payment_method} • {new Date(item.payment_date).toLocaleDateString()}</Text>
                                                </View>
                                                <View style={styles.statusBadge}>
                                                    <Text style={styles.statusText}>{item.status}</Text>
                                                </View>
                                            </View>
                                        ))
                                    )}
                                </View>
                            </ScrollView>
                        )}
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
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    closeBtn: {
        padding: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContainer: {
        padding: SPACING.lg,
    },
    addSection: {
        backgroundColor: '#F8FAFC',
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: SPACING.xl,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        gap: SPACING.md,
    },
    inputGroup: {
        marginBottom: SPACING.md,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
        marginBottom: 6,
    },
    input: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        height: 48,
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    methodRow: {
        flexDirection: 'row',
        gap: 6,
    },
    methodBtn: {
        flex: 1,
        height: 48,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    methodBtnActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    methodText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    methodTextActive: {
        color: COLORS.white,
    },
    addBtn: {
        backgroundColor: COLORS.success,
        height: 48,
        borderRadius: BORDER_RADIUS.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.sm,
    },
    disabledBtn: {
        backgroundColor: COLORS.slate[300],
    },
    addBtnText: {
        color: COLORS.white,
        fontWeight: '800',
        fontSize: 16,
    },
    listSection: {
        paddingBottom: 40,
    },
    emptyText: {
        textAlign: 'center',
        color: COLORS.muted,
        marginTop: 20,
        fontStyle: 'italic',
    },
    paymentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
    },
    paymentIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    paymentInfo: {
        flex: 1,
    },
    paymentAmount: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
    },
    paymentMeta: {
        fontSize: 11,
        color: COLORS.muted,
        marginTop: 2,
    },
    statusBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
});
