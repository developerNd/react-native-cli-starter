import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventTypeScheduling } from '../../lib/api';

interface DateRangeSheetProps {
    visible: boolean;
    scheduling: EventTypeScheduling;
    onChange: (updates: Partial<EventTypeScheduling>) => void;
    onClose: () => void;
}

const InlineNumberField = ({ value, onChangeValue }: { value: number; onChangeValue: (n: number) => void }) => (
    <TextInput
        style={styles.chipInput}
        value={String(value ?? 0)}
        onChangeText={v => onChangeValue(parseInt(v, 10) || 0)}
        keyboardType="number-pad"
    />
);

export const DateRangeSheet = ({ visible, scheduling, onChange, onClose }: DateRangeSheetProps) => {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>Date range</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.saveLink}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.body}>
                        <Text style={styles.sectionLabel}>How far in advance can a meeting be booked?</Text>
                        <View style={styles.inlineRow}>
                            <InlineNumberField value={scheduling.dateRange} onChangeValue={dateRange => onChange({ dateRange })} />
                            <Text style={styles.inlineText}>rolling days into the future</Text>
                        </View>
                        <Text style={styles.helperText}>
                            Only "rolling days" is supported — a fixed date range or unlimited booking window aren't available yet.
                        </Text>

                        <Text style={[styles.sectionLabel, { marginTop: SPACING.xl }]}>
                            Minimum notice before a meeting can be booked
                        </Text>
                        <View style={styles.inlineRow}>
                            <InlineNumberField value={scheduling.minimumNotice} onChangeValue={minimumNotice => onChange({ minimumNotice })} />
                            <Text style={styles.inlineText}>hours before meeting start</Text>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    sheet: {
        flex: 1,
        paddingTop: SPACING.xl,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    topTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    saveLink: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    body: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
    },
    sectionLabel: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[900],
        marginBottom: SPACING.md,
    },
    inlineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flexWrap: 'wrap',
    },
    chipInput: {
        width: 64,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.primary,
        paddingVertical: 6,
        textAlign: 'center',
    },
    inlineText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[700],
    },
    helperText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        marginTop: SPACING.sm,
        lineHeight: 18,
    },
});
