import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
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
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { PaymentsModal } from '../../components/PaymentsModal';
import { COLORS } from '../../constants/theme';

import { getLead, updateLead, createPayment, Lead } from '../../lib/api';
import { toCallablePhone } from '../../lib/phone';
import { DealValueModal } from '../../components/DealValueModal';

export default function LeadProfileScreen(props: any) {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { id } = route.params || {};

    const [lead, setLead] = React.useState<Lead | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [activeTab, setActiveTab] = React.useState<'Details' | 'Activity' | 'Notes'>('Details');
    const [paymentsVisible, setPaymentsVisible] = React.useState(false);
    const [dealValueVisible, setDealValueVisible] = React.useState(false);
    const [menuVisible, setMenuVisible] = React.useState(false);

    const fetchLead = async () => {
        if (!id) return;
        try {
            const data = await getLead(id);
            setLead(data);
        } catch (error) {
            console.error('Failed to fetch lead:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveDealValue = async (amount: number, initialPayment?: number, method?: string) => {
        if (!lead) return;
        try {
            await updateLead(lead.id, { deal_value: amount });

            if (initialPayment && initialPayment > 0) {
                await createPayment({
                    lead_id: lead.id,
                    amount: initialPayment,
                    payment_method: method || 'UPI',
                    status: 'Completed',
                    payment_date: new Date().toISOString().split('T')[0]
                });
            }

            fetchLead();
            Alert.alert('Success', initialPayment ? 'Contract and payment saved!' : 'Deal value updated');
        } catch (error) {
            Alert.alert('Error', 'Failed to update deal value');
        }
    };

    React.useEffect(() => {
        fetchLead();
    }, [id]);

    const toggleMenu = () => setMenuVisible(!menuVisible);

    const getStageStyle = (stage: string) => {
        // Colors mapped from web app's defaultStages
        switch (stage) {
            case 'Lead':
            case 'New':
                return { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' }; // Blue-100/800
            case 'Appointment Booked':
                return { bg: '#F3E8FF', text: '#6B21A8', border: '#E9D5FF' }; // Purple-100/800
            case 'Qualified':
                return { bg: '#DCFCE7', text: '#166534', border: '#BBF7D0' }; // Green-100/800
            case 'Disqualified':
                return { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' }; // Red-100/800
            case 'Not Connected':
                return { bg: '#F3F4F6', text: '#1F2937', border: '#E5E7EB' }; // Gray-100/800
            case 'Deal Closed':
                return { bg: '#D1FAE5', text: '#065F46', border: '#A7F3D0' }; // Emerald-100/800
            case 'DNP':
                return { bg: '#FFEDD5', text: '#9A3412', border: '#FED7AA' }; // Orange-100/800
            case 'Follow Up':
                return { bg: '#CFFAFE', text: '#155E75', border: '#A5F3FC' }; // Cyan-100/800
            case 'Call Back':
                return { bg: '#E0E7FF', text: '#3730A3', border: '#C7D2FE' }; // Indigo-100/800
            case 'Consultation':
                return { bg: '#EDE9FE', text: '#5B21B6', border: '#DDD6FE' }; // Violet-100/800
            case 'Not Interested':
                return { bg: '#FFE4E6', text: '#9F1239', border: '#FECDD3' }; // Rose-100/800
            case 'Broadcast Done':
                return { bg: '#CCFBF1', text: '#115E59', border: '#99F6E4' }; // Teal-100/800
            case 'Wrong Number':
                return { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' }; // Red-100/800
            case 'Payment Received':
                return { bg: '#DCFCE7', text: '#166534', border: '#BBF7D0' }; // Green-100/800
            default:
                return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' }; // Slate (Default)
        }
    };

    const getTemperatureStyle = (status: string) => {
        switch (status) {
            case 'Hot': return { bg: '#FEE2E2', text: '#991B1B', border: '#FECACA' }; // Red
            case 'Warm': return { bg: '#FFEDD5', text: '#9A3412', border: '#FED7AA' }; // Orange
            case 'Cold': return { bg: '#DBEAFE', text: '#1E40AF', border: '#BFDBFE' }; // Blue
            default: return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' }; // Slate
        }
    };

    const handleCall = (phone: string) => {
        if (!phone) {
            Alert.alert('Error', 'No phone number available');
            return;
        }
        Linking.openURL(`tel:${toCallablePhone(phone)}`);
    };

    const handleWhatsApp = (phone: string) => {
        if (!phone) {
            Alert.alert('Error', 'No phone number available');
            return;
        }
        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`);
    };

    const handleEmail = (email: string) => {
        if (!email) {
            Alert.alert('Error', 'No email available');
            return;
        }
        Linking.openURL(`mailto:${email}`);
    };

    const formatLeadDate = (dateString: string | undefined) => {
        if (!dateString) return 'N/A';
        // Parse as UTC but display as LOCAL to match the leads dashboard
        const iso = dateString.replace(' ', 'T');
        const date = new Date(iso.includes('Z') ? iso : iso + 'Z');

        const day = date.getDate();
        const month = date.toLocaleString('en-US', { month: 'short' }).toLowerCase();
        const year = date.getFullYear();
        
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const strMinutes = minutes < 10 ? '0' + minutes : minutes;
        const timeStr = `${hours}:${strMinutes} ${ampm}`;

        return `${day} ${month} ${year}, ${timeStr}`;
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text>Loading...</Text>
            </SafeAreaView>
        );
    }

    if (!lead) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text>Lead not found</Text>
            </SafeAreaView>
        );
    }

    const renderDetails = () => {
        if (!lead) return null;
        return (
            <View style={styles.sectionsContainer}>
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>CONTACT INFORMATION</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="phone" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Mobile Phone</Text>
                                <Text style={styles.infoVal}>{lead.phone || 'N/A'}</Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={20} color="#CBD5E1" />
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.infoItem}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="alternate-email" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Work Email</Text>
                                <Text style={styles.infoVal}>{lead.email}</Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={20} color="#CBD5E1" />
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>LEAD ATTRIBUTION</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="campaign" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Lead Source</Text>
                                <Text style={styles.infoVal}>{lead.source}</Text>
                            </View>
                            <View style={styles.sourceBadge}>
                                <Text style={styles.sourceBadgeText}>ORGANIC</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.infoItem}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="event" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Date Created</Text>
                                <Text style={styles.infoVal}>{formatLeadDate(lead.created_at)}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {(lead.deal_value || lead.paid_amount) ? (
                    <View style={styles.section}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <Text style={styles.sectionLabel}>DEAL INFORMATION</Text>
                            <TouchableOpacity onPress={() => setPaymentsVisible(true)}>
                                <Text style={{ fontSize: 12, color: COLORS.primary, fontWeight: '700' }}>Manage Payments</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={[styles.infoCard, { paddingVertical: 16, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                                <View>
                                    <Text style={{ fontSize: 11, color: '#166534', fontWeight: 'bold', marginBottom: 2 }}>DEAL VALUE</Text>
                                    <TouchableOpacity
                                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                                        onPress={() => setDealValueVisible(true)}
                                    >
                                        <Text style={{ fontSize: 20, fontWeight: '900', color: '#065F46' }}>
                                            ₹{(lead.deal_value || 0).toLocaleString()}
                                        </Text>
                                        <MaterialIcons name="edit" size={14} color="#065F46" />
                                    </TouchableOpacity>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={{ fontSize: 11, color: '#166534', fontWeight: 'bold', marginBottom: 2 }}>PAID AMOUNT</Text>
                                    <Text style={{ fontSize: 20, fontWeight: '900', color: COLORS.primary }}>
                                        ₹{(lead.paid_amount || 0).toLocaleString()}
                                    </Text>
                                </View>
                            </View>

                            <View style={{ height: 10, backgroundColor: '#DCFCE7', borderRadius: 5, overflow: 'hidden', marginBottom: 6 }}>
                                <View style={{
                                    height: '100%',
                                    width: `${Math.min(((lead.paid_amount || 0) / (lead.deal_value || 1)) * 100, 100)}%`,
                                    backgroundColor: (lead.paid_amount || 0) >= (lead.deal_value || 0) && (lead.deal_value ?? 0) > 0 ? '#10B981' : COLORS.primary,
                                    borderRadius: 5
                                }} />
                            </View>

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{ fontSize: 11, color: '#166534', fontWeight: '700' }}>
                                    {Math.round(((lead.paid_amount || 0) / (lead.deal_value || 1)) * 100)}% Collected
                                </Text>
                                {(lead.paid_amount || 0) >= (lead.deal_value || 0) && (lead.deal_value ?? 0) > 0 ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                        <MaterialIcons name="check-circle" size={14} color="#10B981" />
                                        <Text style={{ fontSize: 11, color: '#10B981', fontWeight: '900' }}>PAYMENT COMPLETE</Text>
                                    </View>
                                ) : (
                                    <Text style={{ fontSize: 11, color: '#166534', fontWeight: '700' }}>
                                        Remaining: ₹{Math.max((lead.deal_value || 0) - (lead.paid_amount || 0), 0).toLocaleString()}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </View>
                ) : (
                    <View style={styles.section}>
                        <TouchableOpacity
                            style={[styles.infoCard, { paddingVertical: 20, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed', borderRadius: 12, alignItems: 'center' }]}
                            onPress={() => setDealValueVisible(true)}
                        >
                            <View style={[styles.infoItem, { justifyContent: 'center' }]}>
                                <MaterialIcons name="add-chart" size={24} color={COLORS.primary} style={{ marginRight: 8 }} />
                                <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 16 }}>Set Deal Value</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    };

    const renderActivity = () => (
        <View style={styles.sectionsContainer}>
            <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
            {[
                { type: 'call', title: 'Outgoing Call', meta: '2h ago • 12 mins', desc: 'Discussed Q4 pricing and implementation timeline.', icon: 'call', color: COLORS.primary },
                { type: 'mail', title: 'Email Sent', meta: 'Yesterday • 4:15 PM', desc: 'Sent proposal document with case studies.', icon: 'mail', color: '#3B82F6' },
                { type: 'meet', title: 'Meeting Completed', meta: 'Oct 24 • 10:00 AM', desc: 'Discovery call with CTO and Engineering lead.', icon: 'calendar-today', color: '#F97316' },
                { type: 'status', title: 'Status Updated', meta: 'Oct 22 • 11:30 AM', desc: 'Lead moved from "Prospect" to "Qualified".', icon: 'sync', color: COLORS.success },
            ].map((activity, i) => (
                <View key={i} style={styles.activityItem}>
                    <View style={[styles.activityIconBox, { backgroundColor: `${activity.color}15` }]}>
                        <MaterialIcons name={activity.icon as any} size={20} color={activity.color} />
                    </View>
                    <View style={styles.activityContent}>
                        <View style={styles.activityHeader}>
                            <Text style={styles.activityTitle}>{activity.title}</Text>
                            <Text style={styles.activityMeta}>{activity.meta}</Text>
                        </View>
                        <Text style={styles.activityDesc}>{activity.desc}</Text>
                    </View>
                </View>
            ))}
        </View>
    );

    const renderNotes = () => (
        <View style={styles.sectionsContainer}>
            <View style={styles.notesHeader}>
                <Text style={styles.sectionLabel}>LEAD NOTES</Text>
                <TouchableOpacity style={styles.addNoteBtn}>
                    <MaterialIcons name="add" size={18} color={COLORS.primary} />
                    <Text style={styles.addNoteText}>Add Note</Text>
                </TouchableOpacity>
            </View>
            {[
                { title: 'Decision Maker Info', content: 'Jordan is the primary stakeholder. Budget approval comes from Sarah (CFO).', date: 'Oct 25, 2023' },
                { title: 'Pain Points', content: 'Current system takes 48h to sync leads. Looking for real-time integration.', date: 'Oct 22, 2023' },
            ].map((note, i) => (
                <View key={i} style={styles.noteCard}>
                    <View style={styles.noteHeader}>
                        <Text style={styles.noteTitle}>{note.title}</Text>
                        <Text style={styles.noteDate}>{note.date}</Text>
                    </View>
                    <Text style={styles.noteContent}>{note.content}</Text>
                </View>
            ))}
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Lead Profile" showBack />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={styles.headerInfo}>
                        <Text style={styles.name}>{lead.name}</Text>
                        <View style={styles.subInfoRow}>
                            <MaterialIcons name="work" size={14} color={COLORS.muted} />
                            <Text style={styles.role}>{lead.profession || 'Professional'}</Text>
                            <View style={styles.dotSeparator} />
                            <MaterialIcons name="location-city" size={14} color={COLORS.muted} />
                            <Text style={styles.role}>{lead.city || 'Location N/A'}</Text>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
                            {/* Temperature Badge */}
                            <View style={[styles.statusBadge, {
                                backgroundColor: getTemperatureStyle(lead.status || 'Warm').bg,
                                borderColor: getTemperatureStyle(lead.status || 'Warm').border,
                                marginTop: 0
                            }]}>
                                <View style={[styles.statusDot, { backgroundColor: getTemperatureStyle(lead.status || 'Warm').text }]} />
                                <Text style={[styles.statusText, {
                                    color: getTemperatureStyle(lead.status || 'Warm').text
                                }]}>
                                    {(lead.status || 'WARM').toUpperCase()}
                                </Text>
                            </View>

                            {/* Stage Badge */}
                            <View style={[styles.statusBadge, {
                                backgroundColor: getStageStyle(lead.stage || 'New').bg,
                                borderColor: getStageStyle(lead.stage || 'New').border,
                                marginTop: 0
                            }]}>
                                <Text style={[styles.statusText, {
                                    color: getStageStyle(lead.stage || 'New').text
                                }]}>
                                    {(lead.stage || 'NEW').toUpperCase()}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Action Grid */}
                <View style={styles.actionGrid}>
                    {[
                        { icon: 'phone', family: 'MaterialIcons', label: 'Call', color: COLORS.slate[700], bg: COLORS.white, textColor: COLORS.slate[700], onPress: () => handleCall(lead.phone) },
                        { icon: 'whatsapp', family: 'FontAwesome', label: 'WhatsApp', color: '#16a34a', bg: COLORS.white, textColor: COLORS.slate[700], onPress: () => handleWhatsApp(lead.phone) },
                        { icon: 'mail', family: 'MaterialIcons', label: 'Email', color: COLORS.slate[700], bg: COLORS.white, textColor: COLORS.slate[700], onPress: () => handleEmail(lead.email) },
                        { icon: 'pending-actions', family: 'MaterialIcons', label: 'Notes', color: COLORS.slate[700], bg: COLORS.white, textColor: COLORS.slate[700], onPress: () => setActiveTab('Notes') },
                    ].map((action, i) => (
                        <TouchableOpacity key={i} style={styles.actionItem} onPress={action.onPress}>
                            <View style={styles.actionIconBox}>
                                {action.family === 'FontAwesome' ? (
                                    <FontAwesome name={action.icon as any} size={22} color={action.color} />
                                ) : (
                                    <MaterialIcons name={action.icon as any} size={24} color={action.color} />
                                )}
                            </View>
                            <Text style={styles.actionLabel}>{action.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Tabs */}
                <View style={styles.tabBar}>
                    {(['Details', 'Activity', 'Notes'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, activeTab === tab && styles.activeTab]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                            {activeTab === tab && <View style={styles.tabIndicator} />}
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Content Sections */}
                {activeTab === 'Details' && renderDetails()}
                {activeTab === 'Activity' && renderActivity()}
                {activeTab === 'Notes' && renderNotes()}
            </ScrollView>

            <PaymentsModal
                visible={paymentsVisible}
                onClose={() => setPaymentsVisible(false)}
                lead={lead}
                onPaymentAdded={() => {
                    fetchLead(); // Refresh lead data
                }}
            />

            <DealValueModal
                visible={dealValueVisible}
                onClose={() => setDealValueVisible(false)}
                lead={lead}
                onSave={handleSaveDealValue}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        padding: 8,
    },
    navTitle: {
        fontSize: 18,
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
        alignItems: 'center',
        marginTop: 24,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 4,
        borderColor: '#F1F5F9',
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 24,
        height: 24,
        backgroundColor: COLORS.success,
        borderRadius: 12,
        borderWidth: 3,
        borderColor: COLORS.white,
    },
    headerInfo: {
        alignItems: 'center',
        marginTop: 16,
    },
    name: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.slate[800],
        letterSpacing: -0.5,
    },
    role: {
        fontSize: 13,
        color: COLORS.muted,
        fontWeight: '600',
    },
    subInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 6,
    },
    dotSeparator: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#CBD5E1',
        marginHorizontal: 2,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(79, 70, 229, 0.1)',
        marginTop: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: 1,
    },
    actionGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 32,
    },
    actionItem: {
        alignItems: 'center',
    },
    actionIconBox: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
    },
    actionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginTop: 8,
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        marginTop: 32,
        paddingHorizontal: 16,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    activeTab: {
        backgroundColor: 'transparent',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.muted,
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: COLORS.primary,
    },
    sectionsContainer: {
        padding: 16,
        gap: 24,
    },
    section: {
        gap: 16,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 1.5,
        paddingHorizontal: 4,
    },
    infoCard: {
        backgroundColor: COLORS.white,
        paddingVertical: 8,
        gap: 16,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    infoIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: COLORS.slate[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTextContainer: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: COLORS.muted,
        fontWeight: '600',
    },
    infoVal: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginLeft: 52,
    },
    sourceBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    sourceBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
    },
    activityItem: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 8,
    },
    activityIconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activityContent: {
        flex: 1,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 16,
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    activityTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    activityMeta: {
        fontSize: 11,
        color: COLORS.muted,
    },
    activityDesc: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
        lineHeight: 18,
    },
    notesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    addNoteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
    },
    addNoteText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
    },
    noteCard: {
        backgroundColor: COLORS.white,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        marginBottom: 8,
    },
    noteHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    noteTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    noteDate: {
        fontSize: 11,
        color: COLORS.muted,
    },
    noteContent: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },
    overflowMenu: {
        position: 'absolute',
        top: 50,
        right: 16,
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 8,
        width: 180,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        zIndex: 1000,

    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 8,
    },
    menuText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginVertical: 4,
    },
});
