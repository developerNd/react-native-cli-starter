import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Clipboard } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventType, EventTypeScheduling, EventTypeQuestion, createEventType, updateEventType, deleteEventType } from '../../lib/api';
import { getEventTypeBookingUrl, formatAvailabilitySummary } from '../../lib/eventTypeFormat';
import { useAuth } from '../../contexts/AuthContext';
import { OptionPickerSheet } from '../../components/eventTypeEditor/OptionPickerSheet';
import { LocationSheet } from '../../components/eventTypeEditor/LocationSheet';
import { AvailabilitySheet } from '../../components/eventTypeEditor/AvailabilitySheet';
import { LimitsSheet } from '../../components/eventTypeEditor/LimitsSheet';
import { TextFieldSheet } from '../../components/eventTypeEditor/TextFieldSheet';
import { QuestionsSheet } from '../../components/eventTypeEditor/QuestionsSheet';
import { TeamSheet } from '../../components/eventTypeEditor/TeamSheet';
import { AppModal, AppModalType } from '../../components/AppModal';
import { Toast } from '../../components/Toast';
import { ToggleSwitch } from '../../components/ToggleSwitch';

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
    { key: '#1A237E', label: 'Navy', dotColor: '#1A237E' },
    { key: '#DC2626', label: 'Red', dotColor: '#DC2626' },
    { key: '#059669', label: 'Green', dotColor: '#059669' },
    { key: '#D97706', label: 'Amber', dotColor: '#D97706' },
    { key: '#0891B2', label: 'Cyan', dotColor: '#0891B2' },
    { key: '#DB2777', label: 'Pink', dotColor: '#DB2777' },
    { key: '#475569', label: 'Slate', dotColor: '#475569' },
];

type Tab = 'details' | 'more';
type Sheet = 'color' | 'duration' | 'location' | 'availability' | 'limits' | 'description' | 'questions' | 'team' | null;

/** Bold label on its own line (with optional chevron), then an icon+value row beneath — matches Calendly's field layout. */
const FieldBlock = ({
    label, chevron, onPress, children,
}: { label: string; chevron?: boolean; onPress?: () => void; children: React.ReactNode }) => (
    <TouchableOpacity style={styles.fieldBlock} onPress={onPress} disabled={!onPress} activeOpacity={0.6}>
        <View style={styles.fieldLabelRow}>
            <Text style={styles.fieldLabel}>{label}</Text>
            {chevron && <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.slate[300]} />}
        </View>
        {children}
    </TouchableOpacity>
);

