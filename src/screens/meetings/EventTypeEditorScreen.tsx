import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Clipboard } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventType, EventTypeScheduling, EventTypeQuestion, createEventType, updateEventType, deleteEventType, getTeamMembers } from '../../lib/api';
import { getEventTypeBookingUrl, formatAvailabilitySummary } from '../../lib/eventTypeFormat';
import { useAuth } from '../../contexts/AuthContext';
import { OptionPickerSheet, PickerOption } from '../../components/eventTypeEditor/OptionPickerSheet';
import { LocationSheet } from '../../components/eventTypeEditor/LocationSheet';
import { AvailabilitySheet } from '../../components/eventTypeEditor/AvailabilitySheet';
import { LimitsSheet } from '../../components/eventTypeEditor/LimitsSheet';
import { TextFieldSheet } from '../../components/eventTypeEditor/TextFieldSheet';
import { QuestionEditSheet } from '../../components/eventTypeEditor/QuestionEditSheet';
import { TeamSheet } from '../../components/eventTypeEditor/TeamSheet';
import { AppModal, AppModalType } from '../../components/AppModal';
import { Toast } from '../../components/Toast';
import { ToggleSwitch } from '../../components/ToggleSwitch';

const AccordionCard = ({ title, defaultExpanded = false, children }: { title: string, defaultExpanded?: boolean, children: React.ReactNode }) => {
    const [expanded, setExpanded] = useState(defaultExpanded);
    return (
        <View style={styles.accordionContainer}>
            <TouchableOpacity style={styles.accordionHeader} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
                <Text style={styles.accordionTitle}>{title}</Text>
                <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={24} color={COLORS.slate[500]} />
            </TouchableOpacity>
            {expanded && (
                <View style={styles.accordionBody}>
                    {children}
                </View>
            )}
        </View>
    );
};

const getDeviceTimezone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
        return 'UTC';
    }
};

const DEFAULT_SCHEDULING: EventTypeScheduling = {
    bufferBefore: 0,
    bufferAfter: 0,
    minimumNotice: 24,
    dailyLimit: 0,
    weeklyLimit: 0,
    dateRange: 60,
    timezone: getDeviceTimezone(),
    timeSlots: [1, 2, 3, 4, 5].map(day => ({
        id: `slot_default_${day}`,
        startTime: '09:00',
        endTime: '17:00',
        daysOfWeek: [day],
    })),
};

const DEFAULT_QUESTIONS: EventTypeQuestion[] = [
    { id: 'invitee_name', question: 'Name', type: 'text', required: true, isLocked: true },
    { id: 'invitee_email', question: 'Email', type: 'email', required: true, isLocked: true },
    { id: 'invitee_phone', question: 'Phone Number', type: 'phone', required: true, isLocked: true },
];

const DEFAULT_DESCRIPTION = 'A quick meeting to discuss your needs.';

const DEFAULT_DRAFT: Partial<EventType> = {
    title: '',
    description: DEFAULT_DESCRIPTION,
    duration: 30,
    slot_interval: 30,
    location: 'video',
    type: 'one_on_one',
    color: '#7C3AED',
    active: true,
    questions: DEFAULT_QUESTIONS,
    scheduling: DEFAULT_SCHEDULING,
    teamMembers: [],
};

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120].map(d => ({ key: String(d), label: `${d} minutes` }));

const COLOR_OPTIONS = [
    { key: '#7C3AED', label: 'Violet', dotColor: '#7C3AED' },
    { key: COLORS.brand, label: 'Navy', dotColor: COLORS.brand },
    { key: '#DC2626', label: 'Red', dotColor: '#DC2626' },
    { key: '#059669', label: 'Green', dotColor: '#059669' },
    { key: '#D97706', label: 'Amber', dotColor: '#D97706' },
    { key: '#0891B2', label: 'Cyan', dotColor: '#0891B2' },
    { key: '#DB2777', label: 'Pink', dotColor: '#DB2777' },
    { key: '#475569', label: 'Slate', dotColor: '#475569' },
];

