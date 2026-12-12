import { COLORS } from '../constants/theme';
import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    ScrollView,
    TextInput,
    KeyboardAvoidingView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AddLeadModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (leadData: any) => void;
}

const STAGES = [
    'Lead', 'Appointment Booked', 'Qualified', 'Disqualified',
    'Not Connected', 'Deal Closed', 'DNP', 'Follow Up',
    'Call Back', 'Consultation', 'Not Interested',
    'Broadcast Done', 'Wrong Number', 'Payment Received'
];

export const AddLeadModal = ({ visible, onClose, onSubmit }: AddLeadModalProps) => {
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [city, setCity] = useState('');
    const [profession, setProfession] = useState('');
    const [source, setSource] = useState('');
    const [stage, setStage] = useState('Lead');
    const [status, setStatus] = useState<'Hot' | 'Warm' | 'Cold'>('Warm');
    const [notes, setNotes] = useState('');
    const [showStagePicker, setShowStagePicker] = useState(false);
    const [showStatusPicker, setShowStatusPicker] = useState(false);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
            setShowStagePicker(false);
            setShowStatusPicker(false);
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 220,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleSubmit = () => {
        if (!name.trim()) {
            alert('Full Name is required');
            return;
        }
        if (!phone.trim()) {
            alert('Phone Number is required');
            return;
        }
        onSubmit({
            name, email, phone, company, city, profession, source, stage, status, notes,
        } as any);
        // Reset form
        setName(''); setEmail(''); setPhone(''); setCompany('');
        setCity(''); setProfession(''); setSource(''); setStage('Lead'); setStatus('Warm'); setNotes('');
        onClose();
    };

    const handleClose = () => {
        onClose();
    };

    const renderInput = (
        label: string,
        value: string,
        onChangeText: (text: string) => void,
        placeholder: string,
        icon: string,
        keyboardType: any = 'default'
    ) => (
        <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{label}</Text>
            <View style={[styles.inputWrapper, focusedInput === label && styles.inputWrapperFocused]}>
                <MaterialIcons name={icon} size={20} color={focusedInput === label ? COLORS.brand : "#757680"} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor="#9ca3af"
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                    onFocus={() => setFocusedInput(label)}
                    onBlur={() => setFocusedInput(null)}
                />
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={handleClose} activeOpacity={1} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                {/* Header (Sticky) */}
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>Add New Lead</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Scrollable Content */}
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.formContainer}>
                        {renderInput('Full Name *', name, setName, 'John Doe', 'person')}
                        {renderInput('Email Address', email, setEmail, 'john@company.com', 'email', 'email-address')}
                        {renderInput('Phone Number *', phone, setPhone, '+1 234 567 8900', 'phone', 'phone-pad')}
                        {renderInput('Company', company, setCompany, 'Acme Corp', 'business')}
                        {renderInput('City', city, setCity, 'Mumbai, Delhi, etc.', 'location-city')}
                        {renderInput('Profession/Title', profession, setProfession, 'Software Engineer, Sales Specialist, etc.', 'work')}
                        {renderInput('Lead Source', source, setSource, 'Website, Referral, etc.', 'group')}

                        {/* Dropdown for Stage */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Initial Stage</Text>
                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => { setShowStagePicker(v => !v); setShowStatusPicker(false); }}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.selectBtnText}>{stage}</Text>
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
                                            {stage === s && <MaterialIcons name="check" size={14} color={COLORS.brand} />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Dropdown for Status */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Lead Status (Temperature)</Text>
                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => { setShowStatusPicker(v => !v); setShowStagePicker(false); }}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.selectBtnText}>{status}</Text>
                                <MaterialIcons name={showStatusPicker ? 'expand-less' : 'expand-more'} size={20} color="#757680" />
                            </TouchableOpacity>
                            {showStatusPicker && (
                                <View style={styles.pickerList}>
                                    {['Hot', 'Warm', 'Cold'].map(s => (
                                        <TouchableOpacity
                                            key={s}
                                            style={[styles.pickerItem, status === s && styles.pickerItemActive]}
                                            onPress={() => { setStatus(s as any); setShowStatusPicker(false); }}
                                        >
                                            <Text style={[styles.pickerItemText, status === s && styles.pickerItemTextActive]}>{s}</Text>
                                            {status === s && <MaterialIcons name="check" size={14} color={COLORS.brand} />}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Notes Textarea */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Notes</Text>
                            <View style={[styles.inputWrapper, styles.textAreaWrapper, focusedInput === 'Notes' && styles.inputWrapperFocused]}>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Additional notes about this lead..."
                                    placeholderTextColor="#9ca3af"
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                    onFocus={() => setFocusedInput('Notes')}
                                    onBlur={() => setFocusedInput(null)}
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>

                {/* Sticky Footer */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} activeOpacity={0.7}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
                        <Text style={styles.submitBtnText}>Add Lead</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '90%',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        flexDirection: 'column',
    },
    headerContainer: {
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
    },
    dragHandle: {
        width: 48,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0',
        marginBottom: 16,
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    scrollView: {
        flexGrow: 0,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: Platform.OS === 'android' ? 140 : 60,
    },
    formContainer: {
        gap: 20,
    },
    inputGroup: {
        gap: 8,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#44464f',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#c5c6d0', // outline-variant
        borderRadius: 12,
        paddingHorizontal: 12,
        backgroundColor: '#ffffff',
    },
    inputWrapperFocused: {
        borderColor: COLORS.brand,
        borderWidth: 1.5,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: '#1b1b1f',
        paddingVertical: 12,
    },
    textAreaWrapper: {
        height: 100,
        alignItems: 'flex-start',
        paddingVertical: 12,
    },
    textArea: {
        height: '100%',
        paddingVertical: 0,
    },

    // --- Dropdown Picker ---
    selectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        backgroundColor: '#ffffff',
    },
    selectBtnText: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    pickerList: {
        marginTop: 8,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e3e2e6',
        overflow: 'hidden',
    },
    pickerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f2f0f5',
    },
    pickerItemActive: {
        backgroundColor: COLORS.brandOverlay,
    },
    pickerItemText: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    pickerItemTextActive: {
        color: COLORS.brand,
        fontWeight: '600',
    },

    // --- Sticky Footer ---
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6',
        gap: 16,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    cancelBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    submitBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    submitBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff',
    },
});
