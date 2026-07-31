import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventType, EventTypeScheduling } from '../../lib/api';
import { OptionPickerSheet, PickerOption } from './OptionPickerSheet';

const TIMEFRAMES: { key: NonNullable<EventType['invitee_booking_limit_timeframe']>; label: string }[] = [
    { key: 'ACTIVE', label: 'While Active' },
    { key: 'PER_DAY', label: 'Per Day' },
    { key: 'PER_WEEK', label: 'Per Week' },
    { key: 'PER_MONTH', label: 'Per Month' },
];

const BUFFER_OPTIONS: PickerOption[] = [0, 5, 10, 15, 20, 30, 45, 60].map(m => ({ key: String(m), label: m === 0 ? 'None' : `${m} minutes` }));
const INCREMENT_OPTIONS: PickerOption[] = [5, 10, 15, 20, 30, 45, 60].map(m => ({ key: String(m), label: `${m} minutes` }));
const CAP_OPTIONS: PickerOption[] = [0, 1, 2, 3, 5, 10].map(n => ({ key: String(n), label: n === 0 ? 'No limit' : `${n} booking${n > 1 ? 's' : ''}` }));
const TIMEFRAME_OPTIONS: PickerOption[] = TIMEFRAMES.map(t => ({ key: t.key, label: t.label }));

type Picker = 'before' | 'after' | 'increment' | 'cap' | 'timeframe' | null;

interface LimitsSheetProps {
    visible: boolean;
    scheduling: EventTypeScheduling;
    draft: Partial<EventType>;
    onChangeScheduling: (updates: Partial<EventTypeScheduling>) => void;
    onChangeDraft: (updates: Partial<EventType>) => void;
    onClose: () => void;
}

const Section = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
        {children}
    </View>
);

const ValueRow = ({ label, value, onPress, onClear }: { label: string; value: string; onPress: () => void; onClear?: () => void }) => (
    <View style={styles.row}>
        <Text style={styles.rowLabel}>{label}</Text>
        <View style={styles.rowRight}>
            <TouchableOpacity onPress={onPress}>
                <Text style={styles.rowValue}>{value}</Text>
            </TouchableOpacity>
            {!!onClear && (
                <TouchableOpacity onPress={onClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={styles.clearBtn}>
                    <MaterialCommunityIcons name="close" size={20} color={COLORS.danger} />
                </TouchableOpacity>
            )}
        </View>
    </View>
);

export const LimitsSheet = ({ visible, scheduling, draft, onChangeScheduling, onChangeDraft, onClose }: LimitsSheetProps) => {
    const [picker, setPicker] = useState<Picker>(null);
    const [maxMeetingsVisible, setMaxMeetingsVisible] = useState(false);

    const pickerConfig: Record<Exclude<Picker, null>, { title: string; options: PickerOption[]; selectedKey: string; onSelect: (key: string) => void }> = {
        before: {
            title: 'Before event',
            options: BUFFER_OPTIONS,
            selectedKey: String(scheduling.bufferBefore || 0),
            onSelect: key => onChangeScheduling({ bufferBefore: parseInt(key, 10) }),
        },
        after: {
            title: 'After event',
            options: BUFFER_OPTIONS,
            selectedKey: String(scheduling.bufferAfter || 0),
            onSelect: key => onChangeScheduling({ bufferAfter: parseInt(key, 10) }),
        },
        increment: {
            title: 'Show in increments of',
            options: INCREMENT_OPTIONS,
            selectedKey: String(draft.slot_interval || draft.duration || 30),
            onSelect: key => onChangeDraft({ slot_interval: parseInt(key, 10) }),
        },
        cap: {
            title: 'Bookings per invitee',
            options: CAP_OPTIONS,
            selectedKey: String(draft.max_bookings_per_invitee || 0),
            onSelect: key => onChangeDraft({ max_bookings_per_invitee: parseInt(key, 10) || null }),
        },
        timeframe: {
            title: 'Invitee limit timeframe',
            options: TIMEFRAME_OPTIONS,
            selectedKey: draft.invitee_booking_limit_timeframe || 'ACTIVE',
            onSelect: key => onChangeDraft({ invitee_booking_limit_timeframe: key as EventType['invitee_booking_limit_timeframe'] }),
        },
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>Limits and buffers</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.saveLink}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.body}>
                        <Section title="Buffer times" subtitle="Add buffer time before or after booked events.">
                            <ValueRow
                                label="Before event"
                                value={`${scheduling.bufferBefore || 0} minutes`}
                                onPress={() => setPicker('before')}
                                onClear={() => onChangeScheduling({ bufferBefore: 0 })}
                            />
                            <ValueRow
                                label="After event"
                                value={`${scheduling.bufferAfter || 0} minutes`}
                                onPress={() => setPicker('after')}
                                onClear={() => onChangeScheduling({ bufferAfter: 0 })}
                            />
                        </Section>

                        <Section title="Max meetings" subtitle="Set the maximum events allowed per day or week">
                            <TouchableOpacity style={styles.setLimitBtn} onPress={() => setMaxMeetingsVisible(true)}>
                                <Text style={styles.setLimitText}>
                                    {(scheduling.dailyLimit || scheduling.weeklyLimit) ? 'Edit limit' : 'Set limit'}
                                </Text>
                            </TouchableOpacity>
                        </Section>

                        <Section title="Start time increments" subtitle="Set the frequency of available time slots for invitees">
                            <ValueRow
                                label="Show in increments of"
                                value={`${draft.slot_interval || draft.duration || 30} minutes`}
                                onPress={() => setPicker('increment')}
                            />
                        </Section>

                        <Text style={styles.movedNotice}>
                            Time zone, minimum notice, and booking window have moved to the Availability screen.
                        </Text>

                        <Section title="Bookings per invitee" subtitle="Limit how many times the same invitee can book">
                            <ValueRow
                                label="Max bookings"
                                value={draft.max_bookings_per_invitee ? String(draft.max_bookings_per_invitee) : 'No limit'}
                                onPress={() => setPicker('cap')}
                            />
                            <ValueRow
                                label="Timeframe"
                                value={TIMEFRAMES.find(t => t.key === draft.invitee_booking_limit_timeframe)?.label || 'While Active'}
                                onPress={() => setPicker('timeframe')}
                            />
                        </Section>
                    </ScrollView>
                </View>
            </View>

            {picker && (
                <OptionPickerSheet
                    visible={!!picker}
                    title={pickerConfig[picker].title}
                    options={pickerConfig[picker].options}
                    selectedKey={pickerConfig[picker].selectedKey}
                    onSelect={pickerConfig[picker].onSelect}
                    onClose={() => setPicker(null)}
                />
            )}

            <MaxMeetingsSheet
                visible={maxMeetingsVisible}
                dailyLimit={scheduling.dailyLimit || 0}
                weeklyLimit={scheduling.weeklyLimit || 0}
                onSave={(dailyLimit, weeklyLimit) => {
                    onChangeScheduling({ dailyLimit, weeklyLimit });
                    setMaxMeetingsVisible(false);
                }}
                onClose={() => setMaxMeetingsVisible(false)}
            />
        </Modal>
    );
};

