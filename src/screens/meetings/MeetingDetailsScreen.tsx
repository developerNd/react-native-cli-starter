import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
    Share,
    Image,
    Dimensions,
    Clipboard,
    PermissionsAndroid,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getLead, deleteMeeting, rescheduleMeeting, assignMeetingHost, updateMeeting, TeamMember } from '../../lib/api';
import { COLORS } from '../../constants/theme';
import { MeetingActionSheet } from '../../components/MeetingActionSheet';
import { EditableTextCard } from '../../components/EditableTextCard';
import { RescheduleModal } from '../../components/RescheduleModal';
import { AppModal, AppModalType } from '../../components/AppModal';
import { HostAssignModal } from '../../components/HostAssignModal';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import { toCallablePhone } from '../../lib/phone';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { WhatsAppActionSheet } from '../../components/WhatsAppActionSheet';

const calendarImage = require('../../assets/images/meeting_calendar.png');

type TabType = 'details' | 'questions' | 'notes';

export default function MeetingDetailsScreen(props: any) {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const screenWidth = Dimensions.get('window').width;
    const scrollViewRef = useRef<ScrollView>(null);
    const { meeting: initialMeeting, isHistory = false } = route.params as { meeting?: any, isHistory?: boolean } || {};

    const [meeting, setMeeting] = useState<any>(initialMeeting);
    const [activeTab, setActiveTab] = useState<TabType>('details');
    const [actionSheetVisible, setActionSheetVisible] = useState(false);
    const [rescheduleVisible, setRescheduleVisible] = useState(false);
    const [hostAssignVisible, setHostAssignVisible] = useState(false);
    const [cancelConfirmVisible, setCancelConfirmVisible] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [resultModal, setResultModal] = useState<{ type: AppModalType; title: string; message?: string } | null>(null);
    const [copied, setCopied] = useState(false);
    const [whatsAppSheetVisible, setWhatsAppSheetVisible] = useState(false);
    const [whatsAppPhone, setWhatsAppPhone] = useState('');

    const showResult = (type: AppModalType, title: string, message?: string) => {
        setResultModal({ type, title, message });
    };

    useEffect(() => {
        const fetchLeadDetails = async () => {
            if (meeting?.lead?.id && !meeting.lead.email) {
                try {
                    const fullLead = await getLead(meeting.lead.id);
                    if (fullLead) {
                        setMeeting((prev: any) => prev ? ({ ...prev, lead: { ...prev.lead, ...fullLead } }) : prev);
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
        if (dateString.includes('T') || dateString.includes('Z')) return new Date(dateString);
        return new Date(dateString.replace(' ', 'T') + 'Z');
    };

    const formatFullDate = (dateString?: string) => {
        if (!dateString) return 'Date not set';
        return safeParseDate(dateString).toLocaleDateString('en-US', {
            weekday: 'short', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
        });
    };

    const formatTimeRange = (start?: string, end?: string) => {
        if (!start || !end) return 'Time not set';
        const opts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' };
        return `${safeParseDate(start).toLocaleTimeString('en-US', opts)} - ${safeParseDate(end).toLocaleTimeString('en-US', opts)}`;
    };

    const getDuration = (start?: string, end?: string) => {
        if (!start || !end) return 30;
        return Math.max(15, Math.round((safeParseDate(end).getTime() - safeParseDate(start).getTime()) / 60000));
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'confirmed': case 'scheduled': return '#8B5CF6';
            case 'completed': return COLORS.success;
            case 'cancelled': return COLORS.danger;
            case 'rescheduled': return COLORS.warning;
            default: return COLORS.slate[400];
        }
    };

    const handleShare = async () => {
        setActionSheetVisible(false);
        const link = meeting?.meeting_link || `https://leadbajaar.com/m/${meeting?.id}`;
        try { await Share.share({ message: `Join our meeting: ${link}` }); } catch (e) {}
    };

    const handleCancelMeeting = () => {
        setActionSheetVisible(false);
        setTimeout(() => setCancelConfirmVisible(true), 500);
    };

    const confirmCancelMeeting = async () => {
        if (!meeting?.id) return;
        try {
            setCancelling(true);
            const result = await deleteMeeting(meeting.id);
            setMeeting((prev: any) => prev ? ({ ...prev, status: result?.booking?.status || 'cancelled' }) : prev);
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
            const durationMinutes = getDuration(meeting.start_time, meeting.end_time);
            const result = await rescheduleMeeting(meeting.id, date, time, durationMinutes);
            const updatedBooking = result?.booking;
            setMeeting((prev: any) => prev ? ({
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

    const handleSaveNotes = async (notes: string) => {
        if (!meeting?.id) return;
        try {
            await updateMeeting(meeting.id, { notes });
            setMeeting((prev: any) => prev ? ({ ...prev, notes }) : prev);
            showResult('success', 'Saved', 'Meeting notes updated successfully.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to save notes');
            throw error;
        }
    };

    const handleSaveOutcome = async (outcome: string) => {
        if (!meeting?.id) return;
        try {
            await updateMeeting(meeting.id, { outcome });
            setMeeting((prev: any) => prev ? ({ ...prev, outcome }) : prev);
            showResult('success', 'Saved', 'Meeting outcome updated successfully.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to save outcome');
            throw error;
        }
    };

    const handleAssignHost = async (member: TeamMember | null) => {
        if (!meeting?.id) return;
        try {
            const result = await assignMeetingHost(meeting.id, member?.id ?? null);
            const updatedBooking = result?.booking;
            setMeeting((prev: any) => prev ? ({
                ...prev,
                user_id: updatedBooking?.user_id ?? member?.id ?? null,
                assigned_to: member ? { id: member.id, name: member.name, email: member.email } : null,
            }) : prev);
            setHostAssignVisible(false);
            showResult('success', 'Success', member ? `Assigned to ${member.name}.` : 'Host unassigned.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to assign host');
        }
    };

    const handleCall = async (phone: string) => {
        if (!phone) {
            showResult('error', 'Error', 'No phone number available');
            return;
        }
        
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CALL_PHONE,
                    {
                        title: 'Phone Call Permission',
                        message: 'This app needs access to make phone calls directly.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    RNImmediatePhoneCall.immediatePhoneCall(toCallablePhone(phone));
                    return;
                }
            }
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        } catch (error) {
            console.warn(error);
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        }
    };

    const handleWhatsApp = (phone: string) => {
        if (!phone) {
            showResult('error', 'Error', 'No phone number available');
            return;
        }
        setWhatsAppPhone(phone);
        setWhatsAppSheetVisible(true);
    };

    const manageOptions = [
        { key: 'reschedule', label: 'Reschedule invitee', icon: 'calendar-outline', onPress: () => { setActionSheetVisible(false); setTimeout(() => setRescheduleVisible(true), 500); } },
        { key: 'share', label: 'Share rescheduling link', icon: 'share-social-outline', onPress: handleShare },
        { key: 'cancel', label: 'Cancel meeting', icon: 'trash-outline', onPress: handleCancelMeeting }
    ];

    const IconBadge = ({ name, library = 'ion' }: { name: string; library?: 'ion' | 'mat' }) => (
        <View style={styles.iconBadge}>
            {library === 'mat'
                ? <MaterialIcons name={name} size={18} color={COLORS.brand} />
                : <Icon name={name} size={18} color={COLORS.brand} />}
        </View>
    );

    const renderDetails = () => (
        <View style={styles.tabContent}>
            <View style={styles.sectionCard}>
                <View style={styles.cardHeaderRow}>
                    <IconBadge name="calendar-outline" />
                    <Text style={styles.cardSectionTitle}>MEETING DETAILS</Text>
                </View>
                <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                        <IconBadge name="videocam-outline" />
                        <View style={styles.detailText}>
                            <Text style={styles.detailLabel}>Meeting type</Text>
                            <Text style={styles.detailValue}>{meeting?.location || 'Video'}</Text>
                        </View>
                    </View>
                    <View style={styles.detailItem}>
                        <IconBadge name="time-outline" />
                        <View style={styles.detailText}>
                            <Text style={styles.detailLabel}>Duration</Text>
                            <Text style={styles.detailValue}>{getDuration(meeting?.start_time, meeting?.end_time)} Min Meeting</Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.sectionCard}>
                <View style={styles.cardHeaderRow}>
                    <IconBadge name="person-outline" />
                    <Text style={styles.cardSectionTitle}>HOST</Text>
                </View>
                <TouchableOpacity style={styles.hostRow} onPress={() => !isHistory && setHostAssignVisible(true)} disabled={isHistory}>
                    <View style={styles.hostAvatar}>
                        <Text style={styles.hostInitials}>{meeting?.assigned_to?.name?.substring(0, 2).toUpperCase() || 'SA'}</Text>
                    </View>
                    <Text style={styles.hostName}>{meeting?.assigned_to?.name || 'Super Admin'}</Text>
                    <View style={styles.hostBadge}><Text style={styles.hostBadgeText}>Host</Text></View>
                    <View style={{ flex: 1 }} />
                    {!isHistory && <Icon name="chevron-forward" size={18} color={COLORS.slate[400]} />}
                </TouchableOpacity>
            </View>

            <View style={styles.sectionCard}>
                <View style={styles.cardHeaderRow}>
                    <IconBadge name="people-outline" />
                    <Text style={styles.cardSectionTitle}>INVITE DETAILS</Text>
                </View>
                <View style={styles.inviteeRow}>
                    <View style={styles.inviteeAvatar}>
                        <Text style={styles.inviteeInitials}>{meeting?.lead?.name?.charAt(0).toUpperCase() || '?'}</Text>
                    </View>
                    <View>
                        <Text style={styles.inviteeName}>{meeting?.lead?.name || 'Guest'}</Text>
                        <View style={styles.confirmedBadge}>
                            <Icon name="checkmark" size={11} color="#16a34a" />
                            <Text style={styles.confirmedText}>{meeting?.status ? meeting.status.charAt(0).toUpperCase() + meeting.status.slice(1).replace('_', '-') : 'Confirmed'}</Text>
                        </View>
                    </View>
                </View>
                {!!meeting?.lead?.email && (
                    <View style={styles.metaRow}>
                        <View style={styles.metaIconWrap}><Icon name="mail-outline" size={16} color={COLORS.slate[500]} /></View>
                        <View>
                            <Text style={styles.metaLabel}>Email</Text>
                            <Text style={[styles.metaValue, { color: COLORS.brand }]}>{meeting.lead.email}</Text>
                        </View>
                    </View>
                )}
                {!!meeting?.lead?.phone && (
                    <View style={[styles.metaRow, { marginTop: 12 }]}>
                        <View style={styles.metaIconWrap}><Icon name="call-outline" size={16} color={COLORS.slate[500]} /></View>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View>
                                <Text style={styles.metaLabel}>Phone</Text>
                                <Text style={styles.metaValue}>{meeting.lead.phone}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
                                <TouchableOpacity onPress={() => { Clipboard.setString(meeting.lead.phone); setCopied(true); setTimeout(() => setCopied(false), 2000); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                <MaterialIcons name={copied ? "check" : "content-copy"} size={20} color={copied ? "#10B981" : "#000000"} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleCall(meeting.lead.phone)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                <MaterialIcons name="phone" size={20} color="#2563eb" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleWhatsApp(meeting.lead.phone)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                            </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
                {!!meeting?.timezone && (
                    <View style={styles.metaRow}>
                        <View style={styles.metaIconWrap}><Icon name="globe-outline" size={16} color={COLORS.slate[500]} /></View>
                        <View>
                            <Text style={styles.metaLabel}>Time Zone</Text>
                            <Text style={styles.metaValue}>{meeting.timezone}</Text>
                        </View>
                    </View>
                )}
            </View>
        </View>
    );

    const renderQuestions = () => (
        <View style={styles.tabContent}>
            {meeting?.questionnaire && meeting.questionnaire.length > 0 ? (
                meeting.questionnaire.map((item: any, i: number) => (
                    <View key={i} style={styles.sectionCard}>
                        <Text style={styles.questionText}>{item.question}</Text>
                        {item.question?.toLowerCase().includes('phone') && item.answer ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                <Text style={[styles.answerText, { marginBottom: 0 }]}>{item.answer}</Text>
                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    <TouchableOpacity onPress={() => { Clipboard.setString(item.answer); setCopied(true); setTimeout(() => setCopied(false), 2000); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <MaterialIcons name={copied ? "check" : "content-copy"} size={20} color={copied ? "#10B981" : "#000000"} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleCall(item.answer)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <MaterialIcons name="phone" size={20} color="#2563eb" />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleWhatsApp(item.answer)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <Text style={styles.answerText}>{item.answer || 'No answer provided'}</Text>
                        )}
                    </View>
                ))
            ) : (
                <View style={styles.emptyState}>
                    <Icon name="help-circle-outline" size={56} color={COLORS.muted} />
                    <Text style={styles.emptyTitle}>No responses yet</Text>
                    <Text style={styles.emptyText}>Questions answered by the invitee will appear here.</Text>
                </View>
            )}
        </View>
    );

    const renderNotes = () => (
        <View style={styles.tabContent}>
            <EditableTextCard label="Meeting Notes" value={meeting?.notes} placeholder="Add meeting notes..." onSave={handleSaveNotes} readonly={isHistory} />
            <View style={{ height: 16 }} />
            <EditableTextCard label="Outcome" value={meeting?.outcome} placeholder="Add meeting outcome..." onSave={handleSaveOutcome} readonly={isHistory} />
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTopRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Icon name="chevron-back" size={22} color={COLORS.brand} />
                    </TouchableOpacity>
                </View>
                <View style={styles.headerContentRow}>
                    <View style={styles.headerLeft}>
                        <View style={styles.titleRow}>
                            <View style={[styles.statusDot, { backgroundColor: getStatusColor(meeting?.status) }]} />
                            <Text style={styles.headerTitle} numberOfLines={2}>{meeting?.title || 'Meeting'}</Text>
                        </View>
                        <View style={styles.metaInfoRow}>
                            <Icon name="calendar-outline" size={14} color={COLORS.slate[500]} />
                            <Text style={styles.metaInfoText}>{formatFullDate(meeting?.start_time)}</Text>
                        </View>
                        <View style={styles.metaInfoRow}>
                            <Icon name="time-outline" size={14} color={COLORS.slate[500]} />
                            <Text style={styles.metaInfoText}>{formatTimeRange(meeting?.start_time, meeting?.end_time)}</Text>
                        </View>
                        {!!meeting?.timezone && (
                            <View style={styles.metaInfoRow}>
                                <Icon name="globe-outline" size={14} color={COLORS.slate[500]} />
                                <Text style={styles.metaInfoText}>{meeting.timezone}</Text>
                            </View>
                        )}
                    </View>
                    <Image source={calendarImage} style={styles.calendarImage} resizeMode="contain" />
                </View>
            </View>

            {/* Body */}
            <View style={styles.body}>
            {/* Tabs */}
            <View style={styles.tabContainer}>
                {(['details', 'questions', 'notes'] as TabType[]).map((tab, idx) => (
                    <TouchableOpacity 
                        key={tab} 
                        style={[styles.tab, activeTab === tab && styles.activeTab]} 
                        onPress={() => {
                            setActiveTab(tab);
                            scrollViewRef.current?.scrollTo({ x: idx * screenWidth, animated: true });
                        }}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Content */}
            <ScrollView 
                ref={scrollViewRef}
                horizontal 
                pagingEnabled 
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                    const page = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
                    const tabs: TabType[] = ['details', 'questions', 'notes'];
                    if (tabs[page] && tabs[page] !== activeTab) {
                        setActiveTab(tabs[page]);
                    }
                }}
            >
                <View style={{ width: screenWidth }}>
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        {renderDetails()}
                    </ScrollView>
                </View>
                <View style={{ width: screenWidth }}>
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        {renderQuestions()}
                    </ScrollView>
                </View>
                <View style={{ width: screenWidth }}>
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                        {renderNotes()}
                    </ScrollView>
                </View>
            </ScrollView>

            {/* Footer */}
            {!isHistory && (
                <View style={styles.footer}>
                    <View style={styles.actionBar}>
                        <TouchableOpacity style={styles.actionBtnBrand} onPress={() => setRescheduleVisible(true)}>
                            <Icon name="calendar-outline" size={18} color={COLORS.white} />
                            <Text style={styles.actionBtnBrandText}>Reschedule</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtnOutline} onPress={() => setHostAssignVisible(true)}>
                            <Icon name="person-add-outline" size={18} color={COLORS.brand} />
                            <Text style={styles.actionBtnOutlineText}>Assign Host</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtnDanger} onPress={handleCancelMeeting}>
                            <Icon name="close-circle-outline" size={18} color={COLORS.danger} />
                            <Text style={styles.actionBtnDangerText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
            </View>

            {/* Modals */}
            <MeetingActionSheet visible={actionSheetVisible} onClose={() => setActionSheetVisible(false)} title="Manage meeting" items={manageOptions} />
            <RescheduleModal visible={rescheduleVisible} onClose={() => setRescheduleVisible(false)} onConfirm={handleReschedule} />
            <HostAssignModal
                visible={hostAssignVisible}
                currentHostId={meeting?.user_id}
                onClose={() => setHostAssignVisible(false)}
                onSelect={handleAssignHost}
            />
            <AppModal
                visible={cancelConfirmVisible}
                type="confirm"
                title="Cancel Meeting"
                message="Are you sure you want to cancel this meeting? This action cannot be undone."
                confirmText={cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                cancelText="No, Keep It"
                onConfirm={confirmCancelMeeting}
                onDismiss={() => setCancelConfirmVisible(false)}
            />
            {resultModal && (
                <AppModal
                    visible={true}
                    type={resultModal.type}
                    title={resultModal.title}
                    message={resultModal.message}
                    confirmText="OK"
                    onConfirm={() => setResultModal(null)}
                    onDismiss={() => setResultModal(null)}
                />
            )}
            
            <WhatsAppActionSheet
                visible={whatsAppSheetVisible}
                onClose={() => setWhatsAppSheetVisible(false)}
                phone={whatsAppPhone}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.brandLight },
    body: { flex: 1, backgroundColor: COLORS.white },

    /* Header */
    header: { backgroundColor: COLORS.brandLight, paddingHorizontal: 16, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(232,76,58,0.12)' },
    headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, marginBottom: 8 },
    backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.brandOverlay, justifyContent: 'center', alignItems: 'center' },
    menuBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.slate[100], justifyContent: 'center', alignItems: 'center' },
    headerContentRow: { flexDirection: 'row', alignItems: 'flex-start' },
    headerLeft: { flex: 1, paddingRight: 8 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
    statusDot: { width: 12, height: 12, borderRadius: 6 },
    headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, flex: 1, lineHeight: 28 },
    metaInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    metaInfoText: { fontSize: 13, color: COLORS.slate[600], fontWeight: '500' },
    calendarImage: { width: 110, height: 110, marginTop: -8 },

    /* Tabs */
    tabContainer: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.slate[200] },
    tab: { flex: 1, paddingVertical: 13, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    activeTab: { borderBottomColor: COLORS.brand },
    tabText: { fontSize: 14, fontWeight: '500', color: COLORS.slate[500] },
    activeTabText: { color: COLORS.brand, fontWeight: '700' },

    /* Scroll */
    scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 160 },
    tabContent: { gap: 12 },

    /* Cards */
    sectionCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
    cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    cardSectionTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text, letterSpacing: 0.5 },
    iconBadge: { width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.brandOverlay, justifyContent: 'center', alignItems: 'center' },

    /* Details grid */
    detailsGrid: { flexDirection: 'row', gap: 12 },
    detailItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    detailText: { flex: 1 },
    detailLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '500', marginBottom: 2 },
    detailValue: { fontSize: 13, color: COLORS.text, fontWeight: '700' },

    /* Host */
    hostRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    hostAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brandOverlay, alignItems: 'center', justifyContent: 'center' },
    hostInitials: { fontSize: 14, fontWeight: '800', color: COLORS.brand },
    hostName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
    hostBadge: { backgroundColor: COLORS.brandOverlay, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
    hostBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.brand },

    /* Invitee */
    inviteeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
    inviteeAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brandOverlay, alignItems: 'center', justifyContent: 'center' },
    inviteeInitials: { fontSize: 15, fontWeight: '800', color: COLORS.brand },
    inviteeName: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
    confirmedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#dcfce7', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
    confirmedText: { fontSize: 11, fontWeight: '700', color: '#16a34a' },
    metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 4 },
    metaIconWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: COLORS.slate[100], justifyContent: 'center', alignItems: 'center', marginTop: 2 },
    metaLabel: { fontSize: 11, color: COLORS.muted, fontWeight: '500', marginBottom: 2 },
    metaValue: { fontSize: 14, color: COLORS.text, fontWeight: '600' },

    /* Q&A */
    questionText: { fontSize: 13, fontWeight: '600', color: COLORS.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.3 },
    answerText: { fontSize: 15, color: COLORS.text, fontWeight: '500', lineHeight: 22 },

    /* Empty */
    emptyState: { alignItems: 'center', paddingVertical: 48 },
    emptyTitle: { marginTop: 16, fontSize: 17, fontWeight: '700', color: COLORS.text },
    emptyText: { marginTop: 6, fontSize: 14, color: COLORS.slate[400], textAlign: 'center', lineHeight: 20 },

    /* Footer */
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.white, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24, borderTopWidth: 1, borderTopColor: COLORS.border },
    actionBar: { flexDirection: 'row', gap: 10 },
    actionBtnBrand: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.brand, paddingVertical: 13, borderRadius: 12 },
    actionBtnBrandText: { fontSize: 13, fontWeight: '700', color: COLORS.white },
    actionBtnOutline: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.brandOverlay, paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: COLORS.brandLight },
    actionBtnOutlineText: { fontSize: 13, fontWeight: '700', color: COLORS.brand },
    actionBtnDanger: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#FFF1F0', paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: '#FFD6D3' },
    actionBtnDangerText: { fontSize: 13, fontWeight: '700', color: COLORS.danger },
});
