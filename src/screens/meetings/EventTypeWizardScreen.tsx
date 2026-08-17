import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import {
    WizardAnswers, MeetingPurpose, MeetingFormat, MeetingLocation, SchedulePattern,
    NoticePeriod, BufferLength, DailyCap, ExtraQuestionKey,
    buildDraftFromWizardAnswers,
} from '../../lib/eventTypeWizard';

const getDeviceTimezone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
        return 'UTC';
    }
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DEFAULT_ANSWERS: WizardAnswers = {
    purpose: 'consultation',
    duration: 30,
    format: 'one_on_one',
    location: 'video',
    schedulePattern: 'wide_open',
    notice: 'one_day',
    buffer: 'none',
    dailyCap: 'none',
    extraQuestions: [],
    bookingWindowDays: 60,
};

interface ChoiceOption<T> { value: T; label: string; icon?: string; sublabel?: string; }

type StepId =
    | 'purpose' | 'duration' | 'format' | 'groupSize' | 'location'
    | 'schedulePattern' | 'specificDays' | 'specificHours'
    | 'notice' | 'buffer' | 'dailyCap' | 'dailyCapCustom'
    | 'extraQuestions' | 'bookingWindow';

const getVisibleSteps = (answers: WizardAnswers): StepId[] => {
    const steps: StepId[] = ['purpose', 'duration', 'format'];
    if (answers.format === 'group') steps.push('groupSize');
    steps.push('location', 'schedulePattern');
    if (answers.schedulePattern === 'specific') steps.push('specificDays', 'specificHours');
    steps.push('notice', 'buffer', 'dailyCap');
    if (answers.dailyCap === 'custom') steps.push('dailyCapCustom');
    steps.push('extraQuestions', 'bookingWindow');
    return steps;
};

const PURPOSE_OPTIONS: ChoiceOption<MeetingPurpose>[] = [
    { value: 'sales', label: 'Sales call', icon: 'handshake-outline' },
    { value: 'consultation', label: 'Client consultation', icon: 'account-tie-outline' },
    { value: 'sync', label: 'Team sync', icon: 'account-group-outline' },
    { value: 'interview', label: 'Interview', icon: 'clipboard-account-outline' },
    { value: 'coaching', label: 'Coaching session', icon: 'school-outline' },
    { value: 'other', label: 'Something else', icon: 'dots-horizontal-circle-outline' },
];

const DURATION_OPTIONS: ChoiceOption<number>[] = [15, 30, 45, 60, 90].map(d => ({ value: d, label: `${d} minutes` }));

const FORMAT_OPTIONS: ChoiceOption<MeetingFormat>[] = [
    { value: 'one_on_one', label: 'One-on-one', sublabel: 'Just you and one invitee', icon: 'account-outline' },
    { value: 'group', label: 'Group', sublabel: 'Multiple invitees per slot', icon: 'account-group-outline' },
];

const GROUP_SIZE_OPTIONS: ChoiceOption<number>[] = [2, 5, 10, 20].map(n => ({ value: n, label: `${n} people` }));

const LOCATION_OPTIONS: ChoiceOption<MeetingLocation>[] = [
    { value: 'video', label: 'Video call', icon: 'video-outline' },
    { value: 'phone', label: 'Phone call', icon: 'phone-outline' },
    { value: 'in-person', label: 'In person', icon: 'map-marker-outline' },
];

const SCHEDULE_PATTERN_OPTIONS: ChoiceOption<SchedulePattern>[] = [
    { value: 'wide_open', label: "I'm open most weekdays", sublabel: '9 AM – 5 PM, Monday to Friday', icon: 'calendar-check-outline' },
    { value: 'specific', label: 'Only specific days/hours', sublabel: "I'll pick exactly which", icon: 'calendar-clock-outline' },
    { value: 'varies', label: 'It varies week to week', sublabel: "I'll fine-tune it with date overrides after", icon: 'calendar-sync-outline' },
];

const DAY_TOGGLE_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun for a more natural work-week order

const HOURS_OPTIONS: ChoiceOption<{ start: string; end: string }>[] = [
    { value: { start: '09:00', end: '17:00' }, label: '9 AM – 5 PM' },
    { value: { start: '09:00', end: '12:00' }, label: '9 AM – 12 PM (mornings)' },
    { value: { start: '13:00', end: '17:00' }, label: '1 PM – 5 PM (afternoons)' },
    { value: { start: '10:00', end: '18:00' }, label: '10 AM – 6 PM' },
];

const NOTICE_OPTIONS: ChoiceOption<NoticePeriod>[] = [
    { value: 'same_day', label: 'Same day is fine' },
    { value: 'few_hours', label: 'At least a few hours' },
    { value: 'one_day', label: 'At least a full day' },
    { value: 'few_days', label: 'A few days' },
];

const BUFFER_OPTIONS: ChoiceOption<BufferLength>[] = [
    { value: 'none', label: 'No, back-to-back is fine' },
    { value: 'short', label: 'A short one (10 min)' },
    { value: 'long', label: 'A longer one (30 min)' },
];

