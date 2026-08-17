import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventTypeScheduling, TimeSlotRule, SpecificDateOverride } from '../../lib/api';
import { ToggleSwitch } from '../ToggleSwitch';
import { DateRangeSheet } from './DateRangeSheet';
import { OptionPickerSheet } from './OptionPickerSheet';
import { TimePickerSheet, formatTime12h } from './TimePickerSheet';
import { formatAvailabilitySummary } from '../../lib/eventTypeFormat';
import { getSelectedDays, isSameHoursMode } from '../../lib/availabilityHelpers';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const COMMON_TIMEZONES = ['UTC', 'Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Dubai', 'Asia/Singapore'];
const SCREEN_WIDTH = Dimensions.get('window').width;

const uid = () => `slot_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const pad = (n: number) => String(n).padStart(2, '0');

interface AvailabilitySheetProps {
    visible: boolean;
    scheduling: EventTypeScheduling;
    onChange: (updates: Partial<EventTypeScheduling>) => void;
    onClose: () => void;
}

const RangeRow = ({
    range, onEditField, onRemove,
}: { range: TimeSlotRule | SpecificDateOverride; onEditField: (field: 'startTime' | 'endTime') => void; onRemove: () => void }) => (
    <View style={styles.mockupRangeRow}>
        <View style={styles.mockupTimeInputs}>
            <TouchableOpacity style={styles.mockupTimeInput} onPress={() => onEditField('startTime')}>
                <Text style={styles.mockupTimeText}>{formatTime12h(range.startTime)}</Text>
            </TouchableOpacity>
            <Text style={styles.mockupTimeDash}>—</Text>
            <TouchableOpacity style={styles.mockupTimeInput} onPress={() => onEditField('endTime')}>
                <Text style={styles.mockupTimeText}>{formatTime12h(range.endTime)}</Text>
            </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.mockupDeleteBtn} onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="delete-outline" size={20} color={COLORS.slate[500]} />
        </TouchableOpacity>
    </View>
);

export const AvailabilitySheet = ({ visible, scheduling, onChange, onClose }: AvailabilitySheetProps) => {
    const [sameHours, setSameHours] = useState(true);
    const [dateRangeVisible, setDateRangeVisible] = useState(false);
    const [tzPickerVisible, setTzPickerVisible] = useState(false);
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const [timePicker, setTimePicker] = useState<{ value: string; onSelect: (v: string) => void } | null>(null);

    const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
    const [internalVisible, setInternalVisible] = useState(false);

    useEffect(() => {
        if (visible) {
            setSameHours(isSameHoursMode(scheduling));
            slideAnim.setValue(SCREEN_WIDTH);
            setInternalVisible(true);
        } else {
            slideAnim.setValue(SCREEN_WIDTH);
            setInternalVisible(false);
        }
    }, [visible]);

    const onModalShow = () => {
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start();
    };

    const handleClose = () => {
        Animated.timing(slideAnim, {
            toValue: SCREEN_WIDTH,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setInternalVisible(false);
            onClose();
        });
    };

    const selectedDays = getSelectedDays(scheduling);
    const timeSlots = scheduling.timeSlots || [];
    const specificDates = scheduling.specificDates || [];

    const toggleDay = (day: number) => {
        const isSelected = selectedDays.includes(day);
        if (isSelected) {
            const next = timeSlots
                .map(s => ({ ...s, daysOfWeek: s.daysOfWeek.filter(d => d !== day) }))
                .filter(s => s.daysOfWeek.length > 0);
            onChange({ timeSlots: next });
        } else if (sameHours) {
            if (timeSlots.length === 0) {
                onChange({ timeSlots: [{ id: uid(), startTime: '09:00', endTime: '17:00', daysOfWeek: [day] }] });
            } else {
                onChange({ timeSlots: timeSlots.map(s => ({ ...s, daysOfWeek: [...s.daysOfWeek, day] })) });
            }
        } else {
            onChange({ timeSlots: [...timeSlots, { id: uid(), startTime: '09:00', endTime: '17:00', daysOfWeek: [day] }] });
        }
    };

    const handleToggleSameHours = (value: boolean) => {
        const days = selectedDays;
        if (value) {
            const seen = new Set<string>();
            const ranges: { startTime: string; endTime: string }[] = [];
            timeSlots.forEach(s => {
                const key = `${s.startTime}-${s.endTime}`;
                if (!seen.has(key)) { seen.add(key); ranges.push({ startTime: s.startTime, endTime: s.endTime }); }
            });
            const finalRanges = ranges.length > 0 ? ranges : [{ startTime: '09:00', endTime: '17:00' }];
            onChange({ timeSlots: finalRanges.map(r => ({ id: uid(), ...r, daysOfWeek: days })) });
        } else {
            const ranges = timeSlots.map(s => ({ startTime: s.startTime, endTime: s.endTime }));
            const finalRanges = ranges.length > 0 ? ranges : [{ startTime: '09:00', endTime: '17:00' }];
            const next: TimeSlotRule[] = [];
            days.forEach(day => finalRanges.forEach(r => next.push({ id: uid(), ...r, daysOfWeek: [day] })));
            onChange({ timeSlots: next });
        }
        setSameHours(value);
    };

    const addRange = (days: number[]) => {
        onChange({ timeSlots: [...timeSlots, { id: uid(), startTime: '09:00', endTime: '17:00', daysOfWeek: days }] });
    };

    const updateRange = (id: string, field: 'startTime' | 'endTime', value: string) => {
        onChange({ timeSlots: timeSlots.map(s => s.id === id ? { ...s, [field]: value } : s) });
    };

    const removeRange = (id: string) => {
        onChange({ timeSlots: timeSlots.filter(s => s.id !== id) });
    };

    // Specific dates
    const overrideDateKeys = [...new Set(specificDates.map(o => o.date))].sort();

    const toggleDate = (dateStr: string) => {
        const exists = specificDates.some(o => o.date === dateStr);
        if (exists) {
            onChange({ specificDates: specificDates.filter(o => o.date !== dateStr) });
        } else {
            onChange({ specificDates: [...specificDates, { id: uid(), date: dateStr, startTime: '09:00', endTime: '17:00' }] });
        }
    };

    const addDateRange = (dateStr: string) => {
        onChange({ specificDates: [...specificDates, { id: uid(), date: dateStr, startTime: '09:00', endTime: '17:00' }] });
    };

    const updateDateRange = (id: string, field: 'startTime' | 'endTime', value: string) => {
        onChange({ specificDates: specificDates.map(o => o.id === id ? { ...o, [field]: value } : o) });
    };

    const removeDateRange = (id: string) => {
        const target = specificDates.find(o => o.id === id);
        if (!target) return;
        const sameDateCount = specificDates.filter(o => o.date === target.date).length;
        if (sameDateCount <= 1) {
            // last range for this date — remove the date entirely
            onChange({ specificDates: specificDates.filter(o => o.date !== target.date) });
        } else {
            onChange({ specificDates: specificDates.filter(o => o.id !== id) });
        }
    };

    const getDaysInMonth = (month: number, year: number) => {
        const days: (Date | null)[] = [];
        const first = new Date(year, month, 1);
        const leading = first.getDay();
        for (let i = 0; i < leading; i++) days.push(null);
        const date = new Date(year, month, 1);
        while (date.getMonth() === month) {
            days.push(new Date(date));
            date.setDate(date.getDate() + 1);
        }
        return days;
    };

    const monthDays = getDaysInMonth(calendarMonth.getMonth(), calendarMonth.getFullYear());
    const monthLabel = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const today = new Date(); today.setHours(0, 0, 0, 0);

    return (
        <Modal visible={internalVisible} animationType="none" transparent={true} onRequestClose={handleClose} statusBarTranslucent={true} onShow={onModalShow}>
            <Animated.View style={[styles.fullScreenContainer, { transform: [{ translateX: slideAnim }] }]}>
                <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
                <View style={styles.header}>
                    <TouchableOpacity style={styles.headerBtn} onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Availability</Text>
                    <View style={styles.headerBtn} />
                </View>

                <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent}>
                    
                    {/* Timezone Section */}
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle}>Timezone</Text>
                            <Text style={styles.cardSubtitle}>Set your default timezone for meetings.</Text>
                        </View>
                        <View style={styles.cardBody}>
                            <TouchableOpacity style={styles.dropdownSelect} onPress={() => setTzPickerVisible(true)}>
                                <Text style={styles.dropdownSelectText}>{scheduling.timezone}</Text>
                                <MaterialCommunityIcons name="chevron-down" size={24} color={COLORS.slate[500]} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Weekly hours Section */}
                    <View style={styles.card}>
                        <View style={styles.cardHeaderRow}>
                            <View>
                                <Text style={styles.cardTitle}>Weekly hours</Text>
                                <Text style={styles.cardSubtitle}>Define your standard working hours.</Text>
                            </View>
                        </View>
                        <View style={styles.cardBodyNoPad}>
                            {/* Toggle Same hours for all days */}
                            <View style={[styles.dayRow, { borderBottomWidth: 1, borderBottomColor: COLORS.slate[100] }]}>
                                <Text style={styles.sameHoursLabel}>Use same hours for all days</Text>
                                <ToggleSwitch value={sameHours} onValueChange={handleToggleSameHours} />
                            </View>

                            {sameHours ? (
                                <View style={styles.dayRow}>
                                    <View style={styles.dayRowLeft}>
                                        <Text style={styles.sameHoursLabel}>All selected days</Text>
                                    </View>
                                    <View style={styles.dayRowRight}>
                                        {timeSlots.length === 0 ? (
                                            <Text style={styles.unavailableText}>Unavailable</Text>
                                        ) : (
                                            <>
                                                {timeSlots.map(slot => (
                                                    <RangeRow key={slot.id} range={slot} onEditField={field => setTimePicker({ value: slot[field], onSelect: v => updateRange(slot.id, field, v) })} onRemove={() => removeRange(slot.id)} />
                                                ))}
                                                <TouchableOpacity style={styles.addHoursBtn} onPress={() => addRange(selectedDays)}>
                                                    <MaterialCommunityIcons name="plus" size={16} color={COLORS.primary} />
                                                    <Text style={styles.addHoursText}>Add hours</Text>
                                                </TouchableOpacity>
                                            </>
                                        )}
                                    </View>
                                </View>
                            ) : (
                                DAY_FULL.map((label, day) => {
                                    const selected = selectedDays.includes(day);
                                    const slotsForDay = timeSlots.filter(s => s.daysOfWeek.includes(day));
                                    
                                    return (
                                        <View key={day} style={[styles.dayRow, !selected && { backgroundColor: '#f2f4f6' }]}>
                                            <View style={styles.dayRowLeft}>
                                                <ToggleSwitch value={selected} onValueChange={() => toggleDay(day)} />
                                                <Text style={[styles.dayLabel, !selected && styles.dayLabelDisabled]}>
                                                    {label.substring(0, 3)}
                                                </Text>
                                            </View>
                                            <View style={styles.dayRowRight}>
                                                {!selected ? (
                                                    <Text style={styles.unavailableText}>Unavailable</Text>
                                                ) : (
                                                    <>
                                                        {slotsForDay.map(slot => (
                                                            <RangeRow key={slot.id} range={slot} onEditField={field => setTimePicker({ value: slot[field], onSelect: v => updateRange(slot.id, field, v) })} onRemove={() => removeRange(slot.id)} />
                                                        ))}
                                                        <TouchableOpacity style={styles.addHoursBtn} onPress={() => addRange([day])}>
                                                            <MaterialCommunityIcons name="plus" size={16} color={COLORS.primary} />
                                                            <Text style={styles.addHoursText}>Add hours</Text>
                                                        </TouchableOpacity>
                                                    </>
                                                )}
                                            </View>
                                        </View>
                                    );
                                })
                            )}
                        </View>
                    </View>

                    {/* Date Overrides Section */}
                    <View style={[styles.card, { marginBottom: 32 }]}>
                        <View style={styles.cardHeaderRow}>
                            <View>
                                <Text style={styles.cardTitle}>Date overrides</Text>
                                <Text style={styles.cardSubtitle}>Add specific dates when your availability changes.</Text>
                            </View>
                        </View>
                        
                        {/* List of active overrides */}
                        <View style={styles.overrideList}>
                            {overrideDateKeys.map(dateStr => (
                                <View key={dateStr} style={styles.overrideItem}>
                                    <View style={styles.overrideItemHeader}>
                                        <Text style={styles.overrideItemTitle}>{new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                                        <TouchableOpacity style={styles.addHoursBtn} onPress={() => addDateRange(dateStr)}>
                                            <MaterialCommunityIcons name="plus" size={16} color={COLORS.primary} />
                                            <Text style={styles.addHoursText}>Add hours</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={styles.overrideItemBody}>
                                        {specificDates.filter(o => o.date === dateStr).map(o => (
                                            <RangeRow
                                                key={o.id}
                                                range={o}
                                                onEditField={field => setTimePicker({ value: o[field], onSelect: v => updateDateRange(o.id, field, v) })}
                                                onRemove={() => removeDateRange(o.id)}
                                            />
                                        ))}
                                        {specificDates.filter(o => o.date === dateStr).length === 0 && (
                                            <Text style={styles.unavailableText}>Unavailable</Text>
                                        )}
                                    </View>
                                </View>
                            ))}
                        </View>

                        {/* Render Calendar for selection */}
                        <View style={styles.calendarContainer}>
                            <View style={styles.calendarHeader}>
                                <TouchableOpacity onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}>
                                    <MaterialCommunityIcons name="chevron-left" size={22} color={COLORS.slate[600]} />
                                </TouchableOpacity>
                                <Text style={styles.calendarMonthLabel}>{monthLabel}</Text>
                                <TouchableOpacity onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}>
                                    <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.slate[600]} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.calendarWeekRow}>
                                {DAYS.map((d, i) => <Text key={i} style={styles.calendarWeekday}>{d}</Text>)}
                            </View>
                            <View style={styles.calendarGrid}>
                                {monthDays.map((date, i) => {
                                    if (!date) return <View key={i} style={styles.calendarCell} />;
                                    const dateStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
                                    const selected = overrideDateKeys.includes(dateStr);
                                    const isPast = date < today;
                                    return (
                                        <TouchableOpacity
                                            key={i}
                                            style={styles.calendarCell}
                                            onPress={() => !isPast && toggleDate(dateStr)}
                                            disabled={isPast}
                                        >
                                            <View style={[styles.calendarDayCircle, selected && styles.calendarDayCircleActive]}>
                                                <Text style={[
                                                    styles.calendarDayText,
                                                    selected && styles.calendarDayTextActive,
                                                    isPast && styles.calendarDayTextDisabled,
                                                ]}>
                                                    {date.getDate()}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </View>
                </ScrollView>
                </SafeAreaView>
            </Animated.View>

            <OptionPickerSheet
                visible={tzPickerVisible}
                title="Time zone"
                options={COMMON_TIMEZONES.map(tz => ({ key: tz, label: tz }))}
                selectedKey={scheduling.timezone || 'UTC'}
                onSelect={timezone => onChange({ timezone })}
                onClose={() => setTzPickerVisible(false)}
            />

            <TimePickerSheet
                visible={!!timePicker}
                title="Select a time"
                value={timePicker?.value || '09:00'}
                onSelect={v => timePicker?.onSelect(v)}
                onClose={() => setTimePicker(null)}
            />
        </Modal>
    );
};

const styles = StyleSheet.create({
    fullScreenContainer: {
        flex: 1,
        backgroundColor: COLORS.white,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    headerTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    headerBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollBody: {
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: 40,
        gap: SPACING.xl,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        overflow: 'hidden',
    },
    cardHeader: {
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
    },
    cardHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
    },
    cardTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    cardSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[500],
        marginTop: 2,
    },
    cardBody: {
        padding: SPACING.lg,
    },
    cardBodyNoPad: {
        padding: 0,
    },
    dropdownSelect: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        backgroundColor: COLORS.slate[50],
    },
    dropdownSelectText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[900],
    },
    dayRow: {
        flexDirection: 'row',
        padding: SPACING.md,
        minHeight: 64,
    },
    dayRowLeft: {
        width: 100,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm,
    },
    dayRowRight: {
        flex: 1,
        gap: SPACING.sm,
    },
    dayLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[900],
        marginTop: 4,
    },
    dayLabelDisabled: {
        color: COLORS.slate[400],
    },
    sameHoursLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[900],
        flex: 1,
    },
    unavailableText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[400],
        fontStyle: 'italic',
        marginTop: 4,
    },
    addHoursBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: BORDER_RADIUS.md,
    },
    addHoursText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.primary,
    },
    mockupRangeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    mockupTimeInputs: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    mockupTimeInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[50],
        paddingHorizontal: SPACING.md,
        paddingVertical: 10,
        alignItems: 'center',
    },
    mockupTimeText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[900],
    },
    mockupTimeDash: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[400],
    },
    mockupDeleteBtn: {
        padding: SPACING.sm,
    },
    primaryAddBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.md,
        paddingVertical: 8,
        borderRadius: BORDER_RADIUS.md,
    },
    primaryAddBtnText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.white,
    },
    overrideList: {
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
    },
    overrideItem: {
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
    },
    overrideItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    overrideItemTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    overrideItemBody: {
        gap: SPACING.sm,
    },
    calendarContainer: {
        padding: SPACING.lg,
    },
    calendarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
    },
    calendarMonthLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    calendarWeekRow: {
        flexDirection: 'row',
        marginBottom: SPACING.sm,
    },
    calendarWeekday: {
        flex: 1,
        textAlign: 'center',
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    calendarCell: {
        width: '14.28%',
        aspectRatio: 1,
        padding: 2,
    },
    calendarDayCircle: {
        flex: 1,
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    calendarDayCircleActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    calendarDayText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[700],
    },
    calendarDayTextActive: {
        color: COLORS.white,
    },
    calendarDayTextDisabled: {
        color: COLORS.slate[300],
    },
});
