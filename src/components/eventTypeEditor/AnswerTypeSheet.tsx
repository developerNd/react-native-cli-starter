import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { QuestionType } from '../../lib/api';

export const ANSWER_TYPES: { value: QuestionType; label: string; icon: string }[] = [
    { value: 'text', label: 'One-line', icon: 'form-textbox' },
    { value: 'textarea', label: 'Multiple lines', icon: 'text' },
    { value: 'radio', label: 'Radio buttons', icon: 'radiobox-marked' },
    { value: 'checkbox', label: 'Checkboxes', icon: 'checkbox-marked-outline' },
    { value: 'dropdown', label: 'Dropdown', icon: 'chevron-down' },
    { value: 'phone', label: 'Phone number', icon: 'phone-outline' },
    { value: 'email', label: 'Email', icon: 'email-outline' },
    { value: 'date', label: 'Date', icon: 'calendar-outline' },
    { value: 'time', label: 'Time', icon: 'clock-outline' },
];

interface AnswerTypeSheetProps {
    visible: boolean;
    selected: QuestionType;
    onSelect: (type: QuestionType) => void;
    onClose: () => void;
}

export const AnswerTypeSheet = ({ visible, selected, onSelect, onClose }: AnswerTypeSheetProps) => {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />
                    <Text style={styles.title}>Select an answer type</Text>
                    <ScrollView style={styles.list}>
                        {ANSWER_TYPES.map(t => (
                            <TouchableOpacity
                                key={t.value}
                                style={styles.row}
                                onPress={() => { onSelect(t.value); onClose(); }}
                            >
                                <MaterialCommunityIcons
                                    name={t.icon}
                                    size={22}
                                    color={selected === t.value ? COLORS.primary : COLORS.slate[600]}
                                    style={styles.rowIcon}
                                />
                                <Text style={[styles.rowLabel, selected === t.value && styles.rowLabelActive]}>{t.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xl,
        maxHeight: '75%',
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.slate[200],
        alignSelf: 'center',
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.sm,
    },
    list: {
        maxHeight: 420,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    rowIcon: {
        width: 34,
    },
    rowLabel: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    rowLabelActive: {
        color: COLORS.primary,
    },
});
