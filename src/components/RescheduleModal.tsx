import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Animated,
    Dimensions,
    Platform
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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

    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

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

    const handleConfirm = async () => {
        if (!selectedDate || !selectedTime) return;
        try {
            setSaving(true);
            await onConfirm(selectedDate, selectedTime);
            onClose();
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} disabled={saving} />
            </Animated.View>

            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <View style={styles.headerTitleWrap}>
                            <View style={styles.headerTitleIcon}>
                                <MaterialIcons name="event" size={20} color={COLORS.brand} />
                            </View>
                            <Text style={styles.headerTitle}>Reschedule Meeting</Text>
                        </View>
                        <TouchableOpacity style={styles.closeBtn} onPress={onClose} disabled={saving}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.content}>
                    <Text style={styles.label}>Select Date</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
                        {dateOptions.map(opt => (
                            <TouchableOpacity
                                key={opt.key}
                                style={[styles.dateChip, selectedDate === opt.key && styles.dateChipActive]}
                                onPress={() => setSelectedDate(opt.key)}
                                disabled={saving}
                                activeOpacity={0.7}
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
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.timeSlotText, selectedTime === slot && styles.dateChipTextActive]}>
                                    {formatSlotLabel(slot)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={saving} activeOpacity={0.7}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.confirmBtn, (!selectedTime || saving) && styles.confirmBtnDisabled]}
                        onPress={handleConfirm}
                        disabled={!selectedTime || saving}
                        activeOpacity={0.85}
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color="#ffffff" />
                        ) : (
                            <>
                                <MaterialIcons name="check" size={20} color="#ffffff" />
                                <Text style={styles.confirmText}>Confirm New Time</Text>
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
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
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
    headerTitleWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerTitleIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: COLORS.brandOverlay,
        justifyContent: 'center',
        alignItems: 'center',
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
    content: {
        padding: 24,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: '#44464f',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 12,
    },
    dateRow: {
        marginBottom: 24,
    },
    dateChip: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 72,
        paddingVertical: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        backgroundColor: '#ffffff',
        marginRight: 12,
    },
    dateChipActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
    },
    dateChipDay: {
        fontSize: 12,
        color: '#44464f',
        marginBottom: 4,
    },
    dateChipLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    dateChipTextActive: {
        color: '#ffffff',
    },
    timeGridScroll: {
        maxHeight: 220,
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    timeSlot: {
        width: '30%',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        backgroundColor: '#ffffff',
        alignItems: 'center',
    },
    timeSlotActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
    },
    timeSlotText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6',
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
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    confirmBtn: {
        flex: 1.5,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        backgroundColor: COLORS.brand,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    confirmBtnDisabled: {
        backgroundColor: '#e3e2e6',
    },
    confirmText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '600',
    },
});
