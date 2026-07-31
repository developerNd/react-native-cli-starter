import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Linking,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { Meeting } from '../../types/meeting';
import { QuickActionModal } from '../../components/QuickActionModal';
import { RescheduleModal } from '../../components/RescheduleModal';
import { AppModal, AppModalType } from '../../components/AppModal';
import { HostAssignModal } from '../../components/HostAssignModal';
import { EditableTextCard } from '../../components/EditableTextCard';
import { updateLead, getLead, Lead, deleteMeeting, rescheduleMeeting, assignMeetingHost, updateMeeting, TeamMember } from '../../lib/api';
import { toCallablePhone } from '../../lib/phone';


export default function MeetingDetailsScreen(props: any) {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { meeting: initialMeeting } = route.params as { meeting?: Meeting } || {};
    const [meeting, setMeeting] = React.useState<Meeting | undefined>(initialMeeting);
    const [quickActionVisible, setQuickActionVisible] = React.useState(false);
    const [rescheduleVisible, setRescheduleVisible] = React.useState(false);
    const [cancelConfirmVisible, setCancelConfirmVisible] = React.useState(false);
    const [cancelling, setCancelling] = React.useState(false);
    const [hostModalVisible, setHostModalVisible] = React.useState(false);
    const [resultModal, setResultModal] = React.useState<{ type: AppModalType; title: string; message?: string } | null>(null);

    const showResult = (type: AppModalType, title: string, message?: string) => {
        setResultModal({ type, title, message });
    };

    React.useEffect(() => {
        const fetchLeadDetails = async () => {
            if (meeting?.lead?.id && !meeting.lead.email) {
                try {
                    const fullLead = await getLead(meeting.lead.id);
                    if (fullLead) {
                        setMeeting(prev => prev ? ({
                            ...prev,
                            lead: fullLead
                        }) : prev);
                    }
                } catch (error) {
                    console.error('Error fetching lead details:', error);
                }
            }
        };
        fetchLeadDetails();
    }, [meeting?.lead?.id]);

    const safeParseDate = (dateString: string) => {
        if (!dateString) return new Date();
        if (dateString.includes('T') || dateString.includes('Z')) {
            return new Date(dateString);
        }
        return new Date(dateString.replace(' ', 'T') + 'Z');
    };

    const formatDateMinimal = (dateString?: string) => {
        if (!dateString) return 'Date not set';
        const date = safeParseDate(dateString);
        const day = date.getUTCDate();
        const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase();
        const year = date.getUTCFullYear();
        return `${day} ${month} ${year}`;
    };

    const formatTimeRange = (start?: string, end?: string) => {
        if (!start || !end) return 'Time not set';
        const s = safeParseDate(start);
        const e = safeParseDate(end);
        
        const options: Intl.DateTimeFormatOptions = { 
            hour: 'numeric', 
            minute: '2-digit', 
            hour12: true, 
            timeZone: 'UTC' 
        };
        
        return `${s.toLocaleTimeString('en-US', options)} - ${e.toLocaleTimeString('en-US', options)}`;
    };

    const handleUpdateLead = async (updates: Partial<Lead>) => {
        if (!meeting?.lead?.id) return;
        try {
            await updateLead(meeting.lead.id, updates);
            setMeeting(prev => prev ? ({
                ...prev,
                lead: {
                    ...prev.lead!,
                    ...updates
                }
            }) : prev);
        } catch (error) {
            console.error('Failed to update lead:', error);
            showResult('error', 'Error', 'Failed to update lead information');
        }
    };

    const handleCall = (phone?: string) => {
        if (!phone) {
            showResult('error', 'Error', 'No phone number available');
            return;
        }
        Linking.openURL(`tel:${toCallablePhone(phone)}`);
    };

    const handleWhatsApp = (phone?: string) => {
        if (!phone) {
            showResult('error', 'Error', 'No phone number available');
            return;
        }
        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`);
    };

    const handleCancelMeeting = () => {
        if (!meeting?.id) return;
        setCancelConfirmVisible(true);
    };

    const confirmCancelMeeting = async () => {
        if (!meeting?.id) return;
        try {
            setCancelling(true);
            const result = await deleteMeeting(meeting.id);
            setMeeting(prev => prev ? ({
                ...prev,
                status: result?.booking?.status || 'cancelled',
            }) : prev);
            setCancelConfirmVisible(false);
            showResult('success', 'Meeting Cancelled', 'This meeting has been marked as cancelled.');
        } catch (error: any) {
            setCancelConfirmVisible(false);
            showResult('error', 'Error', error?.message || 'Failed to cancel meeting');
        } finally {
            setCancelling(false);
        }
    };

    const handleReschedule = async (date: string, time: string) => {
        if (!meeting?.id) return;
        try {
            const start = safeParseDate(meeting.start_time);
            const end = safeParseDate(meeting.end_time);
            const durationMinutes = Math.max(15, Math.round((end.getTime() - start.getTime()) / 60000));

            const result = await rescheduleMeeting(meeting.id, date, time, durationMinutes);
            const updatedBooking = result?.booking;

            setMeeting(prev => prev ? ({
                ...prev,
                start_time: updatedBooking?.start_time || prev.start_time,
                end_time: updatedBooking?.end_time || prev.end_time,
                status: updatedBooking?.status || 'confirmed',
            }) : prev);

            setRescheduleVisible(false);
            showResult('success', 'Success', 'Meeting rescheduled successfully.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to reschedule meeting');
        }
    };

    const handleAssignHost = async (member: TeamMember | null) => {
        if (!meeting?.id) return;
        try {
            const result = await assignMeetingHost(meeting.id, member?.id ?? null);
            const updatedBooking = result?.booking;
            setMeeting(prev => prev ? ({
                ...prev,
                user_id: updatedBooking?.user_id ?? member?.id ?? null,
                assigned_to: member ? { id: member.id, name: member.name, email: member.email } : null,
            }) : prev);
            setHostModalVisible(false);
            showResult('success', 'Success', member ? `Assigned to ${member.name}.` : 'Host unassigned.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to assign host');
        }
    };

    const handleSaveNotes = async (notes: string) => {
        if (!meeting?.id) return;
        await updateMeeting(meeting.id, { notes });
        setMeeting(prev => prev ? ({ ...prev, notes }) : prev);
    };

    const handleSaveOutcome = async (outcome: string) => {
        if (!meeting?.id) return;
        await updateMeeting(meeting.id, { outcome });
        setMeeting(prev => prev ? ({ ...prev, outcome }) : prev);
    };

    const getStageStyle = (stage: string) => {
        switch (stage) {
            case 'Lead':
            case 'New':
                return { bg: '#DBEAFE', text: '#1E40AF' };
            case 'Appointment Booked':
                return { bg: '#F3E8FF', text: '#6B21A8' };
            case 'Qualified':
                return { bg: '#DCFCE7', text: '#166534' };
            case 'Disqualified':
                return { bg: '#FEE2E2', text: '#991B1B' };
            case 'Not Connected':
                return { bg: '#F3F4F6', text: '#1F2937' };
            case 'Deal Closed':
                return { bg: '#D1FAE5', text: '#065F46' };
            case 'DNP':
                return { bg: '#FFEDD5', text: '#9A3412' };
            case 'Follow Up':
                return { bg: '#CFFAFE', text: '#155E75' };
            case 'Call Back':
                return { bg: '#E0E7FF', text: '#3730A3' };
            case 'Consultation':
                return { bg: '#EDE9FE', text: '#5B21B6' };
            case 'Not Interested':
                return { bg: '#FFE4E6', text: '#9F1239' };
            case 'Broadcast Done':
                return { bg: '#CCFBF1', text: '#115E59' };
            case 'Wrong Number':
                return { bg: '#FEE2E2', text: '#991B1B' };
            case 'Payment Received':
                return { bg: '#DCFCE7', text: '#166534' };
            default:
                return { bg: '#F1F5F9', text: '#64748B' };
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Event Details" showBack />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Header Information */}
                <View style={styles.header}>
                    <View style={styles.tagRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={[styles.categoryText, { color: COLORS.textSecondary }]}>#{meeting?.id || '882'}</Text>
                        </View>
                        <View style={[styles.categoryBadge, meeting?.status === 'cancelled' && styles.categoryBadgeCancelled]}>
                            <Text style={[styles.categoryText, meeting?.status === 'cancelled' && styles.categoryTextCancelled]}>
                                {meeting?.status?.toUpperCase() || 'SCHEDULED'}
                            </Text>
                        </View>
                    </View>
                    
                    <Text style={styles.title}>{meeting?.title || 'Enterprise Sales Strategy Review'}</Text>
                    
                    <View style={styles.timeRow}>
                        <View style={styles.timeItem}>
                            <MaterialIcons name="calendar-today" size={14} color={COLORS.muted} />
                            <Text style={styles.timeItemText}>{formatDateMinimal(meeting?.start_time)}</Text>
                        </View>
                        <View style={styles.dotSeparator} />
                        <View style={styles.timeItem}>
                            <MaterialIcons name="access-time" size={14} color={COLORS.muted} />
                            <Text style={styles.timeItemText}>{formatTimeRange(meeting?.start_time, meeting?.end_time)}</Text>
                        </View>
                    </View>

                    <View style={styles.descriptionContainer}>
                        <Text style={styles.descriptionText}>
                            {meeting?.description || 'No additional description provided for this meeting.'}
                        </Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.actionRow}>
                        {meeting?.meeting_link && (
                            <TouchableOpacity 
                                style={styles.joinBtn}
                                onPress={() => Linking.openURL(meeting.meeting_link!)}
                            >
                                <MaterialIcons name="videocam" size={18} color={COLORS.white} />
                                <Text style={styles.joinBtnText}>Join</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity 
                            style={styles.iconActionBtn}
                            onPress={() => handleCall(meeting?.lead?.phone)}
                        >
                            <MaterialIcons name="call" size={20} color={COLORS.slate[700]} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconActionBtn}
                            onPress={() => handleWhatsApp(meeting?.lead?.phone)}
                        >
                            <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                        </TouchableOpacity>
                    </View>

                    {meeting?.status !== 'cancelled' && meeting?.status !== 'completed' && (
                        <View style={styles.manageRow}>
                            <TouchableOpacity
                                style={styles.rescheduleBtn}
                                onPress={() => setRescheduleVisible(true)}
                                disabled={cancelling}
                            >
                                <MaterialIcons name="event-repeat" size={16} color={COLORS.primary} />
                                <Text style={styles.rescheduleBtnText}>Reschedule</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={handleCancelMeeting}
                                disabled={cancelling}
                            >
                                <MaterialIcons name="event-busy" size={16} color={COLORS.danger} />
                                <Text style={styles.cancelBtnText}>{cancelling ? 'Cancelling...' : 'Cancel Meeting'}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Lead Section */}
                {meeting?.lead && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>ATTENDEE</Text>
                        <View style={styles.attendeeItem}>
                            <View style={styles.attendeeInfo}>
                                <Text style={styles.attendeeName}>{meeting.lead.name}</Text>
                                <View style={styles.leadTags}>
                                    <View style={[styles.miniBadge, { backgroundColor: getStageStyle(meeting.lead.stage || 'Lead').bg }]}>
                                        <Text style={[styles.miniBadgeText, { color: getStageStyle(meeting.lead.stage || 'Lead').text }]}>
                                            {(meeting.lead.stage || 'LEAD').toUpperCase()}
                                        </Text>
                                    </View>
                                    <Text style={styles.attendeeRole}>{meeting.lead.phone}</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                style={styles.actionCircleBtn}
                                onPress={() => setQuickActionVisible(true)}
                            >
                                <MaterialIcons name="more-vert" size={20} color={COLORS.muted} />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Host Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>HOST</Text>
                    <View style={styles.attendeeItem}>
                        <View style={[styles.avatar, { backgroundColor: meeting?.assigned_to ? COLORS.primaryLight : COLORS.slate[100] }]}>
                            {meeting?.assigned_to ? (
                                <Text style={[styles.avatarText, { color: COLORS.primary }]}>
                                    {meeting.assigned_to.name?.charAt(0)?.toUpperCase() || '?'}
                                </Text>
                            ) : (
                                <MaterialIcons name="person-off" size={18} color={COLORS.slate[400]} />
                            )}
                        </View>
                        <View style={styles.attendeeInfo}>
                            <Text style={styles.attendeeName}>{meeting?.assigned_to?.name || 'Unassigned'}</Text>
                            {meeting?.assigned_to?.email && (
                                <Text style={styles.attendeeRole}>{meeting.assigned_to.email}</Text>
                            )}
                        </View>
                        <TouchableOpacity
                            style={styles.actionCircleBtn}
                            onPress={() => setHostModalVisible(true)}
                        >
                            <MaterialIcons name="swap-horiz" size={20} color={COLORS.muted} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Questionnaire Section */}
                {meeting?.questionnaire && meeting.questionnaire.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionLabel}>QUESTIONS & ANSWERS</Text>
                        <View style={styles.qnaList}>
                            {meeting.questionnaire.map((item, i) => (
                                <View key={i} style={styles.qnaItem}>
                                    <Text style={styles.questionText}>Q: {item.question}</Text>
                                    <Text style={styles.answerText}>{item.answer}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Meeting Notes & Outcome */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>MEETING NOTES</Text>
                    <EditableTextCard
                        label="Notes"
                        value={meeting?.notes}
                        placeholder="Add meeting notes..."
                        onSave={handleSaveNotes}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>OUTCOME</Text>
                    <EditableTextCard
                        label="Outcome"
                        value={meeting?.outcome}
                        placeholder="Add meeting outcome..."
                        onSave={handleSaveOutcome}
                    />
                </View>

                {/* Lead Notes Section */}
                <View style={[styles.section, { marginBottom: 60 }]}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Lead Notes</Text>
                        <TouchableOpacity
                            style={styles.newNoteBtn}
                            onPress={() => setQuickActionVisible(true)}
                        >
                            <MaterialIcons name="add" size={16} color={COLORS.primary} />
                            <Text style={styles.newNoteText}>New Note</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.noteCard}>
                        <View style={styles.noteLeftAccent} />
                        <View style={styles.noteContent}>
                            <View style={styles.noteHeader}>
                                <View style={styles.noteIconBg}>
                                    <MaterialIcons name="description" size={14} color={COLORS.primary} />
                                </View>
                                <Text style={styles.noteMeta}>QUICK RECAP</Text>
                            </View>
                            <Text style={styles.noteText}>
                                {meeting?.lead?.notes || 'Tap "New Note" to add internal comments or meeting highlights to this lead.'}
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {meeting?.lead && (
                <QuickActionModal
                    visible={quickActionVisible}
                    onClose={() => setQuickActionVisible(false)}
                    lead={meeting.lead as any} // Cast to any to handle type mismatch if any
                    onUpdate={handleUpdateLead}
                />
            )}

            <RescheduleModal
                visible={rescheduleVisible}
                onClose={() => setRescheduleVisible(false)}
                onConfirm={handleReschedule}
            />

            <AppModal
                visible={cancelConfirmVisible}
                type="confirm"
                title="Cancel Meeting"
                message="Are you sure you want to cancel this meeting? This cannot be undone."
                confirmText="Cancel Meeting"
                cancelText="Keep Meeting"
                destructive
                loading={cancelling}
                onConfirm={confirmCancelMeeting}
                onDismiss={() => setCancelConfirmVisible(false)}
            />

            <AppModal
                visible={!!resultModal}
                type={resultModal?.type || 'info'}
                title={resultModal?.title || ''}
                message={resultModal?.message}
                onDismiss={() => setResultModal(null)}
            />

            <HostAssignModal
                visible={hostModalVisible}
                currentHostId={meeting?.user_id}
                onClose={() => setHostModalVisible(false)}
                onSelect={handleAssignHost}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    header: {
        padding: 24,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    tagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    categoryBadge: {
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    categoryBadgeCancelled: {
        backgroundColor: COLORS.dangerLight,
        borderColor: COLORS.dangerLight,
    },
    categoryTextCancelled: {
        color: COLORS.danger,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.slate[800],
        lineHeight: 32,
        marginBottom: 16,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    timeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    timeItemText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '600',
    },
    dotSeparator: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#CBD5E1',
    },
    descriptionContainer: {
        paddingVertical: 12,
        marginBottom: 20,
    },
    descriptionText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 22,
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginBottom: 20,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    joinBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        height: 44,
        borderRadius: 12,
        gap: 8,
    },
    joinBtnText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '700',
    },
    iconActionBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    manageRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 12,
    },
    rescheduleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.primary,
        gap: 6,
    },
    rescheduleBtnText: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '700',
    },
    cancelBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.danger,
        gap: 6,
    },
    cancelBtnText: {
        color: COLORS.danger,
        fontSize: 13,
        fontWeight: '700',
    },
    section: {
        paddingHorizontal: 24,
        paddingTop: 32,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 1.5,
        marginBottom: 16,
    },
    attendeeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '800',
    },
    attendeeInfo: {
        flex: 1,
    },
    attendeeName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.slate[800],
        marginBottom: 2,
    },
    leadTags: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    miniBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    miniBadgeText: {
        fontSize: 9,
        fontWeight: '800',
    },
    attendeeRole: {
        fontSize: 12,
        color: COLORS.muted,
        fontWeight: '500',
    },
    actionCircleBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    qnaList: {
        gap: 12,
    },
    qnaItem: {
        backgroundColor: COLORS.white,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    questionText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.slate[800],
        marginBottom: 8,
        lineHeight: 18,
    },
    answerText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.slate[800],
    },
    newNoteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    newNoteText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
    noteCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingVertical: 8,
    },
    noteLeftAccent: {
        width: 4,
        backgroundColor: COLORS.primary,
    },
    noteContent: {
        flex: 1,
        padding: 16,
    },
    noteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    noteIconBg: {
        width: 24,
        height: 24,
        borderRadius: 6,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noteMeta: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.muted,
    },
    noteText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },
});
