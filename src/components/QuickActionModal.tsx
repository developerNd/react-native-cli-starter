import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants/theme';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Animated,
    Dimensions,
    Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Lead } from '../lib/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface QuickActionModalProps {
    visible: boolean;
    onClose: () => void;
    lead: Lead | null;
    onUpdate: (updates: Partial<Lead>) => Promise<void>;
}

const STAGES = [
    'Lead', 'Appointment Booked', 'Qualified', 'Disqualified',
    'Not Connected', 'Deal Closed', 'DNP', 'Follow Up',
    'Call Back', 'Consultation', 'Not Interested', 'Broadcast Done',
    'Wrong Number', 'Payment Received',
];

const TEMPERATURES: { value: 'Hot' | 'Warm' | 'Cold'; color: string; bg: string; border: string }[] = [
    { value: 'Hot', color: '#ef4444', bg: '#fee2e2', border: '#fecaca' },
    { value: 'Warm', color: '#f97316', bg: '#ffedd5', border: '#fed7aa' },
    { value: 'Cold', color: '#3b82f6', bg: '#dbeafe', border: '#bfdbfe' },
];

const SOURCES = [
    'Facebook Ads', 'Google Search', 'Client Referral', 'Direct Website',
    'Instagram', 'WhatsApp', 'YouTube', 'LinkedIn', 'Organic Search', 'Other',
];