const MaxMeetingsSheet = ({
    visible, dailyLimit, weeklyLimit, onSave, onClose,
}: { visible: boolean; dailyLimit: number; weeklyLimit: number; onSave: (daily: number, weekly: number) => void; onClose: () => void }) => {
    const [daily, setDaily] = useState(String(dailyLimit || ''));
    const [weekly, setWeekly] = useState(String(weeklyLimit || ''));

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay2} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.smallSheet}>
                    <View style={styles.handle} />
                    <Text style={styles.smallTitle}>Set limit</Text>

                    <Text style={styles.smallLabel}>Max per day</Text>
                    <TextInput
                        style={styles.smallInput}
                        value={daily}
                        onChangeText={setDaily}
                        placeholder="No limit"
                        placeholderTextColor={COLORS.slate[400]}
                        keyboardType="number-pad"
                    />

                    <Text style={styles.smallLabel}>Max per week</Text>
                    <TextInput
                        style={styles.smallInput}
                        value={weekly}
                        onChangeText={setWeekly}
                        placeholder="No limit"
                        placeholderTextColor={COLORS.slate[400]}
                        keyboardType="number-pad"
                    />

                    <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={() => onSave(parseInt(daily, 10) || 0, parseInt(weekly, 10) || 0)}
                    >
                        <Text style={styles.saveBtnText}>Save</Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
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
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    section: {
        paddingTop: SPACING.lg,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[700],
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[500],
        marginBottom: SPACING.sm,
        lineHeight: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    rowLabel: {
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
        flex: 1,
    },
    rowRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowValue: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    clearBtn: {
        marginLeft: SPACING.sm,
    },
    setLimitBtn: {
        alignSelf: 'flex-start',
        backgroundColor: COLORS.primaryLight,
        borderRadius: BORDER_RADIUS.full,
        paddingHorizontal: SPACING.lg,
        height: 46,
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },
    setLimitText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    movedNotice: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        fontStyle: 'italic',
        marginTop: SPACING.md,
        marginBottom: SPACING.sm,
        lineHeight: 18,
    },
    overlay2: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    smallSheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xl,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.slate[200],
        alignSelf: 'center',
        marginBottom: SPACING.md,
    },
    smallTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.md,
    },
    smallLabel: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
        marginBottom: SPACING.xs,
        marginTop: SPACING.sm,
    },
    smallInput: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[900],
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    saveBtn: {
        marginTop: SPACING.lg,
        height: 48,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveBtnText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
