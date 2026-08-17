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
import { AddNoteModal } from '../../components/AddNoteModal';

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
    const [noteModalVisible, setNoteModalVisible] = React.useState(false);

    const handleSaveNote = async (noteText: string) => {
        if (!lead || !noteText.trim()) return;
        try {
            const dateStr = new Date().toLocaleDateString();
            const formattedNote = `[${dateStr}] ${noteText}`;
            const updatedNotes = lead.notes ? `${lead.notes}\n\n${formattedNote}` : formattedNote;
            
            await updateLead(lead.id, { notes: updatedNotes });
            fetchLead();
        } catch (error) {
            Alert.alert('Error', 'Failed to save note');
        }
    };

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
        switch (stage) {
            case 'Lead':
            case 'New':
                return { bg: 'transparent', text: '#2563EB', border: '#2563EB' }; // Blue
            case 'Appointment Booked':
                return { bg: 'transparent', text: '#7C3AED', border: '#7C3AED' }; // Purple
            case 'Qualified':
                return { bg: 'transparent', text: '#059669', border: '#059669' }; // Green
            case 'Disqualified':
                return { bg: 'transparent', text: '#DC2626', border: '#DC2626' }; // Red
            case 'Not Connected':
                return { bg: 'transparent', text: '#475569', border: '#475569' }; // Slate
            case 'Deal Closed':
                return { bg: 'transparent', text: '#059669', border: '#059669' }; // Green
            case 'DNP':
                return { bg: 'transparent', text: '#EA580C', border: '#EA580C' }; // Orange
            case 'Follow Up':
                return { bg: 'transparent', text: '#0D9488', border: '#0D9488' }; // Teal
            case 'Call Back':
                return { bg: 'transparent', text: '#2563EB', border: '#2563EB' }; // Blue
            case 'Consultation':
                return { bg: 'transparent', text: '#7C3AED', border: '#7C3AED' }; // Purple
            case 'Not Interested':
                return { bg: 'transparent', text: '#DC2626', border: '#DC2626' }; // Red
            case 'Broadcast Done':
                return { bg: 'transparent', text: '#0D9488', border: '#0D9488' }; // Teal
            case 'Wrong Number':
                return { bg: 'transparent', text: '#DC2626', border: '#DC2626' }; // Red
            case 'Payment Received':
                return { bg: 'transparent', text: '#059669', border: '#059669' }; // Green
            default:
                return { bg: 'transparent', text: '#475569', border: '#475569' }; // Slate
        }
    };

    const getTemperatureStyle = (status: string) => {
        switch (status) {
            case 'Hot': return { bg: 'transparent', text: '#DC2626', border: '#DC2626' };
            case 'Warm': return { bg: 'transparent', text: '#EA580C', border: '#EA580C' };
            case 'Cold': return { bg: 'transparent', text: '#2563EB', border: '#2563EB' };
            default: return { bg: 'transparent', text: '#475569', border: '#475569' };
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

                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>ASSIGNMENT & TAGS</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoItem}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="person" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Assigned To</Text>
                                <Text style={styles.infoVal}>{lead.assigned_to || 'Unassigned'}</Text>
                            </View>
                            {lead.assigned_to && (
                                <View style={{ backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                                    <Text style={{ fontSize: 10, color: '#4B5563', fontWeight: 'bold' }}>AGENT</Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.divider} />

                        <View style={[styles.infoItem, { alignItems: 'flex-start' }]}>
                            <View style={styles.infoIconBox}>
                                <MaterialIcons name="local-offer" size={20} color={COLORS.primary} />
                            </View>
                            <View style={styles.infoTextContainer}>
                                <Text style={styles.infoLabel}>Tags</Text>
                                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                                    {lead.tags && lead.tags.length > 0 ? (
                                        lead.tags.map((tag, i) => (
                                            <View key={i} style={{ backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                                                <Text style={{ fontSize: 11, color: '#1D40AF', fontWeight: '500' }}>{tag}</Text>
                                            </View>
                                        ))
                                    ) : (
                                        <Text style={{ fontSize: 13, color: '#757680', fontStyle: 'italic', marginTop: 2 }}>No tags added</Text>
                                    )}
                                </View>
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

    const renderActivity = () => {
        const activities = [];

        if (lead) {
            if (lead.created_at) {
                activities.push({
                    title: 'Lead Created',
                    meta: new Date(lead.created_at).toLocaleDateString(),
                    desc: `Lead was added to the system via ${lead.source || 'manual entry'}.`,
                    icon: 'person-add',
                    color: COLORS.primary
                });
            }

            if (lead.last_contact) {
                activities.push({
                    title: 'Last Contacted',
                    meta: new Date(lead.last_contact).toLocaleDateString(),
                    desc: 'A recent touchpoint occurred with this lead.',
                    icon: 'record-voice-over',
                    color: '#3B82F6'
                });
            }

            if (lead.deal_value && lead.deal_value > 0) {
                activities.push({
                    title: 'Deal Value Set',
                    meta: lead.updated_at ? new Date(lead.updated_at).toLocaleDateString() : '',
                    desc: `Deal value was set to ₹${lead.deal_value.toLocaleString()}`,
                    icon: 'attach-money',
                    color: '#F97316'
                });
            }

            if (lead.closed_at) {
                activities.push({
                    title: 'Lead Closed',
                    meta: new Date(lead.closed_at).toLocaleDateString(),
                    desc: 'This lead has been marked as closed.',
                    icon: 'emoji-events',
                    color: COLORS.success
                });
            }

            // Reverse so that newer/advanced stages might appear near the top (since we push in chronological logic)
            activities.reverse();
        }

        return (
            <View style={styles.sectionsContainer}>
                <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
                <View style={{ paddingLeft: 8, paddingTop: 8 }}>
                    {activities.length > 0 ? activities.map((activity, i, arr) => (
                        <View key={i} style={{ flexDirection: 'row' }}>
                            <View style={{ alignItems: 'center', width: 40, marginRight: 16 }}>
                                <View style={[styles.activityIconBox, { backgroundColor: `${activity.color}15` }]}>
                                    <MaterialIcons name={activity.icon as any} size={20} color={activity.color} />
                                </View>
                                {i < arr.length - 1 && (
                                    <View style={{ width: 2, flex: 1, backgroundColor: '#e3e2e6', marginVertical: 8, minHeight: 24 }} />
                                )}
                            </View>
                            <View style={[styles.activityContent, { paddingBottom: i < arr.length - 1 ? 24 : 0, paddingTop: 4 }]}>
                                <View style={styles.activityHeader}>
                                    <Text style={styles.activityTitle}>{activity.title}</Text>
                                    <Text style={styles.activityMeta}>{activity.meta}</Text>
                                </View>
                                <Text style={styles.activityDesc}>{activity.desc}</Text>
                            </View>
                        </View>
                    )) : (
                        <View style={styles.noteCard}>
                            <Text style={styles.noteContent}>No recent activity found.</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    const renderNotes = () => (
        <View style={styles.sectionsContainer}>
            <View style={styles.notesHeader}>
                <Text style={styles.sectionLabel}>LEAD NOTES</Text>
                <TouchableOpacity style={styles.addNoteBtn} onPress={() => setNoteModalVisible(true)}>
                    <MaterialIcons name="add" size={18} color={COLORS.primary} />
                    <Text style={styles.addNoteText}>Add Note</Text>
                </TouchableOpacity>
            </View>
            {(!lead?.notes || lead.notes.trim() === '') ? (
                <View style={styles.noteCard}>
                    <Text style={styles.noteContent}>No notes added yet.</Text>
                </View>
            ) : (
                lead.notes.split('\n\n').map((noteStr, i) => {
                    // Try to extract date if it's in our format [Date] Note content
                    const match = noteStr.match(/^\[(.*?)\] (.*)/s);
                    const date = match ? match[1] : '';
                    const content = match ? match[2] : noteStr;
                    return (
                        <View key={i} style={styles.noteCard}>
                            <View style={styles.noteHeader}>
                                <Text style={styles.noteTitle}>Note</Text>
                                {!!date && <Text style={styles.noteDate}>{date}</Text>}
                            </View>
                            <Text style={styles.noteContent}>{content}</Text>
                        </View>
                    );
                })
            )}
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
                            {action.family === 'FontAwesome' ? (
                                <FontAwesome name={action.icon as any} size={18} color={action.color} />
                            ) : (
                                <MaterialIcons name={action.icon as any} size={20} color={action.color} />
                            )}
                            <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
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

            <AddNoteModal
                visible={noteModalVisible}
                onClose={() => setNoteModalVisible(false)}
                onSave={handleSaveNote}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
    },
    backBtn: {
        padding: 8,
    },
    navTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1b1b1f',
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
        borderColor: '#e3e2e6',
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 24,
        height: 24,
        backgroundColor: '#10B981',
        borderRadius: 12,
        borderWidth: 3,
        borderColor: '#ffffff',
    },
    headerInfo: {
        alignItems: 'center',
        marginTop: 16,
    },
    name: {
        fontSize: 24,
        fontWeight: '600',
        color: '#1b1b1f',
        letterSpacing: -0.5,
    },
    role: {
        fontSize: 13,
        color: '#44464f',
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
        backgroundColor: '#c5c6d0',
        marginHorizontal: 2,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'transparent',
        marginTop: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        marginTop: 32,
        gap: 8,
    },
    actionItem: {
        width: '48%',
        flexGrow: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#c5c6d0',
        borderRadius: 100,
        paddingVertical: 10,
        gap: 6,
    },
    actionIconBox: {
        display: 'none',
    },
    actionLabel: {
        fontSize: 13,
        fontWeight: '600',
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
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
        color: '#757680',
    },
    activeTabText: {
        color: '#2e51c9',
        fontWeight: '700',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: -1,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: '#2e51c9',
        borderTopLeftRadius: 3,
        borderTopRightRadius: 3,
    },
    sectionsContainer: {
        padding: 16,
        gap: 24,
    },
    section: {
        gap: 16,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#44464f',
        letterSpacing: 1,
        paddingHorizontal: 4,
    },
    infoCard: {
        backgroundColor: '#ffffff',
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        gap: 12,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        paddingHorizontal: 16,
    },
    infoIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#f5f3f8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTextContainer: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: '#44464f',
        fontWeight: '600',
    },
    infoVal: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1b1b1f',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#e3e2e6',
        marginLeft: 68,
    },
    sourceBadge: {
        backgroundColor: '#f5f3f8',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    sourceBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#1b1b1f',
    },
    activityItem: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 8,
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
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
    },
    activityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    activityTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1b1b1f',
    },
    activityMeta: {
        fontSize: 11,
        color: '#757680',
    },
    activityDesc: {
        fontSize: 13,
        color: '#44464f',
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
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 100,
        backgroundColor: 'rgba(46, 81, 201, 0.1)',
    },
    addNoteText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#2e51c9',
    },
    noteCard: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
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
        color: '#1b1b1f',
    },
    noteDate: {
        fontSize: 11,
        color: '#757680',
    },
    noteContent: {
        fontSize: 13,
        color: '#44464f',
        lineHeight: 20,
    },
    overflowMenu: {
        position: 'absolute',
        top: 50,
        right: 16,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 8,
        width: 180,
        borderWidth: 1,
        borderColor: '#e3e2e6',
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
        color: '#1b1b1f',
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#e3e2e6',
        marginVertical: 4,
    },
});