type Tab = 'details' | 'more';
type Sheet = 'color' | 'duration' | 'location' | 'availability' | 'limits' | 'description' | 'questions' | 'team' | null;


export default function EventTypeEditorScreen(props: any) {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { user } = useAuth();
    const existing: EventType | undefined = route.params?.eventType;
    const isEditing = !!existing?.id;

    const [draft, setDraft] = useState<Partial<EventType>>(() => {
        const existingQuestions = existing?.questions || [];
        const missingDefaults = DEFAULT_QUESTIONS.filter(
            d => !existingQuestions.some(q => q.id === d.id || (q.isLocked && q.type === d.type))
        );
        return {
            ...DEFAULT_DRAFT,
            ...existing,
            scheduling: { ...DEFAULT_SCHEDULING, ...(existing?.scheduling || {}) },
            questions: existing ? [...missingDefaults, ...existingQuestions] : DEFAULT_QUESTIONS,
        };
    });
    const [tab, setTab] = useState<Tab>('details');
    const [sheet, setSheet] = useState<Sheet>(() => {
        const initial = route.params?.initialSheet;
        return ['color', 'duration', 'location', 'availability', 'limits', 'description', 'questions', 'team'].includes(initial) ? initial as Sheet : null;
    });
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
    const [resultModal, setResultModal] = useState<{ type: AppModalType; title: string; message?: string } | null>(null);
    const [toastVisible, setToastVisible] = useState(false);
    const [titleEditing, setTitleEditing] = useState(false);
    const [questionEditIndex, setQuestionEditIndex] = useState<number | null>(null);

    const [teamMembersList, setTeamMembersList] = useState<any[]>([]);

    React.useEffect(() => {
        getTeamMembers().then(setTeamMembersList).catch(console.error);
    }, []);

    const hostOptions: PickerOption[] = [
        { key: 'you', label: user?.name || 'You', icon: 'account-circle-outline' },
        ...teamMembersList
            .filter(m => m.id !== user?.id && m.email !== user?.email)
            .map(m => ({ key: String(m.id), label: m.name, icon: 'account-outline' }))
    ];

    const currentHostKey = (draft.teamMembers && draft.teamMembers.length > 0) ? String(draft.teamMembers[0].id) : 'you';

    const handleHostSelect = (key: string) => {
        if (key === 'you') {
            updateDraft({ teamMembers: [] });
        } else {
            const member = teamMembersList.find(m => String(m.id) === key);
            if (member) {
                updateDraft({ teamMembers: [member] });
            }
        }
    };

    const handleSaveQuestion = (question: EventTypeQuestion) => {
        if (questionEditIndex === null) return;
        const next = [...(draft.questions || [])];
        if (questionEditIndex >= next.length) {
            next.push(question);
        } else {
            next[questionEditIndex] = question;
        }
        updateQuestions(next);
        setQuestionEditIndex(null);
    };

    const handleDeleteQuestion = () => {
        if (questionEditIndex === null) return;
        const next = (draft.questions || []).filter((_, i) => i !== questionEditIndex);
        updateQuestions(next);
        setQuestionEditIndex(null);
    };

    const updateDraft = (updates: Partial<EventType>) => setDraft(prev => ({ ...prev, ...updates }));
    const updateScheduling = (updates: Partial<EventTypeScheduling>) =>
        setDraft(prev => ({ ...prev, scheduling: { ...(prev.scheduling as EventTypeScheduling), ...updates } }));
    const updateQuestions = (questions: EventTypeQuestion[]) => setDraft(prev => ({ ...prev, questions }));

    const scheduling = draft.scheduling as EventTypeScheduling;
    const colorLabel = COLOR_OPTIONS.find(c => c.key === draft.color)?.label || 'Custom';
    const locationIcon = draft.location === 'phone' ? 'phone-outline' : draft.location === 'in-person' ? 'map-marker-outline' : draft.location === 'video' ? 'video-outline' : 'help-circle-outline';
    const locationLabel = draft.location === 'phone' ? 'Phone Call' : draft.location === 'in-person' ? 'In-Person' : draft.location === 'video' ? 'Video Call' : 'None selected';
    const questionCount = (draft.questions || []).length;
    const teamCount = (draft.teamMembers || []).length;
    const bookingUrl = getEventTypeBookingUrl(draft as EventType, user?.name);

    const limitsSummaryCount = [
        scheduling?.dailyLimit,
        scheduling?.weeklyLimit,
        draft.max_bookings_per_invitee,
    ].filter(Boolean).length;

    const handleCopyLink = () => {
        Clipboard.setString(bookingUrl);
        setToastVisible(true);
    };

    const handleSave = async () => {
        if (!draft.title?.trim()) {
            setResultModal({ type: 'error', title: 'Missing Name', message: 'Please enter a name for this event.' });
            return;
        }
        if (!draft.duration || draft.duration < 15) {
            setResultModal({ type: 'error', title: 'Invalid Duration', message: 'Duration must be at least 15 minutes.' });
            return;
        }

        try {
            setSaving(true);
            if (isEditing) {
                await updateEventType(existing!.id, draft);
            } else {
                await createEventType(draft);
            }
            navigation.goBack();
        } catch (error: any) {
            setResultModal({ type: 'error', title: 'Error', message: error?.message || 'Failed to save event' });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!existing?.id) return;
        try {
            setDeleting(true);
            await deleteEventType(existing.id);
            navigation.goBack();
        } catch (error: any) {
            setDeleteConfirmVisible(false);
            setResultModal({ type: 'error', title: 'Error', message: error?.message || 'Failed to delete event' });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            {/* Top bar */}
            <View style={styles.topBar}>
                <View style={styles.topBarLeft}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.slate[700]} />
                    </TouchableOpacity>
                    <Text style={styles.topBarTitle}>{isEditing ? 'Edit event' : 'Create event'}</Text>
                </View>
                
                <View style={styles.topBarRight}>
                    {isEditing && (
                        <TouchableOpacity style={styles.iconBtn} onPress={() => setDeleteConfirmVisible(true)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="trash-can-outline" size={24} color={COLORS.danger} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View style={styles.tabBar}>
                <TouchableOpacity style={[styles.tabItem, tab === 'details' && styles.tabItemActive]} onPress={() => setTab('details')}>
                    <Text style={[styles.tabText, tab === 'details' && styles.tabTextActive]} numberOfLines={1}>Meeting Details</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tabItem, tab === 'more' && styles.tabItemActive]} onPress={() => setTab('more')}>
                    <Text style={[styles.tabText, tab === 'more' && styles.tabTextActive]} numberOfLines={1}>More Options</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
                {tab === 'details' ? (
                    <View style={styles.detailsContent}>
                        {/* EVENT BASICS */}
                        <View style={styles.cardSection}>
                            <Text style={styles.sectionHeader}>EVENT BASICS</Text>
                            <View style={styles.cardSectionBody}>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Event Name</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        value={draft.title || ''}
                                        onChangeText={title => updateDraft({ title })}
                                        placeholder="30 Minutes"
                                        placeholderTextColor={COLORS.slate[400]}
                                    />
                                </View>
                                
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Description</Text>
                                    <TextInput
                                        style={[styles.textInput, styles.textArea]}
                                        value={draft.description || ''}
                                        onChangeText={description => updateDraft({ description })}
                                        placeholder="Add a description..."
                                        placeholderTextColor={COLORS.slate[400]}
                                        multiline
                                        numberOfLines={3}
                                    />
                                </View>

                                <View style={styles.rowInputs}>
                                    <TouchableOpacity style={[styles.inputContainer, { flex: 1 }]} onPress={() => setSheet('color')}>
                                        <Text style={styles.inputLabel}>Event color</Text>
                                        <View style={styles.selectorValueRow}>
                                            <View style={styles.colorRow}>
                                                <View style={[styles.colorDot, { backgroundColor: draft.color || COLORS.brand }]} />
                                                <Text style={styles.selectorValueText}>{colorLabel}</Text>
                                            </View>
                                            <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                        </View>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity style={[styles.inputContainer, { flex: 1, marginLeft: 16 }]} onPress={() => setSheet('duration')}>
                                        <Text style={styles.inputLabel}>Duration</Text>
                                        <View style={styles.selectorValueRow}>
                                            <Text style={styles.selectorValueText}>{draft.duration} minutes</Text>
                                            <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        {/* MEETING TYPE */}
                        <View style={styles.cardSection}>
                            <Text style={styles.sectionHeader}>MEETING TYPE</Text>
                            <View style={styles.cardSectionBody}>
                                <View style={styles.segmentedPicker}>
                                    <TouchableOpacity
                                        style={[styles.segmentBtn, draft.type !== 'group' && styles.segmentBtnActive]}
                                        onPress={() => updateDraft({ type: 'one_on_one' })}
                                    >
                                        <Text style={[styles.segmentBtnText, draft.type !== 'group' && styles.segmentBtnTextActive]}>One-on-One</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.segmentBtn, draft.type === 'group' && styles.segmentBtnActive]}
                                        onPress={() => updateDraft({ type: 'group' })}
                                    >
                                        <Text style={[styles.segmentBtnText, draft.type === 'group' && styles.segmentBtnTextActive]}>Group</Text>
                                    </TouchableOpacity>
                                </View>

                                {draft.type === 'group' && (
                                    <View style={styles.inputContainer}>
                                        <Text style={styles.inputLabel}>Max Invitees</Text>
                                        <TextInput
                                            style={styles.textInput}
                                            value={draft.max_invitees ? String(draft.max_invitees) : ''}
                                            onChangeText={v => updateDraft({ max_invitees: parseInt(v, 10) || undefined })}
                                            placeholder="e.g. 10"
                                            placeholderTextColor={COLORS.slate[400]}
                                            keyboardType="number-pad"
                                        />
                                    </View>
                                )}

                                <TouchableOpacity style={styles.inputContainer} onPress={() => setSheet('team')}>
                                    <Text style={styles.inputLabel}>Host</Text>
                                    <View style={styles.selectorValueRow}>
                                        <View style={styles.colorRow}>
                                            <MaterialCommunityIcons name="account-outline" size={20} color={COLORS.slate[600]} />
                                            <Text style={styles.selectorValueText}>{hostOptions.find(o => o.key === currentHostKey)?.label || (user?.name || 'You')}</Text>
                                        </View>
                                        <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.inputContainer} onPress={() => setSheet('location')}>
                                    <Text style={styles.inputLabel}>Location</Text>
                                    <View style={styles.selectorValueRow}>
                                        <View style={styles.colorRow}>
                                            <MaterialCommunityIcons name={locationIcon} size={20} color={COLORS.slate[600]} />
                                            <Text style={styles.selectorValueText}>{locationLabel || 'Select location'}</Text>
                                        </View>
                                        <MaterialCommunityIcons name="pencil-outline" size={20} color={COLORS.slate[500]} />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* AVAILABILITY */}
                        <View style={styles.cardSection}>
                            <Text style={styles.sectionHeader}>AVAILABILITY</Text>
                            <View style={styles.cardSectionBody}>
                                <View style={styles.availabilitySummary}>
                                    <View style={styles.availabilitySummaryLeft}>
                                        <MaterialCommunityIcons name="calendar-check-outline" size={22} color={COLORS.slate[600]} style={{ marginTop: 2 }} />
                                        <View style={{ marginLeft: 12 }}>
                                            <Text style={styles.availabilitySummaryTitle}>Working Hours</Text>
                                            <Text style={styles.availabilitySummaryText}>{formatAvailabilitySummary(scheduling)}</Text>
                                        </View>
                                    </View>
                                    <TouchableOpacity onPress={() => setSheet('availability')}>
                                        <Text style={styles.editText}>Edit</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.rowInputs}>
                                    <TouchableOpacity style={[styles.inputContainer, { flex: 1 }]} disabled>
                                        <Text style={styles.inputLabel}>Timezone</Text>
                                        <View style={styles.selectorValueRow}>
                                            <Text style={styles.selectorValueText}>{scheduling.timezone}</Text>
                                            <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                        </View>
                                    </TouchableOpacity>
                                    
                                    <TouchableOpacity style={[styles.inputContainer, { flex: 1, marginLeft: 16 }]} onPress={() => setSheet('limits')}>
                                        <Text style={styles.inputLabel}>Minimum Notice</Text>
                                        <View style={styles.selectorValueRow}>
                                            <Text style={styles.selectorValueText}>{scheduling.minimumNotice} hr</Text>
                                            <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                ) : (
                    <View style={styles.detailsContent}>
                        {/* Booking Page */}
                        <AccordionCard title="Booking Page">
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Booking link</Text>
                                <View style={styles.selectorValueRow}>
                                    <View style={styles.colorRow}>
                                        <MaterialCommunityIcons name="link-variant" size={20} color={COLORS.slate[600]} />
                                        <Text style={styles.linkValue} numberOfLines={1}>{bookingUrl}</Text>
                                    </View>
                                    <TouchableOpacity onPress={handleCopyLink} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <MaterialCommunityIcons name="content-copy" size={18} color={COLORS.brand} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            

                        </AccordionCard>

                        {/* Booking Limits & Buffers */}
                        <AccordionCard title="Booking Limits & Buffers">
                            <View style={styles.rowInputs}>
                                <View style={[styles.inputContainer, { flex: 1 }]}>
                                    <Text style={styles.inputLabel}>Max bookings / day</Text>
                                    <TextInput style={styles.textInput} value={String(scheduling.dailyLimit || '')} onChangeText={v => updateScheduling({ dailyLimit: parseInt(v, 10) || 0 })} placeholder="No limit" keyboardType="numeric" />
                                </View>
                                <View style={[styles.inputContainer, { flex: 1, marginLeft: 12 }]}>
                                    <Text style={styles.inputLabel}>Minimum notice (hr)</Text>
                                    <TextInput style={styles.textInput} value={String(scheduling.minimumNotice || '')} onChangeText={v => updateScheduling({ minimumNotice: parseInt(v, 10) || 0 })} keyboardType="numeric" />
                                </View>
                            </View>

                            <View style={styles.rowInputs}>
                                <View style={[styles.inputContainer, { flex: 1 }]}>
                                    <Text style={styles.inputLabel}>Buffer before (min)</Text>
                                    <TextInput style={styles.textInput} value={String(scheduling.bufferBefore || '')} onChangeText={v => updateScheduling({ bufferBefore: parseInt(v, 10) || 0 })} placeholder="None" keyboardType="numeric" />
                                </View>
                                <View style={[styles.inputContainer, { flex: 1, marginLeft: 12 }]}>
                                    <Text style={styles.inputLabel}>Buffer after (min)</Text>
                                    <TextInput style={styles.textInput} value={String(scheduling.bufferAfter || '')} onChangeText={v => updateScheduling({ bufferAfter: parseInt(v, 10) || 0 })} placeholder="None" keyboardType="numeric" />
                                </View>
                            </View>

                            <View style={styles.rowInputs}>
                                <View style={[styles.inputContainer, { flex: 1 }]}>
                                    <Text style={styles.inputLabel}>Time increments</Text>
                                    <TextInput style={styles.textInput} value={String(draft.slot_interval || '')} onChangeText={v => updateDraft({ slot_interval: parseInt(v, 10) || 0 })} placeholder="Minutes" keyboardType="numeric" />
                                </View>
                                <View style={[styles.inputContainer, { flex: 1, marginLeft: 12 }]}>
                                    <Text style={styles.inputLabel}>Booking window (d)</Text>
                                    <TextInput style={styles.textInput} value={String(scheduling.dateRange || '')} onChangeText={v => updateScheduling({ dateRange: parseInt(v, 10) || 0 })} keyboardType="numeric" />
                                </View>
                            </View>
                        </AccordionCard>

                        {/* Customer Information */}
                        <AccordionCard title="Customer Information">
                            {draft.questions?.map((q, idx) => (
                                <TouchableOpacity key={q.id || idx} activeOpacity={0.7} onPress={() => setQuestionEditIndex(idx)}>
                                    <View style={styles.questionCard}>
                                        <View style={styles.questionCardRow}>
                                            <View style={styles.colorRow}>
                                                <MaterialCommunityIcons name={q.type === 'email' ? "email-outline" : q.type === 'phone' ? "phone-outline" : "text"} size={20} color={COLORS.slate[600]} />
                                                <Text style={styles.selectorValueText}>{q.question}</Text>
                                            </View>
                                            {q.required && (
                                                <View style={styles.requiredBadge}>
                                                    <Text style={styles.requiredBadgeText}>Required</Text>
                                                </View>
                                            )}
                                        </View>
                                        {q.options && q.options.length > 0 && (
                                            <View style={styles.optionsPreview}>
                                                {q.options.slice(0, 3).map((opt, oIdx) => (
                                                    <Text key={oIdx} style={styles.optionPreviewText} numberOfLines={1}>• {opt}</Text>
                                                ))}
                                                {q.options.length > 3 && (
                                                    <Text style={styles.optionPreviewText}>+ {q.options.length - 3} more</Text>
                                                )}
                                            </View>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            ))}
                            <TouchableOpacity style={styles.addBtn} onPress={() => setQuestionEditIndex(draft.questions?.length || 0)}>
                                <MaterialCommunityIcons name="plus" size={18} color={COLORS.brand} />
                                <Text style={styles.addBtnText}>Add or update questions</Text>
                            </TouchableOpacity>
                        </AccordionCard>

                        {/* Confirmation & Workflow */}
                        <AccordionCard title="Confirmation & Workflow">
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Redirect URL on Success</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={draft.redirect_url || ''}
                                    onChangeText={redirect_url => updateDraft({ redirect_url })}
                                    placeholder="https://example.com"
                                    placeholderTextColor={COLORS.slate[400]}
                                    autoCapitalize="none"
                                />
                            </View>
                            
                            <View style={styles.workflowRow}>
                                <View>
                                    <Text style={styles.workflowTitle}>Send Email Confirmation</Text>
                                    <Text style={styles.workflowSub}>Send a calendar invite to the attendee.</Text>
                                </View>
                                <ToggleSwitch value={true} onValueChange={() => {}} />
                            </View>

                            <View style={styles.workflowRow}>
                                <View>
                                    <Text style={styles.workflowTitle}>Send WhatsApp Confirmation</Text>
                                    <Text style={styles.workflowSub}>Requires phone number to be collected.</Text>
                                </View>
                                <ToggleSwitch value={false} onValueChange={() => {}} />
                            </View>
                        </AccordionCard>

                        {/* Automated Reminders */}
                        <AccordionCard title="Automated Reminders">
                            <View style={styles.questionCard}>
                                <View style={styles.colorRow}>
                                    <MaterialCommunityIcons name="email-fast-outline" size={20} color={COLORS.brand} />
                                    <View>
                                        <Text style={styles.selectorValueText}>Email Reminder</Text>
                                        <Text style={styles.workflowSub}>24 hours before event</Text>
                                    </View>
                                </View>
                                <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                    <MaterialCommunityIcons name="delete-outline" size={20} color={COLORS.slate[500]} />
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity style={styles.addBtn} onPress={() => {}}>
                                <MaterialCommunityIcons name="bell-plus-outline" size={18} color={COLORS.brand} />
                                <Text style={styles.addBtnText}>Add a reminder</Text>
                            </TouchableOpacity>
                        </AccordionCard>
                    </View>
                )}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} disabled={saving}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                    {saving ? <ActivityIndicator size="small" color={COLORS.white} /> : <Text style={styles.saveText}>Save Changes</Text>}
                </TouchableOpacity>
            </View>

            <OptionPickerSheet
                visible={sheet === 'color'}
                title="Color"
                options={COLOR_OPTIONS}
                selectedKey={draft.color}
                onSelect={color => updateDraft({ color })}
                onClose={() => setSheet(null)}
            />
            <OptionPickerSheet
                visible={sheet === 'duration'}
                title="Duration"
                options={DURATION_OPTIONS}
                selectedKey={String(draft.duration)}
                onSelect={key => updateDraft({ duration: parseInt(key, 10) })}
                onClose={() => setSheet(null)}
            />
            <LocationSheet
                visible={sheet === 'location'}
                draft={draft}
                onChange={updateDraft}
                onClose={() => setSheet(null)}
            />
            <AvailabilitySheet
                visible={sheet === 'availability'}
                scheduling={scheduling}
                onChange={updateScheduling}
                onClose={() => setSheet(null)}
            />
            <LimitsSheet
                visible={sheet === 'limits'}
                scheduling={scheduling}
                draft={draft}
                onChangeScheduling={updateScheduling}
                onChangeDraft={updateDraft}
                onClose={() => setSheet(null)}
            />
            <TextFieldSheet
                visible={sheet === 'description'}
                title="Description"
                value={draft.description || ''}
                placeholder="Provide a meeting description"
                onChangeValue={description => updateDraft({ description })}
                onClose={() => setSheet(null)}
            />
            <QuestionEditSheet
                visible={questionEditIndex !== null}
                question={questionEditIndex !== null ? (draft.questions?.[questionEditIndex] || { id: `q_${Date.now()}`, question: '', type: 'text', required: true }) : null}
                index={questionEditIndex === null ? 0 : (draft.questions?.slice(0, questionEditIndex).filter(q => !q.isLocked).length || 0)}
                isNew={questionEditIndex === (draft.questions?.length || 0)}
                onSave={handleSaveQuestion}
                onDelete={handleDeleteQuestion}
                onClose={() => setQuestionEditIndex(null)}
            />
            <OptionPickerSheet
                visible={sheet === 'team'}
                title="Select Host"
                options={hostOptions}
                selectedKey={currentHostKey}
                onSelect={handleHostSelect}
                onClose={() => setSheet(null)}
            />

            <AppModal
                visible={deleteConfirmVisible}
                type="confirm"
                title="Delete Event"
                message="This cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                destructive
                loading={deleting}
                onConfirm={handleDelete}
                onDismiss={() => setDeleteConfirmVisible(false)}
            />

            <AppModal
                visible={!!resultModal}
                type={resultModal?.type || 'info'}
                title={resultModal?.title || ''}
                message={resultModal?.message}
                onDismiss={() => setResultModal(null)}
            />

            <Toast visible={toastVisible} message="Link copied to clipboard" onHide={() => setToastVisible(false)} />
        </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        height: 56,
        backgroundColor: 'transparent',
    },
    topBarLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    topBarRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    topBarTitle: {
        fontSize: 20,
        fontWeight: FONT_WEIGHTS.bold,
        color: '#001543', // text-primary
    },
    iconBtn: {
        padding: 8,
        borderRadius: 20,
    },
    toggleGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
        marginBottom: 24,
        backgroundColor: 'transparent',
        paddingHorizontal: SPACING.lg,
    },
    tabItem: {
        paddingVertical: SPACING.sm + 2,
        paddingHorizontal: SPACING.md,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabItemActive: {
        borderBottomColor: COLORS.brand,
    },
    tabText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500], // on-surface-variant
    },
    tabTextActive: {
        color: COLORS.brand,
    },
    content: {
        flex: 1,
    },
    detailsContent: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xl * 2,
        gap: 12, // space-y-stack-gap
    },
    cardSection: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: 12,
        marginBottom: 12,
    },
    sectionHeader: {
        fontSize: 11,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 12,
    },
    cardSectionBody: {
        gap: 8,
    },
    inputContainer: {
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: 8,
        padding: 8,
        backgroundColor: COLORS.white,
    },
    inputDisabled: {
        opacity: 0.75,
        backgroundColor: '#f2f4f6',
    },
    inputLabel: {
        fontSize: 12,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500], // on-surface-variant
        marginBottom: 4,
    },
    textInput: {
        fontSize: 16,
        color: COLORS.slate[900],
        padding: 0,
    },
    textArea: {
        minHeight: 60,
        textAlignVertical: 'top',
    },
    rowInputs: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    selectorValueRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectorValueText: {
        flexShrink: 1,
        fontSize: 14,
        color: COLORS.slate[900],
    },
    colorRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    colorDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
    },
    segmentedPicker: {
        flexDirection: 'row',
        backgroundColor: '#f2f4f6', // surface-container-low
        padding: 4,
        borderRadius: 8,
    },
    segmentBtn: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 24,
        borderRadius: 4,
        alignItems: 'center',
    },
    segmentBtnActive: {
        backgroundColor: COLORS.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    segmentBtnText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
    },
    segmentBtnTextActive: {
        color: COLORS.slate[900],
    },
    availabilitySummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        padding: 12,
        backgroundColor: '#f2f4f6', // surface-container-low
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    availabilitySummaryLeft: {
        flexDirection: 'row',
        flex: 1,
        marginRight: 12,
    },
    availabilitySummaryTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    availabilitySummaryText: {
        fontSize: 12,
        color: COLORS.slate[500],
        marginTop: 4,
    },
    editText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.brand, // secondary
    },
    linkValue: {
        fontSize: 14,
        color: COLORS.brand, // secondary
        fontWeight: FONT_WEIGHTS.medium,
        maxWidth: '80%',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[200],
        backgroundColor: COLORS.white,
    },
    cancelBtn: {
        paddingVertical: 8,
        paddingHorizontal: 24,
        borderRadius: 8,
        backgroundColor: COLORS.slate[100], // surface-container
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600], // on-surface-variant
    },
    saveBtn: {
        paddingVertical: 8,
        paddingHorizontal: 24,
        borderRadius: 8,
        backgroundColor: COLORS.brand, // secondary
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.white,
    },
    accordionContainer: {
        backgroundColor: COLORS.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        marginBottom: 12,
        overflow: 'hidden',
    },
    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    accordionTitle: {
        fontSize: 18,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    accordionBody: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
        marginTop: 4,
        gap: 12,
    },
    questionCard: {
        flexDirection: 'column',
        padding: 12,
        backgroundColor: '#f2f4f6', // surface-container-low
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    questionCardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    optionsPreview: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[200],
    },
    optionPreviewText: {
        fontSize: 12,
        color: COLORS.slate[500],
        marginBottom: 2,
    },
    requiredBadge: {
        backgroundColor: '#d9dadc', // surface-dim
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    requiredBadgeText: {
        fontSize: 11,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[700],
    },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: COLORS.slate[300],
        borderRadius: 8,
        marginTop: 4,
        gap: 8,
    },
    addBtnText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.brand,
    },
    workflowRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    workflowTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    workflowSub: {
        fontSize: 12,
        color: COLORS.slate[500],
        marginTop: 2,
    },
});
