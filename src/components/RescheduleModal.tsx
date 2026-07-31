import React, { useMemo, useState } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

interface RescheduleModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: (date: string, time: string) => Promise<void>;
}

const DAYS_AHEAD = 14;
const SLOT_START_HOUR = 9;
const SLOT_END_HOUR = 18;
const SLOT_INTERVAL_MINUTES = 30;

const pad = (n: number) => n.toString().padStart(2, '0');

const buildDateOptions = () => {
    const options: { key: string; label: string; dayLabel: string }[] = [];
    const today = new Date();
    for (let i = 0; i < DAYS_AHEAD; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        options.push({
            key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
            label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
            dayLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
        });
    }
    return options;
};

const buildTimeSlots = () => {
    const slots: string[] = [];
    for (let h = SLOT_START_HOUR; h < SLOT_END_HOUR; h++) {
        for (let m = 0; m < 60; m += SLOT_INTERVAL_MINUTES) {
            slots.push(`${pad(h)}:${pad(m)}`);
        }
    }
    return slots;
};

const formatSlotLabel = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${pad(m)} ${period}`;
};

export const RescheduleModal = ({ visible, onClose, onConfirm }: RescheduleModalProps) => {
    const dateOptions = useMemo(buildDateOptions, []);
    const timeSlots = useMemo(buildTimeSlots, []);
    const [selectedDate, setSelectedDate] = useState(dateOptions[0]?.key);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const handleConfirm = async () => {
        if (!selectedDate || !selectedTime) return;
        try {
            setSaving(true);
            await onConfirm(selectedDate, selectedTime);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Reschedule Meeting</Text>
                        <TouchableOpacity onPress={onClose} disabled={saving}>
                            <MaterialIcons name="close" size={22} color={COLORS.slate[500]} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.label}>Select Date</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
                        {dateOptions.map(opt => (
                            <TouchableOpacity
                                key={opt.key}
                                style={[styles.dateChip, selectedDate === opt.key && styles.dateChipActive]}
                                onPress={() => setSelectedDate(opt.key)}
                                disabled={saving}
                            >
                                <Text style={[styles.dateChipDay, selectedDate === opt.key && styles.dateChipTextActive]}>
                                    {opt.dayLabel}
                                </Text>
                                <Text style={[styles.dateChipLabel, selectedDate === opt.key && styles.dateChipTextActive]}>
                                    {opt.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={styles.label}>Select Time</Text>
                    <ScrollView style={styles.timeGridScroll} contentContainerStyle={styles.timeGrid}>
                        {timeSlots.map(slot => (
                            <TouchableOpacity
                                key={slot}
                                style={[styles.timeSlot, selectedTime === slot && styles.timeSlotActive]}
                                onPress={() => setSelectedTime(slot)}
                                disabled={saving}
                            >
                                <Text style={[styles.timeSlotText, selectedTime === slot && styles.dateChipTextActive]}>
                                    {formatSlotLabel(slot)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <TouchableOpacity
                        style={[styles.confirmBtn, (!selectedTime || saving) && styles.confirmBtnDisabled]}
                        onPress={handleConfirm}
                        disabled={!selectedTime || saving}
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color={COLORS.white} />
                        ) : (
                            <Text style={styles.confirmText}>Confirm New Time</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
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
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        padding: SPACING.lg,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    label: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: SPACING.sm,
    },
    dateRow: {
        marginBottom: SPACING.lg,
    },
    dateChip: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 64,
        paddingVertical: SPACING.sm,
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        marginRight: SPACING.sm,
    },
    dateChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    dateChipDay: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        marginBottom: 2,
    },
    dateChipLabel: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[800],
    },
    dateChipTextActive: {
        color: COLORS.white,
    },
    timeGridScroll: {
        maxHeight: 220,
        marginBottom: SPACING.lg,
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    timeSlot: {
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    timeSlotActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    timeSlotText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[700],
    },
    confirmBtn: {
        height: 52,
        borderRadius: BORDER_RADIUS.lg,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmBtnDisabled: {
        opacity: 0.5,
    },
    confirmText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
