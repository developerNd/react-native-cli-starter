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
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { Meeting } from '../../types/meeting';
import { QuickActionModal } from '../../components/QuickActionModal';
import { updateLead, getLead, Lead } from '../../lib/api';


export default function MeetingDetailsScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { meeting: initialMeeting } = route.params as { meeting?: Meeting } || {};
    const [meeting, setMeeting] = React.useState<Meeting | undefined>(initialMeeting);
    const [quickActionVisible, setQuickActionVisible] = React.useState(false);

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

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'Date not set';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    };

    const formatTimeRange = (start?: string, end?: string) => {
        if (!start || !end) return 'Time not set';
        const s = new Date(start);
        const e = new Date(end);
        return `${s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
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
            Alert.alert('Error', 'Failed to update lead information');
        }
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
                            <Text style={styles.categoryText}>{meeting?.status?.toUpperCase() || 'SCHEDULED'}</Text>
                        </View>
                        <Text style={styles.subtext}>CRM Integration • #{meeting?.id || '882'}</Text>
                    </View>
                    <Text style={styles.title}>{meeting?.title || 'Enterprise Sales Strategy Review'}</Text>
                    {meeting?.description && (
                        <Text style={styles.descriptionText}>{meeting.description}</Text>
                    )}

                    <View style={styles.timeRow}>
                        <View style={styles.calendarIconBg}>
                            <MaterialIcons name="calendar-today" size={18} color={COLORS.primary} />
                        </View>
                        <View>
                            <Text style={styles.dayText}>{meeting ? formatDate(meeting.start_time) : 'Tomorrow'}</Text>
                            <Text style={styles.timeRangeText}>{meeting ? formatTimeRange(meeting.start_time, meeting.end_time) : '10:30 AM - 12:00 PM (1.5h)'}</Text>
                        </View>
                    </View>
                </View>

                {/* Primary Actions */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.joinBtn}>
                        <MaterialIcons name="videocam" size={24} color={COLORS.white} />
                        <Text style={styles.joinBtnText}>Join Meeting</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconActionBtn}>
                        <MaterialIcons name="share" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconActionBtn}>
                        <MaterialIcons name="edit" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                </View>

                {/* Location Card */}
                <View style={styles.locationCard}>
                    <View style={styles.mapPlaceholder}>
                        <View style={styles.pinBg}>
                            <MaterialIcons name="location-on" size={32} color={COLORS.white} />
                        </View>
                        {/* Static Map Mock - In real app use react-native-maps */}
                        <Image
                            source={{ uri: 'https://picsum.photos/seed/map/400/150' }}
                            style={styles.mapImage}
                        />
                    </View>
                    <View style={styles.locationInfo}>
                        <View style={styles.locationTextContainer}>
                            <Text style={styles.roomName}>{meeting?.location || 'Conference Room A-4'}</Text>
                            <Text style={styles.addressText}>{meeting?.location ? 'Location details available' : '300 Mission St, San Francisco'}</Text>
                        </View>
                        <TouchableOpacity style={styles.directionsBtn}>
                            <Text style={styles.directionsText}>Directions</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Attendees Section */}
                {meeting?.lead && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Lead Information</Text>
                            <TouchableOpacity
                                style={styles.editLeadBtn}
                                onPress={() => setQuickActionVisible(true)}
                            >
                                <MaterialIcons name="edit" size={16} color={COLORS.primary} />
                                <Text style={styles.editLeadText}>Update</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.attendeeList}>
                            <View style={styles.attendeeItem}>
                                <View style={[styles.initialsAvatar, { backgroundColor: COLORS.primary }]}>
                                    <Text style={styles.avatarText}>
                                        {meeting.lead.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles.attendeeInfo}>
                                    <Text style={styles.attendeeName}>{meeting.lead.name}</Text>
                                    <View style={styles.leadTags}>
                                        <View style={[styles.miniBadge, { backgroundColor: getStageStyle(meeting.lead.stage || 'Lead').bg }]}>
                                            <Text style={[styles.miniBadgeText, { color: getStageStyle(meeting.lead.stage || 'Lead').text }]}>{(meeting.lead.stage || 'LEAD').toUpperCase()}</Text>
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
                    </View>
                )}

                {/* Questionnaire Section */}
                {meeting?.questionnaire && meeting.questionnaire.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Event Questions & Answers</Text>
                        <View style={styles.agendaTimeline}>
                            {meeting.questionnaire.map((item, i, arr) => (
                                <View key={i} style={styles.agendaItem}>
                                    <View style={styles.timelineSidebar}>
                                        <View style={[styles.timelineNode, i === 0 && styles.activeNode]}>
                                            {i === 0 && <View style={styles.activeNodeDot} />}
                                        </View>
                                        {i < arr.length - 1 && <View style={styles.timelineLine} />}
                                    </View>
                                    <View style={styles.agendaContent}>
                                        <Text style={[styles.agendaTime, i === 0 && styles.activeAgendaTime]}>Q{i + 1}</Text>
                                        <Text style={styles.agendaTitle}>{item.question}</Text>
                                        <Text style={styles.agendaDesc}>{item.answer}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Notes Section */}
                <View style={[styles.section, { marginBottom: 60 }]}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Notes</Text>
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

                {meeting?.lead && (
                    <QuickActionModal
                        visible={quickActionVisible}
                        onClose={() => setQuickActionVisible(false)}
                        lead={meeting.lead as any} // Cast to any to handle type mismatch if any
                        onUpdate={handleUpdateLead}
                    />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // Slightly off-white background as seen in design
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 12,
        backgroundColor: COLORS.white,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backText: {
        fontSize: 16,
        color: COLORS.primary,
        marginLeft: -4,
    },
    navTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
    },
    moreBtn: {
        padding: 8,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    header: {
        padding: 24,
        backgroundColor: COLORS.white,
    },
    tagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    categoryBadge: {
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    categoryText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    subtext: {
        fontSize: 12,
        color: COLORS.muted,
        fontWeight: '500',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        lineHeight: 34,
        marginBottom: 24,
    },
    descriptionText: {
        fontSize: 15,
        color: COLORS.textSecondary,
        lineHeight: 22,
        marginBottom: 20,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    calendarIconBg: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    timeRangeText: {
        fontSize: 13,
        color: COLORS.muted,
        marginTop: 2,
    },
    actionRow: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        paddingBottom: 32,
        backgroundColor: COLORS.white,
        gap: 12,
    },
    joinBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        height: 54,
        borderRadius: 16,
        gap: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,

    },
    joinBtnText: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.white,
    },
    iconActionBtn: {
        width: 54,
        height: 54,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationCard: {
        margin: 24,
        backgroundColor: COLORS.white,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,

    },
    mapPlaceholder: {
        height: 150,
        backgroundColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    pinBg: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    locationTextContainer: {
        flex: 1,
    },
    roomName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    addressText: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 2,
    },
    directionsBtn: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    directionsText: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
    },
    section: {
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    countBadge: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    countText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.muted,
    },
    attendeeList: {
        gap: 12,
    },
    attendeeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarOffline: {
        opacity: 0.5,
    },
    statusDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#22C55E',
        borderWidth: 3,
        borderColor: COLORS.white,
    },
    attendeeInfo: {
        flex: 1,
        marginLeft: 16,
    },
    attendeeName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    attendeeRole: {
        fontSize: 11,
        color: COLORS.muted,
        fontWeight: '600',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontSize: 9,
        fontWeight: '900',
    },
    showAllBtn: {
        marginTop: 16,
        width: '100%',
        height: 52,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    showAllText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    agendaTimeline: {
        paddingLeft: 4,
    },
    agendaItem: {
        flexDirection: 'row',
        gap: 16,
    },
    timelineSidebar: {
        alignItems: 'center',
        width: 24,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 4,
    },
    timelineNode: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeNode: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    activeNodeDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: COLORS.primary,
        borderWidth: 2,
        borderColor: 'rgba(79, 70, 229, 0.2)',
    },
    agendaContent: {
        flex: 1,
        paddingBottom: 24,
    },
    agendaTime: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.muted,
        textTransform: 'uppercase',
    },
    activeAgendaTime: {
        color: COLORS.primary,
    },
    agendaTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 4,
    },
    agendaDesc: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
        marginTop: 8,
    },
    newNoteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(79, 70, 229, 0.08)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 4,
    },
    newNoteText: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
    },
    noteCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,

    },
    noteLeftAccent: {
        width: 4,
        backgroundColor: COLORS.primary,
    },
    noteContent: {
        flex: 1,
        padding: 20,
    },
    noteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    noteIconBg: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noteMeta: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 0.5,
    },
    noteText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 22,
        fontWeight: '500',
    },
    initialsAvatar: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '800',
    },
    leadTags: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
    },
    miniBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    miniBadgeText: {
        fontSize: 9,
        fontWeight: '800',
    },
    editLeadBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    editLeadText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
    actionCircleBtn: {
        padding: 8,
    }
});