const FieldValueRow = ({
    icon, iconColor, value, placeholder, bordered,
}: { icon: string; iconColor?: string; value: string; placeholder?: boolean; bordered?: boolean }) => (
    <View style={[styles.fieldValueRow, bordered && styles.fieldValueBordered]}>
        <MaterialCommunityIcons name={icon} size={19} color={iconColor || COLORS.slate[500]} style={styles.fieldValueIcon} />
        <Text style={[styles.fieldValueText, placeholder && styles.fieldValuePlaceholder]} numberOfLines={1}>{value}</Text>
    </View>
);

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
    const [sheet, setSheet] = useState<Sheet>(null);
    const [menuVisible, setMenuVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
    const [resultModal, setResultModal] = useState<{ type: AppModalType; title: string; message?: string } | null>(null);
    const [toastVisible, setToastVisible] = useState(false);
    const [titleEditing, setTitleEditing] = useState(false);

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
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Top bar */}
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <MaterialCommunityIcons name="chevron-left" size={28} color={COLORS.primary} />
                </TouchableOpacity>
                <View style={styles.topBarRight}>
                    <View style={styles.toggleGroup}>
                        <ToggleSwitch
                            value={draft.active !== false}
                            onValueChange={active => updateDraft({ active })}
                        />
                        <Text style={styles.onOffText}>{draft.active !== false ? 'On' : 'Off'}</Text>
                    </View>
                    {isEditing && (
                        <TouchableOpacity onPress={() => setMenuVisible(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="dots-vertical" size={22} color={COLORS.slate[500]} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {menuVisible && (
                <View style={styles.menuDropdown}>
                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => { setMenuVisible(false); setDeleteConfirmVisible(true); }}
                    >
                        <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.danger} />
                        <Text style={styles.menuItemText}>Delete event</Text>
                    </TouchableOpacity>
                </View>
            )}

            <Text style={styles.screenTitle} numberOfLines={1}>{isEditing ? 'Edit event' : 'New event'}</Text>

            <View style={styles.tabBar}>
                <TouchableOpacity style={[styles.tabItem, tab === 'details' && styles.tabItemActive]} onPress={() => setTab('details')}>
                    <Text style={[styles.tabText, tab === 'details' && styles.tabTextActive]} numberOfLines={1}>Meeting details</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.tabItem, tab === 'more' && styles.tabItemActive]} onPress={() => setTab('more')}>
                    <Text style={[styles.tabText, tab === 'more' && styles.tabTextActive]} numberOfLines={1}>More Options</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
                {tab === 'details' ? (
                    <>
                        <FieldBlock label="Name">
                            <View style={styles.fieldValueRow}>
                                <MaterialCommunityIcons name="format-list-bulleted" size={19} color={COLORS.slate[500]} style={styles.fieldValueIcon} />
                                {titleEditing ? (
                                    <TextInput
                                        style={styles.fieldValueText}
                                        value={draft.title || ''}
                                        onChangeText={title => updateDraft({ title })}
                                        placeholder="Name"
                                        placeholderTextColor={COLORS.slate[400]}
                                        autoFocus
                                        onBlur={() => setTitleEditing(false)}
                                    />
                                ) : (
                                    <TouchableOpacity style={styles.titleTouchable} onPress={() => setTitleEditing(true)}>
                                        <Text
                                            style={[styles.fieldValueText, !draft.title && styles.fieldValuePlaceholder]}
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                        >
                                            {draft.title || 'Name'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </FieldBlock>

                        <FieldBlock label="Color" chevron onPress={() => setSheet('color')}>
                            <FieldValueRow icon="checkbox-blank-circle" iconColor={draft.color} value={colorLabel} />
                        </FieldBlock>

                        <FieldBlock label="Duration" chevron onPress={() => setSheet('duration')}>
                            <FieldValueRow icon="clock-outline" value={`${draft.duration} minutes`} bordered />
                        </FieldBlock>

                        <FieldBlock label="Host">
                            <View style={styles.fieldValueRow}>
                                <View style={styles.hostAvatar}>
                                    <Text style={styles.hostAvatarText}>{(user?.name || '?').charAt(0).toUpperCase()}</Text>
                                </View>
                                <Text style={styles.fieldValueText}>{user?.name || 'You'}</Text>
                            </View>
                        </FieldBlock>

                        <FieldBlock label="Location" chevron onPress={() => setSheet('location')}>
                            <FieldValueRow icon={locationIcon} value={locationLabel} placeholder={!draft.location} />
                        </FieldBlock>

                        <FieldBlock label="Availability" chevron onPress={() => setSheet('availability')}>
                            <FieldValueRow icon="calendar-check-outline" value={formatAvailabilitySummary(scheduling)} />
                        </FieldBlock>

                        <View style={styles.segmented}>
                            <TouchableOpacity
                                style={[styles.segmentItem, draft.type !== 'group' && styles.segmentItemActive]}
                                onPress={() => updateDraft({ type: 'one_on_one' })}
                            >
                                <Text style={[styles.segmentText, draft.type !== 'group' && styles.segmentTextActive]}>One-on-One</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.segmentItem, draft.type === 'group' && styles.segmentItemActive]}
                                onPress={() => updateDraft({ type: 'group' })}
                            >
                                <Text style={[styles.segmentText, draft.type === 'group' && styles.segmentTextActive]}>Group</Text>
                            </TouchableOpacity>
                        </View>

                        {draft.type === 'group' && (
                            <View style={[styles.fieldValueRow, { marginTop: SPACING.md }]}>
                                <MaterialCommunityIcons name="account-group-outline" size={19} color={COLORS.slate[500]} style={styles.fieldValueIcon} />
                                <TextInput
                                    style={styles.nameInput}
                                    value={draft.max_invitees ? String(draft.max_invitees) : ''}
                                    onChangeText={v => updateDraft({ max_invitees: parseInt(v, 10) || undefined })}
                                    placeholder="Max invitees"
                                    placeholderTextColor={COLORS.slate[400]}
                                    keyboardType="number-pad"
                                />
                            </View>
                        )}
                    </>
                ) : (
                    <>
                        <FieldBlock label="Booking link" onPress={handleCopyLink}>
                            <View style={styles.fieldValueRow}>
                                <MaterialCommunityIcons name="link-variant" size={19} color={COLORS.slate[500]} style={styles.fieldValueIcon} />
                                <Text style={styles.linkValue} numberOfLines={1}>{bookingUrl}</Text>
                                <MaterialCommunityIcons name="content-copy" size={16} color={COLORS.primary} />
                            </View>
                        </FieldBlock>

                        <FieldBlock label="Description" chevron onPress={() => setSheet('description')}>
                            <FieldValueRow icon="text" value={draft.description || 'Provide a meeting description'} placeholder={!draft.description} />
                        </FieldBlock>

                        <FieldBlock
                            label="Limits and buffers"
                            chevron
                            onPress={() => setSheet('limits')}
                        >
                            <FieldValueRow icon="clock-outline" value={`Buffer times, daily limit +${limitsSummaryCount} more`} />
                        </FieldBlock>

                        <FieldBlock label="Invitee form" chevron onPress={() => setSheet('questions')}>
                            <FieldValueRow
                                icon="clipboard-list-outline"
                                value={questionCount > 0 ? `${questionCount} question${questionCount > 1 ? 's' : ''}` : 'Invitee questions'}
                                placeholder={questionCount === 0}
                            />
                        </FieldBlock>

                        <FieldBlock label="Team" chevron onPress={() => setSheet('team')}>
                            <FieldValueRow
                                icon="account-group-outline"
                                value={teamCount > 0 ? `${teamCount} member${teamCount > 1 ? 's' : ''} assigned` : 'Assign teammates as hosts'}
                                placeholder={teamCount === 0}
                            />
                        </FieldBlock>

                        <View style={[styles.fieldValueRow, { marginTop: SPACING.lg }]}>
                            <MaterialCommunityIcons name="open-in-new" size={19} color={COLORS.slate[500]} style={styles.fieldValueIcon} />
                            <TextInput
                                style={styles.nameInput}
                                value={draft.redirect_url || ''}
                                onChangeText={redirect_url => updateDraft({ redirect_url })}
                                placeholder="Redirect URL after booking (optional)"
                                placeholderTextColor={COLORS.slate[400]}
                                autoCapitalize="none"
                            />
                        </View>
                    </>
                )}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} disabled={saving}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                    {saving ? <ActivityIndicator size="small" color={COLORS.white} /> : <Text style={styles.saveText}>Save</Text>}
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
            <QuestionsSheet
                visible={sheet === 'questions'}
                questions={draft.questions || []}
                onChange={updateQuestions}
                onClose={() => setSheet(null)}
            />
            <TeamSheet
                visible={sheet === 'team'}
                selected={draft.teamMembers || []}
                onChange={teamMembers => updateDraft({ teamMembers })}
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
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
    },
    topBarRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    toggleGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm + 2,
    },
    onOffText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600],
    },
    menuDropdown: {
        position: 'absolute',
        top: 48,
        right: SPACING.lg,
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingVertical: 4,
        zIndex: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 6,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
    },
    menuItemText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.danger,
        fontWeight: FONT_WEIGHTS.semibold,
    },
    screenTitle: {
        fontSize: 24,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
        paddingHorizontal: SPACING.lg,
        marginTop: SPACING.md,
        marginBottom: SPACING.lg,
        letterSpacing: -0.4,
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: SPACING.sm + 2,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    tabItemActive: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
    },
    tabTextActive: {
        color: COLORS.slate[900],
        fontWeight: FONT_WEIGHTS.bold,
    },
    content: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    fieldBlock: {
        paddingVertical: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
    },
    fieldLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    fieldLabel: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.slate[900],
    },
    fieldValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    fieldValueIcon: {
        width: 24,
    },
    fieldValueText: {
        flex: 1,
        fontSize: 17,
        color: COLORS.slate[900],
        fontWeight: FONT_WEIGHTS.semibold,
        paddingVertical: 0,
    },
    titleTouchable: {
        flex: 1,
    },
    fieldValuePlaceholder: {
        color: COLORS.slate[400],
        fontWeight: FONT_WEIGHTS.normal,
    },
    fieldValueBordered: {
        borderWidth: 1,
        borderColor: COLORS.slate[300],
        borderRadius: BORDER_RADIUS.sm,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.md,
    },
    linkValue: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        color: COLORS.primary,
        fontWeight: FONT_WEIGHTS.medium,
    },
    nameInput: {
        flex: 1,
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
        paddingVertical: 0,
        fontWeight: FONT_WEIGHTS.medium,
    },
    hostAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.slate[100],
        justifyContent: 'center',
        alignItems: 'center',
    },
    hostAvatarText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[600],
    },
    segmented: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.primary,
        overflow: 'hidden',
    },
    segmentItem: {
        flex: 1,
        paddingVertical: SPACING.sm + 2,
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRightWidth: 1,
        borderRightColor: COLORS.primary,
    },
    segmentItemActive: {
        backgroundColor: COLORS.primary,
    },
    segmentText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    segmentTextActive: {
        color: COLORS.white,
    },
    footer: {
        flexDirection: 'row',
        gap: SPACING.sm,
        padding: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    cancelBtn: {
        flex: 1,
        height: 40,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    saveBtn: {
        flex: 1,
        height: 40,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.info,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.white,
    },
});
