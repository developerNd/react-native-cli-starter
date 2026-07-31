import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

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
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [city, setCity] = useState('');
    const [profession, setProfession] = useState('');
    const [source, setSource] = useState('');
    const [stage, setStage] = useState('Lead');
    const [notes, setNotes] = useState('');

    const handleSubmit = () => {
        onSubmit({
            name,
            email,
            phone,
            company,
            city,
            profession,
            source,
            stage,
            notes,
        });
        // Reset form
        setName('');
        setEmail('');
        setPhone('');
        setCompany('');
        setCity('');
        setProfession('');
        setSource('');
        setStage('Lead');
        setNotes('');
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
            <View style={styles.inputWrapper}>
                <MaterialIcons name={icon} size={20} color={COLORS.slate[400]} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.slate[400]}
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                />
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <View style={styles.headerIcon}>
                                <MaterialIcons name="person-add" size={24} color={COLORS.primary} />
                            </View>
                            <Text style={styles.headerTitle}>Add New Lead</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Form */}
                    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                        {renderInput('Full Name', name, setName, 'John Doe', 'person')}
                        {renderInput('Email Address', email, setEmail, 'john@company.com', 'email', 'email-address')}
                        {renderInput('Phone Number', phone, setPhone, '+1 234 567 8900', 'phone', 'phone-pad')}
                        {renderInput('Company', company, setCompany, 'Acme Corp', 'business')}
                        {renderInput('City', city, setCity, 'Mumbai, Delhi, etc.', 'location-city')}
                        {renderInput('Profession/Title', profession, setProfession, 'Software Engineer, Sales Specialist, etc.', 'work')}
                        {renderInput('Lead Source', source, setSource, 'Website, Referral, etc.', 'source')}

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Initial Stage</Text>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.stagePicker}
                            >
                                {STAGES.map((s) => (
                                    <TouchableOpacity
                                        key={s}
                                        style={[
                                            styles.stageChip,
                                            stage === s && styles.stageChipActive
                                        ]}
                                        onPress={() => setStage(s)}
                                    >
                                        <Text style={[
                                            styles.stageChipText,
                                            stage === s && styles.stageChipTextActive
                                        ]}>{s}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Notes</Text>
                            <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Additional notes about this lead..."
                                    placeholderTextColor={COLORS.slate[400]}
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                />
                            </View>
                        </View>
                    </ScrollView>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                            <MaterialIcons name="check" size={20} color={COLORS.white} />
                            <Text style={styles.submitText}>Add Lead</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        maxHeight: '90%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.xl,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: `${COLORS.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollView: {
        padding: SPACING.xl,
    },
    inputGroup: {
        marginBottom: SPACING.lg,
    },
    inputLabel: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: BORDER_RADIUS.lg,
        paddingHorizontal: SPACING.md,
        height: 52,
        borderWidth: 2,
        borderColor: 'transparent',
        gap: SPACING.sm,
    },
    textAreaWrapper: {
        height: 120,
        alignItems: 'flex-start',
        paddingVertical: SPACING.md,
    },
    input: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.text,
    },
    textArea: {
        height: '100%',
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.xl,
        gap: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    cancelButton: {
        flex: 1,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    cancelText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    submitButton: {
        flex: 2,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: SPACING.sm,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    submitText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
    stagePicker: {
        gap: SPACING.sm,
        paddingBottom: SPACING.xs,
    },
    stageChip: {
        paddingHorizontal: SPACING.lg,
        paddingVertical: 10,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    stageChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    stageChipText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    stageChipTextActive: {
        color: COLORS.white,
    },
});