const FieldInput = ({
    label, value, onChange, placeholder, multiline = false, icon, keyboardType,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    multiline?: boolean;
    icon?: string;
    keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) => {
    const [isFocused, setIsFocused] = React.useState(false);
    return (
        <View style={field.wrap}>
            <Text style={field.label}>{label}</Text>
            <View style={[field.inputRow, multiline && { alignItems: 'flex-start' }]}>
                {icon && (
                    <MaterialIcons
                        name={icon as any}
                        size={18}
                        color={isFocused ? COLORS.brand : "#757680"}
                        style={[field.icon, multiline && { marginTop: 10 }]}
                    />
                )}
                <TextInput
                    style={[
                        field.input, 
                        icon && field.inputWithIcon, 
                        multiline && field.inputMultiline,
                        isFocused && field.inputFocused
                    ]}
                    value={value}
                    onChangeText={onChange}
                    placeholder={placeholder || label}
                    placeholderTextColor="#9ca3af"
                    multiline={multiline}
                    numberOfLines={multiline ? 4 : 1}
                    textAlignVertical={multiline ? 'top' : 'center'}
                    keyboardType={keyboardType || 'default'}
                    autoCapitalize="none"
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
        </View>
    );
};

const field = StyleSheet.create({
    wrap: { gap: 4 },
    label: { fontSize: 12, fontWeight: '500', color: '#44464f' },
    inputRow: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
    icon: { position: 'absolute', left: 10, zIndex: 1 },
    input: {
        flex: 1,
        height: 42,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        borderRadius: 10,
        paddingHorizontal: 12,
        fontSize: 14,
        color: '#1b1b1f',
        backgroundColor: '#ffffff',
    },
    inputFocused: {
        borderColor: COLORS.brand,
        borderWidth: 1.5,
    },
    inputWithIcon: { paddingLeft: 34 },
    inputMultiline: {
        height: 100,
        paddingTop: 10,
        paddingHorizontal: 12,
    },
});

export const QuickActionModal = ({ visible, onClose, lead, onUpdate }: QuickActionModalProps) => {
    const [loading, setLoading] = useState(false);

    // Basic info
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    // Pipeline
    const [stage, setStage] = useState('');
    const [status, setStatus] = useState<'Hot' | 'Warm' | 'Cold' | ''>('');
    const [source, setSource] = useState('');
    // Demographics
    const [profession, setProfession] = useState('');
    const [city, setCity] = useState('');
    // Notes
    const [notes, setNotes] = useState('');

    // Source picker
    const [showSourcePicker, setShowSourcePicker] = useState(false);
    // Stage picker
    const [showStagePicker, setShowStagePicker] = useState(false);

    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible && lead) {
            setName(lead.name || '');
            setEmail(lead.email || '');
            setPhone(lead.phone || '');
            setStage(lead.stage || '');
            setStatus((lead.status as any) || '');
            setSource(lead.source || '');
            setProfession(lead.profession || '');
            setCity(lead.city || '');
            setNotes('');
            setShowSourcePicker(false);
            setShowStagePicker(false);

            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0, useNativeDriver: true, tension: 65, friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1, duration: 200, useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, { toValue: SCREEN_HEIGHT, duration: 220, useNativeDriver: true }),
                Animated.timing(backdropAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
            ]).start();
        }
    }, [visible, lead]);

    if (!lead) return null;

    const handleSave = async () => {
        try {
            setLoading(true);
            const updates: Partial<Lead> = {};
            if (name !== lead.name) updates.name = name;
            if (email !== lead.email) updates.email = email;
            if (phone !== lead.phone) updates.phone = phone;
            if (stage !== lead.stage) updates.stage = stage;
            if (status && status !== lead.status) updates.status = status;
            if (source !== lead.source) updates.source = source;
            if (profession !== (lead.profession || '')) updates.profession = profession;
            if (city !== (lead.city || '')) updates.city = city;
            if (notes.trim()) updates.notes = notes;

            if (Object.keys(updates).length === 0) { onClose(); return; }
            await onUpdate(updates);
            onClose();
        } catch (err) {
            console.error('Failed to update:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
            </Animated.View>

            {/* Sheet — fixed height so flex:1 children work */}
            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                {/* Drag handle */}
                <View style={styles.dragHandle} />

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <MaterialIcons name="close" size={20} color="#44464f" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Edit Lead</Text>
                    <TouchableOpacity onPress={handleSave} disabled={loading}>
                        {loading
                            ? <ActivityIndicator size="small" color="#2e51c9" />
                            : <Text style={styles.saveText}>Save</Text>}
                    </TouchableOpacity>
                </View>

                {/* Scrollable form — no KAV, ScrollView handles keyboard natively on Android */}
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    bounces={false}
                >
                    {/* ── Basic Information ─────────────────────── */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeadRow}>
                            <Text style={styles.sectionTitle}>Basic Information</Text>
                            <Text style={styles.sectionSub}>Core contact details for primary communication.</Text>
                        </View>
                        <View style={styles.card}>
                            <FieldInput label="Full Name" value={name} onChange={setName} placeholder="Enter full name" />
                            <FieldInput label="Email Address" value={email} onChange={setEmail} placeholder="email@example.com" keyboardType="email-address" />
                            <FieldInput label="Phone Number" value={phone} onChange={setPhone} placeholder="+91 00000 00000" icon="phone" keyboardType="phone-pad" />
                        </View>
                    </View>

                    {/* ── Pipeline Status ────────────────────────── */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeadRow}>
                            <Text style={styles.sectionTitle}>Pipeline Status</Text>
                            <Text style={styles.sectionSub}>Update lead status to track pipeline progress.</Text>
                        </View>
                        <View style={styles.card}>
                            {/* Stage dropdown */}
                            <Text style={styles.fieldLabel}>Lead Stage</Text>
                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => setShowStagePicker(v => !v)}
                            >
                                <Text style={[styles.selectBtnText, !stage && { color: '#9ca3af' }]}>
                                    {stage || 'Select stage'}
                                </Text>
                                <MaterialIcons name={showStagePicker ? 'expand-less' : 'expand-more'} size={20} color="#757680" />
                            </TouchableOpacity>
                            {showStagePicker && (
                                <View style={styles.pickerList}>
                                    {STAGES.map(s => (
                                        <TouchableOpacity
                                            key={s}
                                            style={[styles.pickerItem, stage === s && styles.pickerItemActive]}
                                            onPress={() => { setStage(s); setShowStagePicker(false); }}
                                        >
                                            <Text style={[styles.pickerItemText, stage === s && styles.pickerItemTextActive]}>{s}</Text>
                                            {stage === s && <MaterialIcons name="check" size={14} color="#2e51c9" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            <View style={styles.divider} />

                            {/* Temperature */}
                            <Text style={styles.fieldLabel}>Temperature</Text>
                            <View style={styles.tempRow}>
                                {TEMPERATURES.map(t => (
                                    <TouchableOpacity
                                        key={t.value}
                                        style={[styles.tempBtn, { borderColor: t.border, backgroundColor: status === t.value ? t.bg : '#ffffff' }]}
                                        onPress={() => setStatus(t.value)}
                                    >
                                        <View style={[styles.tempDot, { backgroundColor: t.color }]} />
                                        <Text style={[styles.tempText, { color: status === t.value ? t.color : '#44464f', fontWeight: status === t.value ? '700' : '500' }]}>
                                            {t.value}
                                        </Text>
                                        {status === t.value && <MaterialIcons name="check" size={13} color={t.color} />}
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.divider} />

                            {/* Source picker */}
                            <Text style={styles.fieldLabel}>Source Channel</Text>
                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => setShowSourcePicker(v => !v)}
                            >
                                <Text style={styles.selectBtnText}>{source || 'Select source'}</Text>
                                <MaterialIcons name={showSourcePicker ? 'expand-less' : 'expand-more'} size={20} color="#757680" />
                            </TouchableOpacity>
                            {showSourcePicker && (
                                <View style={styles.pickerList}>
                                    {SOURCES.map(s => (
                                        <TouchableOpacity
                                            key={s}
                                            style={[styles.pickerItem, source === s && styles.pickerItemActive]}
                                            onPress={() => { setSource(s); setShowSourcePicker(false); }}
                                        >
                                            <Text style={[styles.pickerItemText, source === s && styles.pickerItemTextActive]}>{s}</Text>
                                            {source === s && <MaterialIcons name="check" size={14} color="#2e51c9" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>
                    </View>

                    {/* ── Demographics ───────────────────────────── */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeadRow}>
                            <Text style={styles.sectionTitle}>Demographics</Text>
                            <Text style={styles.sectionSub}>Ensure location is accurate for territory assignment.</Text>
                        </View>
                        <View style={styles.card}>
                            <FieldInput label="Profession" value={profession} onChange={setProfession} placeholder="e.g. Architect" icon="work" />
                            <FieldInput label="City / Territory" value={city} onChange={setCity} placeholder="e.g. Mumbai" icon="location-on" />
                        </View>
                    </View>

                    {/* ── Notes ──────────────────────────────────── */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeadRow}>
                            <Text style={styles.sectionTitle}>Add Note</Text>
                            <Text style={styles.sectionSub}>Leave a note or follow-up action for this lead.</Text>
                        </View>
                        <View style={styles.card}>
                            <FieldInput
                                label="Note"
                                value={notes}
                                onChange={setNotes}
                                placeholder="Type a note, follow-up, or observation..."
                                multiline
                            />
                        </View>
                    </View>

                    <View style={{ height: 20 }} />
                </ScrollView>

                {/* Fixed footer — always visible */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.updateBtn, loading && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading
                            ? <ActivityIndicator size="small" color="#ffffff" />
                            : (
                                <>
                                    <MaterialIcons name="check-circle" size={20} color="#8193ca" />
                                    <Text style={styles.updateBtnText}>Update Lead</Text>
                                </>
                            )}
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: SCREEN_HEIGHT * 0.93,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        flexDirection: 'column',
    },
    dragHandle: {
        width: 48, height: 5,
        borderRadius: 3,
        backgroundColor: '#c5c6d0',
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 4,
        opacity: 0.5,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
    },
    closeBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#000000' },
    saveText: { fontSize: 14, fontWeight: '700', color: '#2e51c9', paddingHorizontal: 4 },

    kav: {},
    scrollView: { flex: 1 },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'android' ? 80 : 24,
        gap: 24,
        backgroundColor: '#ffffff',
    },

    section: { gap: 10 },
    sectionHeadRow: { gap: 2 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#000000' },
    sectionSub: { fontSize: 12, color: '#44464f' },

    card: {
        backgroundColor: '#ffffff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        padding: 14,
        gap: 14,
    },

    fieldLabel: { fontSize: 12, fontWeight: '500', color: '#44464f' },

    pillScroll: { marginHorizontal: -14 },
    pillScrollContent: {
        paddingHorizontal: 14,
        gap: 8,
        flexDirection: 'row',
        paddingBottom: 4,
    },
    pill: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#e9e7ec',
        flexShrink: 0,
    },
    pillActive: { backgroundColor: '#2e51c9' },
    pillText: { fontSize: 12, fontWeight: '500', color: '#44464f' },
    pillTextActive: { color: '#ffffff', fontWeight: '600' },

    divider: { height: 1, backgroundColor: '#f0f0f0' },

    tempRow: { flexDirection: 'row', gap: 8 },
    tempBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 10,
        borderWidth: 1,
        gap: 5,
    },
    tempDot: { width: 7, height: 7, borderRadius: 4 },
    tempText: { fontSize: 13 },

    selectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 42,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        borderRadius: 10,
        paddingHorizontal: 12,
        backgroundColor: '#ffffff',
    },
    selectBtnText: { fontSize: 14, color: '#1b1b1f' },

    pickerList: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 10,
        backgroundColor: '#ffffff',
        overflow: 'hidden',
        marginTop: -6,
    },
    pickerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    pickerItemActive: { backgroundColor: '#eef2ff' },
    pickerItemText: { fontSize: 14, color: '#1b1b1f' },
    pickerItemTextActive: { color: '#2e51c9', fontWeight: '600' },

    footer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    updateBtn: {
        backgroundColor: COLORS.brand,
        borderRadius: 100,
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        elevation: 4,
        shadowColor: COLORS.brand,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
    },
    updateBtnText: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
});
