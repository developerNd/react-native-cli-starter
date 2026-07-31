import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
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
    <View style={styles.rangeRow}>
        <TouchableOpacity style={styles.timeChip} onPress={() => onEditField('startTime')}>
            <Text style={styles.timeChipText}>{formatTime12h(range.startTime)}</Text>
        </TouchableOpacity>
        <Text style={styles.timeDash}>–</Text>
        <TouchableOpacity style={styles.timeChip} onPress={() => onEditField('endTime')}>
            <Text style={styles.timeChipText}>{formatTime12h(range.endTime)}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="close-circle-outline" size={20} color={COLORS.danger} />
        </TouchableOpacity>
    </View>
);

export const AvailabilitySheet = ({ visible, scheduling, onChange, onClose }: AvailabilitySheetProps) => {
    const [sameHours, setSameHours] = useState(true);
    const [dateRangeVisible, setDateRangeVisible] = useState(false);
    const [tzPickerVisible, setTzPickerVisible] = useState(false);
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const [timePicker, setTimePicker] = useState<{ value: string; onSelect: (v: string) => void } | null>(null);

    useEffect(() => {
        if (visible) setSameHours(isSameHoursMode(scheduling));
    }, [visible]);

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
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>Availability</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.saveLink}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.body}>
                        <TouchableOpacity style={styles.summaryCard} onPress={() => setDateRangeVisible(true)}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.summaryTitle}>Date range</Text>
                                <Text style={styles.summarySubtitle}>
                                    {scheduling.dateRange || 60} rolling days, at least {scheduling.minimumNotice || 0} hours notice.
                                </Text>
                            </View>
                            <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.slate[400]} />
                        </TouchableOpacity>

                        <Text style={styles.sectionLabel}>Weekly hours</Text>
                        <Text style={styles.helperText}>Bookable every week on the days/hours below.</Text>

                        <View style={styles.dayCircleRow}>
                            {DAYS.map((label, day) => {
                                const selected = selectedDays.includes(day);
                                return (
                                    <TouchableOpacity
                                        key={day}
                                        style={[styles.dayCircle, selected && styles.dayCircleActive]}
                                        onPress={() => toggleDay(day)}
                                    >
                                        <Text style={[styles.dayCircleText, selected && styles.dayCircleTextActive]}>{label}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.rowLabel}>Use same hours for all days</Text>
                            <ToggleSwitch value={sameHours} onValueChange={handleToggleSameHours} />
                        </View>

                        {selectedDays.length === 0 && (
                            <Text style={styles.helperText}>Select at least one day above to set hours.</Text>
                        )}

                        {sameHours ? (
                            selectedDays.length > 0 && (
                                <View style={styles.rangesBlock}>
                                    {timeSlots.map(slot => (
                                        <RangeRow
                                            key={slot.id}
                                            range={slot}
                                            onEditField={field => setTimePicker({
                                                value: slot[field],
                                                onSelect: v => updateRange(slot.id, field, v),
                                            })}
                                            onRemove={() => removeRange(slot.id)}
                                        />
                                    ))}
                                    <TouchableOpacity style={styles.addRangeBtn} onPress={() => addRange(selectedDays)}>
                                        <MaterialCommunityIcons name="plus-circle-outline" size={18} color={COLORS.primary} />
                                        <Text style={styles.addRangeText}>Add hours</Text>
                                    </TouchableOpacity>
                                </View>
                            )
                        ) : (
                            selectedDays.map(day => (
                                <View key={day} style={styles.dayGroup}>
                                    <Text style={styles.dayGroupLabel}>{DAY_FULL[day]}</Text>
                                    {timeSlots.filter(s => s.daysOfWeek.includes(day)).map(slot => (
                                        <RangeRow
                                            key={slot.id}
                                            range={slot}
                                            onEditField={field => setTimePicker({
                                                value: slot[field],
                                                onSelect: v => updateRange(slot.id, field, v),
                                            })}
                                            onRemove={() => removeRange(slot.id)}
                                        />
                                    ))}
                                    <TouchableOpacity style={styles.addRangeBtn} onPress={() => addRange([day])}>
                                        <MaterialCommunityIcons name="plus-circle-outline" size={18} color={COLORS.primary} />
                                        <Text style={styles.addRangeText}>Add hours</Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                        )}

                        <Text style={[styles.sectionLabel, { marginTop: SPACING.xl }]}>Date overrides</Text>
                        <Text style={styles.helperText}>
                            Add specific dates with custom hours — these replace your weekly hours for that date only. Other dates keep following the weekly schedule above.
                        </Text>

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

                        {overrideDateKeys.length === 0 ? (
                            <Text style={styles.helperText}>Tap a date above to give it its own hours.</Text>
                        ) : (
                            overrideDateKeys.map(dateStr => (
                                <View key={dateStr} style={styles.dayGroup}>
                                    <View style={styles.dateGroupHeader}>
                                        <Text style={styles.dayGroupLabel}>
                                            {new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </Text>
                                        <TouchableOpacity onPress={() => toggleDate(dateStr)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                            <MaterialCommunityIcons name="close-circle-outline" size={20} color={COLORS.danger} />
                                        </TouchableOpacity>
                                    </View>
                                    {specificDates.filter(o => o.date === dateStr).map(o => (
                                        <RangeRow
                                            key={o.id}
                                            range={o}
                                            onEditField={field => setTimePicker({
                                                value: o[field],
                                                onSelect: v => updateDateRange(o.id, field, v),
                                            })}
                                            onRemove={() => removeDateRange(o.id)}
                                        />
                                    ))}
                                    <TouchableOpacity style={styles.addRangeBtn} onPress={() => addDateRange(dateStr)}>
                                        <MaterialCommunityIcons name="plus-circle-outline" size={18} color={COLORS.primary} />
                                        <Text style={styles.addRangeText}>Add hours</Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                        )}

                        <TouchableOpacity style={styles.timezoneRow} onPress={() => setTzPickerVisible(true)}>
                            <MaterialCommunityIcons name="earth" size={19} color={COLORS.slate[500]} />
                            <Text style={styles.timezoneText}>{scheduling.timezone || 'UTC'}</Text>
                            <MaterialCommunityIcons name="pencil-outline" size={16} color={COLORS.primary} />
                        </TouchableOpacity>

                        <Text style={styles.summaryPreview}>{formatAvailabilitySummary(scheduling)}</Text>
                    </ScrollView>
                </View>
            </View>

            <DateRangeSheet
                visible={dateRangeVisible}
                scheduling={scheduling}
                onChange={onChange}
                onClose={() => setDateRangeVisible(false)}
            />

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
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: SPACING.md,
        marginTop: SPACING.lg,
    },
    summaryTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[900],
        marginBottom: 2,
    },
    summarySubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[500],
    },
    helperText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        marginTop: SPACING.sm,
        lineHeight: 18,
    },
    sectionLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[700],
        marginTop: SPACING.lg,
        marginBottom: SPACING.sm,
    },
    dayCircleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dayCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.slate[300],
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayCircleActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    dayCircleText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600],
    },
    dayCircleTextActive: {
        color: COLORS.white,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        marginTop: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    rowLabel: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[900],
    },
    rangesBlock: {
        marginTop: SPACING.sm,
        gap: SPACING.xs,
    },
    dayGroup: {
        marginTop: SPACING.lg,
        paddingTop: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    dayGroupLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[700],
        marginBottom: SPACING.sm,
    },
    dateGroupHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    rangeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.xs,
    },
    timeChip: {
        minWidth: 90,
        alignItems: 'center',
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.xs,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.sm,
        paddingVertical: 8,
    },
    timeChipText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    timeDash: {
        color: COLORS.slate[400],
    },
    addRangeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: SPACING.xs,
    },
    addRangeText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    calendarHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: SPACING.lg,
    },
    calendarMonthLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    calendarWeekRow: {
        flexDirection: 'row',
        marginTop: SPACING.sm,
    },
    calendarWeekday: {
        flex: 1,
        textAlign: 'center',
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[400],
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    calendarCell: {
        width: `${100 / 7}%`,
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    calendarDayCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    calendarDayCircleActive: {
        backgroundColor: COLORS.primary,
    },
    calendarDayText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[800],
    },
    calendarDayTextActive: {
        color: COLORS.white,
        fontWeight: FONT_WEIGHTS.bold,
    },
    calendarDayTextDisabled: {
        color: COLORS.slate[300],
    },
    timezoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginTop: SPACING.xl,
        paddingTop: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    timezoneText: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    summaryPreview: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        marginTop: SPACING.sm,
        marginBottom: SPACING.xxl,
    },
});
