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

interface QuickActionModalProps {
    visible: boolean;
    onClose: () => void;
    lead: Lead | null;
    onUpdate: (updates: Partial<Lead>) => Promise<void>;
}

export const QuickActionModal = ({ visible, onClose, lead, onUpdate }: QuickActionModalProps) => {
    const [loading, setLoading] = useState(false);
    const [accordion, setAccordion] = useState<'status' | 'stage' | 'notes' | null>(null);

    // Form State
    const [status, setStatus] = useState('');
    const [stage, setStage] = useState('');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (visible && lead) {
            setAccordion(null);
            setStatus(lead.status || '');
            setStage(lead.stage || '');
            setNotes('');
        }
    }, [visible, lead]);

    if (!lead) return null;

    const handleSave = async () => {
        try {
            setLoading(true);

            // Construct updates
            const updates: Partial<Lead> = {};
            if (status && status !== lead.status) updates.status = status as any;
            if (stage && stage !== lead.stage) updates.stage = stage;
            if (notes.trim()) updates.notes = notes;

            // If no changes, just close
            if (Object.keys(updates).length === 0) {
                onClose();
                return;
            }

            // Send only updates now that backend handles 'sometimes|nullable'
            await onUpdate(updates);
            onClose();
        } catch (error) {
            console.error('Failed to update:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatusOption = ({ value, color, label }: { value: string, color: string, label: string }) => (
        <TouchableOpacity
            style={[
                styles.optionBtn,
                status === value && { backgroundColor: `${color}20`, borderColor: color }
            ]}
            onPress={() => setStatus(value)}
            disabled={loading}
        >
            <View style={[styles.statusDot, { backgroundColor: color }]} />
            <Text style={[
                styles.optionText,
                status === value && { color: color, fontWeight: '700' }
            ]}>{label}</Text>
            {status === value && <MaterialIcons name="check" size={16} color={color} />}
        </TouchableOpacity>
    );

    const StageOption = ({ value, label }: { value: string, label: string }) => (
        <TouchableOpacity
            style={[
                styles.optionBtn,
                stage === value && { backgroundColor: `${COLORS.primary}10`, borderColor: COLORS.primary }
            ]}
            onPress={() => setStage(value)}
            disabled={loading}
        >
            <Text style={[
                styles.optionText,
                stage === value && { color: COLORS.primary, fontWeight: '700' }
            ]}>{label}</Text>
            {stage === value && <MaterialIcons name="check" size={16} color={COLORS.primary} />}
        </TouchableOpacity>
    );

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
                                <Text style={styles.title}>Quick Update</Text>
                                <Text style={styles.subtitle}>{lead.name}</Text>
                            </View>
                            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                                <MaterialIcons name="close" size={20} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {loading && (
                            <View style={styles.loadingOverlay}>
                                <ActivityIndicator color={COLORS.primary} />
                            </View>
                        )}

                        <ScrollView style={styles.scrollContent}>
                            {/* Status Section */}
                            <View style={styles.section}>
                                <TouchableOpacity
                                    style={styles.sectionHeader}
                                    onPress={() => setAccordion(accordion === 'status' ? null : 'status')}
                                >
                                    <View style={styles.sectionTitleRow}>
                                        <MaterialIcons name="thermostat" size={20} color="#F59E0B" />
                                        <Text style={styles.sectionTitle}>Temperature</Text>
                                    </View>
                                    <View style={styles.currentValueBadge}>
                                        <Text style={styles.currentValueText}>{status}</Text>
                                        <MaterialIcons
                                            name={accordion === 'status' ? "expand-less" : "expand-more"}
                                            size={20}
                                            color={COLORS.muted}
                                        />
                                    </View>
                                </TouchableOpacity>

                                {accordion === 'status' && (
                                    <View style={styles.optionsGrid}>
                                        <StatusOption value="Hot" color="#EF4444" label="Hot" />
                                        <StatusOption value="Warm" color="#F97316" label="Warm" />
                                        <StatusOption value="Cold" color="#3B82F6" label="Cold" />
                                    </View>
                                )}
                            </View>

                            {/* Stage Section */}
                            <View style={styles.section}>
                                <TouchableOpacity
                                    style={styles.sectionHeader}
                                    onPress={() => setAccordion(accordion === 'stage' ? null : 'stage')}
                                >
                                    <View style={styles.sectionTitleRow}>
                                        <MaterialIcons name="flag" size={20} color={COLORS.primary} />
                                        <Text style={styles.sectionTitle}>Stage</Text>
                                    </View>
                                    <View style={styles.currentValueBadge}>
                                        <Text style={styles.currentValueText}>{stage}</Text>
                                        <MaterialIcons
                                            name={accordion === 'stage' ? "expand-less" : "expand-more"}
                                            size={20}
                                            color={COLORS.muted}
                                        />
                                    </View>
                                </TouchableOpacity>

                                {accordion === 'stage' && (
                                    <View style={styles.optionsList}>
                                        <StageOption value="Lead" label="Lead" />
                                        <StageOption value="Appointment Booked" label="Appointment Booked" />
                                        <StageOption value="Qualified" label="Qualified" />
                                        <StageOption value="Disqualified" label="Disqualified" />
                                        <StageOption value="Not Connected" label="Not Connected" />
                                        <StageOption value="Deal Closed" label="Deal Closed" />
                                        <StageOption value="DNP" label="DNP" />
                                        <StageOption value="Follow Up" label="Follow Up" />
                                        <StageOption value="Call Back" label="Call Back" />
                                        <StageOption value="Consultation" label="Consultation" />
                                        <StageOption value="Not Interested" label="Not Interested" />
                                        <StageOption value="Broadcast Done" label="Broadcast Done" />
                                        <StageOption value="Wrong Number" label="Wrong Number" />
                                        <StageOption value="Payment Received" label="Payment Received" />
                                    </View>
                                )}
                            </View>

                            {/* Note Section */}
                            <View style={styles.section}>
                                <TouchableOpacity
                                    style={styles.sectionHeader}
                                    onPress={() => setAccordion(accordion === 'notes' ? null : 'notes')}
                                >
                                    <View style={styles.sectionTitleRow}>
                                        <MaterialIcons name="note-add" size={20} color={COLORS.success} />
                                        <Text style={styles.sectionTitle}>Add Note</Text>
                                    </View>
                                    <MaterialIcons
                                        name={accordion === 'notes' ? "expand-less" : "expand-more"}
                                        size={20}
                                        color={COLORS.muted}
                                    />
                                </TouchableOpacity>

                                {accordion === 'notes' && (
                                    <View style={styles.noteContainer}>
                                        <TextInput
                                            style={styles.noteInput}
                                            placeholder="Type your note here..."
                                            placeholderTextColor={COLORS.muted}
                                            multiline
                                            numberOfLines={3}
                                            value={notes}
                                            onChangeText={setNotes}
                                        />
                                        <TouchableOpacity
                                            style={[styles.saveNoteBtn, !notes.trim() && styles.disabledBtn]}
                                            onPress={() => setAccordion(null)}
                                            disabled={!notes.trim()}
                                        >
                                            <Text style={styles.saveNoteText}>Done</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        </ScrollView>

                        {/* Footer Actions */}
                        <View style={styles.footer}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={loading}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
                                {loading ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={styles.saveBtnText}>Save Changes</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </KeyboardAvoidingView>
            </TouchableOpacity >
        </Modal >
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
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    scrollContent: {
        padding: SPACING.lg,
    },
    section: {
        marginBottom: SPACING.md,
        backgroundColor: '#F8FAFC',
        borderRadius: BORDER_RADIUS.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    currentValueBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    currentValueText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontWeight: '600',
    },
    optionsGrid: {
        flexDirection: 'row',
        gap: 8,
        padding: SPACING.md,
        paddingTop: 0,
    },
    optionsList: {
        padding: SPACING.md,
        paddingTop: 0,
        gap: 8,
    },
    optionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 6,
        backgroundColor: COLORS.white,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    optionText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontWeight: '600',
    },
    noteContainer: {
        padding: SPACING.md,
        paddingTop: 0,
    },
    noteInput: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
        minHeight: 80,
        textAlignVertical: 'top',
        fontSize: 14,
        color: COLORS.text,
    },
    saveNoteBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 10,
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        marginTop: 12,
    },
    disabledBtn: {
        backgroundColor: COLORS.border,
    },
    saveNoteText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 14,
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        gap: SPACING.md,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelBtnText: {
        fontWeight: '700',
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    saveBtn: {
        flex: 1,
        backgroundColor: COLORS.primary,
        paddingVertical: 12,
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveBtnText: {
        fontWeight: '700',
        color: COLORS.white,
        fontSize: 14,
    },
    dealValueSection: {
        padding: SPACING.md,
        paddingTop: 0,
        backgroundColor: '#ECFDF5',
        borderTopWidth: 1,
        borderTopColor: '#DEF2E9',
    },
    dealValueLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#065F46',
        marginBottom: 8,
    },
    dealValueInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#A7F3D0',
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.sm,
        height: 48,
    },
    dealValueInput: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginLeft: 4,
    },
});