const DAILY_CAP_OPTIONS: ChoiceOption<DailyCap>[] = [
    { value: 'none', label: 'No limit' },
    { value: 'few', label: 'A few per day (3)' },
    { value: 'custom', label: 'Set an exact number' },
];

const EXTRA_QUESTION_OPTIONS: ChoiceOption<ExtraQuestionKey>[] = [
    { value: 'company', label: 'Company name' },
    { value: 'reason', label: 'What they want to discuss' },
    { value: 'topic', label: 'Preferred topic' },
];

const BOOKING_WINDOW_OPTIONS: ChoiceOption<number>[] = [
    { value: 14, label: '2 weeks ahead' },
    { value: 30, label: '1 month ahead' },
    { value: 60, label: '2 months ahead' },
    { value: 90, label: '3 months ahead' },
];

const STEP_META: Record<StepId, { title: string; subtitle?: string }> = {
    purpose: { title: "What's this meeting for?" },
    duration: { title: 'How long do these usually run?' },
    format: { title: 'Who joins the call?' },
    groupSize: { title: 'How many people per slot?' },
    location: { title: 'How will you meet?' },
    schedulePattern: { title: 'How does your schedule usually look?' },
    specificDays: { title: 'Which days work?', subtitle: 'Tap to select — pick at least one' },
    specificHours: { title: 'What hours on those days?' },
    notice: { title: 'How much heads-up do you need?', subtitle: 'Minimum time before someone can book' },
    buffer: { title: 'Want a break between meetings?' },
    dailyCap: { title: 'Cap how many you take per day?' },
    dailyCapCustom: { title: 'How many per day, exactly?' },
    extraQuestions: { title: 'Anything else to ask invitees?', subtitle: 'Beyond name, email and phone — optional' },
    bookingWindow: { title: 'How far ahead can people book?' },
};

const ChoiceRow = <T,>({
    option, selected, onPress,
}: { option: ChoiceOption<T>; selected: boolean; onPress: () => void }) => (
    <TouchableOpacity style={[styles.choiceRow, selected && styles.choiceRowActive]} onPress={onPress} activeOpacity={0.7}>
        {option.icon && (
            <MaterialCommunityIcons
                name={option.icon}
                size={22}
                color={selected ? COLORS.brand : COLORS.slate[500]}
                style={styles.choiceIcon}
            />
        )}
        <View style={styles.choiceTextWrap}>
            <Text style={[styles.choiceLabel, selected && styles.choiceLabelActive]}>{option.label}</Text>
            {option.sublabel && <Text style={styles.choiceSublabel}>{option.sublabel}</Text>}
        </View>
        {selected && <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.brand} />}
    </TouchableOpacity>
);

export default function EventTypeWizardScreen(props: any) {
    const navigation = useNavigation<any>();
    const [answers, setAnswers] = useState<WizardAnswers>(DEFAULT_ANSWERS);
    const [stepIndex, setStepIndex] = useState(0);

    const visibleSteps = getVisibleSteps(answers);
    const currentStepIndex = Math.min(stepIndex, visibleSteps.length - 1);
    const stepId = visibleSteps[currentStepIndex];
    const isLastStep = currentStepIndex === visibleSteps.length - 1;

    const goToEditor = (finalAnswers: WizardAnswers) => {
        const draft = buildDraftFromWizardAnswers(finalAnswers, getDeviceTimezone());
        navigation.replace('EventTypeEditor', { eventType: draft });
    };

    const advance = () => {
        if (isLastStep) {
            goToEditor(answers);
        } else {
            setStepIndex(currentStepIndex + 1);
        }
    };

    const goBack = () => {
        if (currentStepIndex === 0) {
            navigation.goBack();
        } else {
            setStepIndex(currentStepIndex - 1);
        }
    };

    const update = (partial: Partial<WizardAnswers>) => setAnswers(prev => ({ ...prev, ...partial }));

    const singleChoiceStep = (autoAdvance = true) => (partial: Partial<WizardAnswers>) => {
        update(partial);
        if (autoAdvance) setTimeout(advance, 150);
    };

    const toggleDay = (day: number) => {
        const days = answers.specificDays || [];
        update({ specificDays: days.includes(day) ? days.filter(d => d !== day) : [...days, day] });
    };

    const toggleExtraQuestion = (key: ExtraQuestionKey) => {
        const list = answers.extraQuestions;
        update({ extraQuestions: list.includes(key) ? list.filter(k => k !== key) : [...list, key] });
    };

    const renderStepBody = () => {
        switch (stepId) {
            case 'purpose':
                return PURPOSE_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.purpose === opt.value} onPress={() => singleChoiceStep()({ purpose: opt.value })} />
                ));
            case 'duration':
                return DURATION_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.duration === opt.value} onPress={() => singleChoiceStep()({ duration: opt.value })} />
                ));
            case 'format':
                return FORMAT_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.format === opt.value} onPress={() => singleChoiceStep()({ format: opt.value })} />
                ));
            case 'groupSize':
                return GROUP_SIZE_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.groupSize === opt.value} onPress={() => singleChoiceStep()({ groupSize: opt.value })} />
                ));
            case 'location':
                return LOCATION_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.location === opt.value} onPress={() => singleChoiceStep()({ location: opt.value })} />
                ));
            case 'schedulePattern':
                return SCHEDULE_PATTERN_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.schedulePattern === opt.value} onPress={() => singleChoiceStep()({ schedulePattern: opt.value })} />
                ));
            case 'specificDays':
                return (
                    <View style={styles.dayGrid}>
                        {DAY_TOGGLE_ORDER.map(day => {
                            const selected = (answers.specificDays || []).includes(day);
                            return (
                                <TouchableOpacity
                                    key={day}
                                    style={[styles.dayChip, selected && styles.dayChipActive]}
                                    onPress={() => toggleDay(day)}
                                >
                                    <Text style={[styles.dayChipText, selected && styles.dayChipTextActive]}>{DAY_LABELS[day]}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                );
            case 'specificHours':
                return HOURS_OPTIONS.map(opt => {
                    const selected = answers.specificStart === opt.value.start && answers.specificEnd === opt.value.end;
                    return (
                        <ChoiceRow
                            key={opt.label}
                            option={opt}
                            selected={selected}
                            onPress={() => singleChoiceStep()({ specificStart: opt.value.start, specificEnd: opt.value.end })}
                        />
                    );
                });
            case 'notice':
                return NOTICE_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.notice === opt.value} onPress={() => singleChoiceStep()({ notice: opt.value })} />
                ));
            case 'buffer':
                return BUFFER_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.buffer === opt.value} onPress={() => singleChoiceStep()({ buffer: opt.value })} />
                ));
            case 'dailyCap':
                return DAILY_CAP_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.dailyCap === opt.value} onPress={() => singleChoiceStep()({ dailyCap: opt.value })} />
                ));
            case 'dailyCapCustom':
                return [1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                    <ChoiceRow key={n} option={{ value: n, label: `${n} per day` }} selected={answers.dailyCapCustom === n} onPress={() => singleChoiceStep()({ dailyCapCustom: n })} />
                ));
            case 'extraQuestions':
                return EXTRA_QUESTION_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.extraQuestions.includes(opt.value)} onPress={() => toggleExtraQuestion(opt.value)} />
                ));
            case 'bookingWindow':
                return BOOKING_WINDOW_OPTIONS.map(opt => (
                    <ChoiceRow key={opt.value} option={opt} selected={answers.bookingWindowDays === opt.value} onPress={() => singleChoiceStep()({ bookingWindowDays: opt.value })} />
                ));
            default:
                return null;
        }
    };

    // Multi-select steps (and the day picker) need an explicit Continue button
    // since there's no single tap that unambiguously means "done".
    const needsContinueButton = stepId === 'specificDays' || stepId === 'extraQuestions';
    const continueDisabled = stepId === 'specificDays' && (answers.specificDays || []).length === 0;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.topBar}>
                <TouchableOpacity onPress={goBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color={COLORS.brand} />
                </TouchableOpacity>
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${((currentStepIndex + 1) / visibleSteps.length) * 100}%` }]} />
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('EventTypeEditor', {})}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
                <Text style={styles.stepTitle}>{STEP_META[stepId].title}</Text>
                {STEP_META[stepId].subtitle && <Text style={styles.stepSubtitle}>{STEP_META[stepId].subtitle}</Text>}

                <View style={styles.optionsBlock}>
                    {renderStepBody()}
                </View>
            </ScrollView>

            {needsContinueButton && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.continueBtn, continueDisabled && styles.continueBtnDisabled]}
                        onPress={advance}
                        disabled={continueDisabled}
                    >
                        <Text style={styles.continueText}>{isLastStep ? 'Review event' : 'Continue'}</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
    },
    progressTrack: {
        flex: 1,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.slate[100],
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: COLORS.brand,
        borderRadius: 2,
    },
    skipText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[400],
    },
    content: {
        flex: 1,
    },
    contentInner: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl,
    },
    stepTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.xs,
    },
    stepSubtitle: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[500],
        marginBottom: SPACING.lg,
    },
    optionsBlock: {
        marginTop: SPACING.lg,
        gap: SPACING.sm,
    },
    choiceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.md,
        gap: SPACING.sm,
    },
    choiceRowActive: {
        borderColor: COLORS.brand,
        backgroundColor: COLORS.brandOverlay,
    },
    choiceIcon: {
        width: 26,
    },
    choiceTextWrap: {
        flex: 1,
    },
    choiceLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    choiceLabelActive: {
        color: COLORS.brand,
    },
    choiceSublabel: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        marginTop: 2,
    },
    dayGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    dayChip: {
        width: 64,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayChipActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
    },
    dayChipText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600],
    },
    dayChipTextActive: {
        color: COLORS.white,
    },
    footer: {
        padding: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    continueBtn: {
        height: 50,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
    },
    continueBtnDisabled: {
        opacity: 0.4,
    },
    continueText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
