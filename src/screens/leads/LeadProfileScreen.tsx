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
    Clipboard,
    PermissionsAndroid,
    Platform,
} from 'react-native';
import Contacts from 'react-native-contacts';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { PaymentsModal } from '../../components/PaymentsModal';
import { COLORS } from '../../constants/theme';

import { getLead, updateLead, createPayment, Lead } from '../../lib/api';
import { toCallablePhone } from '../../lib/phone';
import { DealValueModal } from '../../components/DealValueModal';
import { AddNoteModal } from '../../components/AddNoteModal';
import { WhatsAppActionSheet } from '../../components/WhatsAppActionSheet';
import { QuickActionModal } from '../../components/QuickActionModal';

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
    const [editingNoteIndex, setEditingNoteIndex] = React.useState<number | null>(null);
    const [editingNoteText, setEditingNoteText] = React.useState('');
    const [copied, setCopied] = React.useState(false);
    const [whatsAppSheetVisible, setWhatsAppSheetVisible] = React.useState(false);
    const [quickActionVisible, setQuickActionVisible] = React.useState(false);

    const handleSaveNote = async (noteText: string) => {
        if (!lead || !noteText.trim()) return;
        try {
            let updatedNotes = '';
            if (editingNoteIndex !== null && lead.notes) {
                const dateStr = new Date().toLocaleDateString();
                const formattedNote = `[${dateStr}] ${noteText}`;
                const notesArray = lead.notes.split('\n\n');
                notesArray[editingNoteIndex] = formattedNote;
                updatedNotes = notesArray.join('\n\n');
            } else {
                const dateStr = new Date().toLocaleDateString();
                const formattedNote = `[${dateStr}] ${noteText}`;
                updatedNotes = lead.notes ? `${lead.notes}\n\n${formattedNote}` : formattedNote;
            }
            
            await updateLead(lead.id, { notes: updatedNotes });
            fetchLead();
            setEditingNoteIndex(null);
            setEditingNoteText('');
        } catch (error) {
            Alert.alert('Error', 'Failed to save note');
        }
    };

    const handleDeleteNote = (index: number) => {
        if (!lead || !lead.notes) return;
        Alert.alert(
            'Delete Note',
            'Are you sure you want to delete this note?',
            [
                { text: 'Cancel', style: 'cancel' },
                { 
                    text: 'Delete', 
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const notesArray = lead.notes!.split('\n\n');
                            notesArray.splice(index, 1);
                            const updatedNotes = notesArray.join('\n\n');
                            await updateLead(lead.id, { notes: updatedNotes });
                            fetchLead();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete note');
                        }
                    }
                }
            ]
        );
    };

    const handleSaveContact = async () => {
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
                    {
                        title: 'Contacts Permission',
                        message: 'This app needs access to your contacts to save leads.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    Alert.alert('Permission Denied', 'Cannot save contact without permission.');
                    return;
                }
            }
            
            const nameParts = (lead?.name || '').split(' ');
            const givenName = nameParts[0] || '';
            const familyName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
            
            const newContact = {
                givenName: givenName,
                familyName: familyName,
                displayName: lead?.name || '',
                phoneNumbers: [{
                    label: 'mobile',
                    number: lead?.phone || '',
                }],
                emailAddresses: lead?.email ? [{
                    label: 'work',
                    email: lead.email,
                }] : [],
                jobTitle: lead?.profession || '',
                company: lead?.city || '',
            };
            
            Contacts.openContactForm(newContact).catch(err => {
                console.warn(err);
                Alert.alert('Error', 'Failed to open contact form.');
            });
        } catch (error) {
            console.warn(error);
            Alert.alert('Error', 'Failed to save contact.');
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

    const getInitials = (name: string) => {
        if (!name) return 'U';
        const parts = name.trim().split(' ');
        if (parts.length > 1) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        return name.substring(0, 2).toUpperCase();
    };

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

    const handleCall = async (phone: string) => {
        if (!phone) {
            Alert.alert('Error', 'No phone number available');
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
            // Fallback to standard dialer
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        } catch (error) {
            console.warn(error);
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        }
    };

    const handleWhatsApp = (phone: string) => {
        if (!phone) {
            Alert.alert('Error', 'No phone number available');
            return;
        }
        setWhatsAppSheetVisible(true);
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
                <View style={styles.cardContainer}>
                    <View style={styles.cardHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <MaterialIcons name="person" size={20} color={COLORS.brand} />
                            <Text style={styles.cardTitle}>Contact Information</Text>
                        </View>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} onPress={() => setQuickActionVisible(true)}>
                            <MaterialIcons name="edit" size={14} color={COLORS.brand} />
                            <Text style={{ fontSize: 13, color: COLORS.brand, fontWeight: '600' }}>Edit</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.cardContent}>
                        <View style={styles.cardRow}>
                            <View style={styles.cardRowIcon}>
                                <MaterialIcons name="phone" size={20} color={COLORS.slate[500]} />
                            </View>
                            <View style={styles.cardRowText}>
                                <Text style={styles.cardRowLabel}>Mobile Phone</Text>
                                <Text style={styles.cardRowValue}>{lead.phone || 'N/A'}</Text>
                            </View>
                            {lead.phone ? (
                                <View style={styles.cardRowActions}>
                                    <TouchableOpacity onPress={() => { Clipboard.setString(lead.phone); setCopied(true); setTimeout(() => setCopied(false), 2000); }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <MaterialIcons name={copied ? "check" : "content-copy"} size={20} color={copied ? "#10B981" : "#000000"} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleCall(lead.phone)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <MaterialIcons name="phone" size={20} color="#2563eb" />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleWhatsApp(lead.phone)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                                        <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                                    </TouchableOpacity>
                                </View>
                            ) : null}
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.cardRow}>
                            <View style={styles.cardRowIcon}>
                                <MaterialIcons name="alternate-email" size={20} color={COLORS.slate[500]} />
                            </View>
                            <View style={styles.cardRowText}>
                                <Text style={styles.cardRowLabel}>Work Email</Text>
                                <Text style={styles.cardRowValue}>{lead.email || '—'}</Text>
                            </View>
                            {!lead.email && (
                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => setQuickActionVisible(true)}>
                                    <Text style={{ fontSize: 13, color: COLORS.brand, fontWeight: '600' }}>Add Email</Text>
                                    <MaterialIcons name="chevron-right" size={16} color={COLORS.brand} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>

                {/* Lead Attribution */}
                <View style={styles.cardContainer}>
                    <View style={styles.cardHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <MaterialIcons name="campaign" size={20} color={COLORS.brand} />
                            <Text style={styles.cardTitle}>Lead Attribution</Text>
                        </View>
                    </View>
                    <View style={styles.cardContent}>
                        <View style={styles.cardRow}>
                            <View style={styles.cardRowIcon}>
                                <MaterialIcons name="campaign" size={20} color={COLORS.slate[500]} />
                            </View>
                            <View style={styles.cardRowText}>
                                <Text style={styles.cardRowLabel}>Lead Source</Text>
                                <Text style={styles.cardRowValue}>{lead.source}</Text>
                            </View>
                            <View style={styles.sourceBadge}>
                                <Text style={styles.sourceBadgeText}>ORGANIC</Text>
                            </View>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.cardRow}>
                            <View style={styles.cardRowIcon}>
                                <MaterialIcons name="event" size={20} color={COLORS.slate[500]} />
                            </View>
                            <View style={styles.cardRowText}>
                                <Text style={styles.cardRowLabel}>Date Created</Text>
                                <Text style={styles.cardRowValue}>{formatLeadDate(lead.created_at)}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Tags */}
                <View style={styles.cardContainer}>
                    <View style={styles.cardHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <MaterialIcons name="local-offer" size={20} color={COLORS.brand} />
                            <Text style={styles.cardTitle}>Tags</Text>
                        </View>
                        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.brandLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}>
                            <MaterialIcons name="add" size={14} color={COLORS.brand} />
                            <Text style={{ fontSize: 12, color: COLORS.brand, fontWeight: '600' }}>Add Tag</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.cardContent}>
                        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                            {lead.tags && lead.tags.length > 0 ? (
                                lead.tags.map((tag, i) => (
                                    <View key={i} style={{ backgroundColor: COLORS.brandLight, borderWidth: 1, borderColor: COLORS.brandOverlay, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                                        <Text style={{ fontSize: 11, color: COLORS.brand, fontWeight: '500' }}>{tag}</Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={{ fontSize: 13, color: '#757680', fontStyle: 'italic', marginTop: 2 }}>No tags added</Text>
                            )}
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
                <TouchableOpacity style={styles.addNoteBtn} onPress={() => {
                    setEditingNoteIndex(null);
                    setEditingNoteText('');
                    setNoteModalVisible(true);
                }}>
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
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <Text style={styles.noteTitle}>Note</Text>
                                    {!!date && <Text style={styles.noteDate}>{date}</Text>}
                                </View>
                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    <TouchableOpacity onPress={() => {
                                        setEditingNoteIndex(i);
                                        setEditingNoteText(content);
                                        setNoteModalVisible(true);
                                    }}>
                                        <MaterialIcons name="edit" size={16} color={COLORS.slate[500]} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDeleteNote(i)}>
                                        <MaterialIcons name="delete" size={16} color="#DC2626" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <Text style={styles.noteContent}>{content}</Text>
                        </View>
                    );
                })
            )}
        </View>
    );

    return (
        <LinearGradient
            colors={[COLORS.brandLight, '#ffffff']}
            style={styles.container}
        >
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScreenHeader 
                    title="Lead Profile" 
                    showBack 
                    transparent 
                    rightElement={
                        <TouchableOpacity 
                            onPress={() => setQuickActionVisible(true)} 
                            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border }}
                        >
                            <MaterialIcons name="edit" size={20} color={COLORS.text} />
                        </TouchableOpacity>
                    }
                />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Header */}
                <View style={styles.profileCardWrapper}>
                    <View style={styles.profileCard}>
                        <View style={styles.profileAvatar}>
                            <Text style={styles.profileAvatarText}>{getInitials(lead.name)}</Text>
                        </View>
                        <View style={styles.profileInfo}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.profileName}>{lead.name}</Text>
                                    <View style={styles.profileSubInfo}>
                                        <MaterialIcons name="work" size={16} color={COLORS.muted} />
                                        <Text style={styles.profileRole}>{lead.profession || 'Professional'}</Text>
                                        <View style={styles.dotSeparator} />
                                        <MaterialIcons name="location-city" size={16} color={COLORS.muted} />
                                        <Text style={styles.profileRole}>{lead.city || 'Location N/A'}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                                {/* Temperature Badge */}
                                <View style={[styles.statusBadge, {
                                    backgroundColor: getTemperatureStyle(lead.status || 'Warm').bg,
                                    borderColor: getTemperatureStyle(lead.status || 'Warm').border,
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
                </View>

                {/* Action Grid */}
                <View style={styles.actionGridContainer}>
                    <TouchableOpacity style={styles.actionGridItem} onPress={() => handleCall(lead.phone)}>
                        <View style={styles.actionGridItemContent}>
                            <View style={[styles.actionGridIconWrapper, { backgroundColor: COLORS.brandLight }]}>
                                <MaterialIcons name="phone" size={20} color={COLORS.brand} />
                            </View>
                            <View>
                                <Text style={styles.actionGridLabel}>Call</Text>
                                <Text style={styles.actionGridSubLabel}>Make a call</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionGridItem} onPress={() => handleWhatsApp(lead.phone)}>
                        <View style={styles.actionGridItemContent}>
                            <View style={[styles.actionGridIconWrapper, { backgroundColor: '#DCFCE7' }]}>
                                <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                            </View>
                            <View>
                                <Text style={styles.actionGridLabel}>WhatsApp</Text>
                                <Text style={styles.actionGridSubLabel}>Chat on WhatsApp</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionGridItem} onPress={() => handleEmail(lead.email)}>
                        <View style={styles.actionGridItemContent}>
                            <View style={[styles.actionGridIconWrapper, { backgroundColor: COLORS.brandLight }]}>
                                <MaterialIcons name="mail" size={20} color={COLORS.brand} />
                            </View>
                            <View>
                                <Text style={styles.actionGridLabel}>Email</Text>
                                <Text style={styles.actionGridSubLabel}>Send an email</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionGridItem} onPress={handleSaveContact}>
                        <View style={styles.actionGridItemContent}>
                            <View style={[styles.actionGridIconWrapper, { backgroundColor: COLORS.brandLight }]}>
                                <MaterialIcons name="person-add" size={20} color={COLORS.brand} />
                            </View>
                            <View>
                                <Text style={styles.actionGridLabel}>Save Contact</Text>
                                <Text style={styles.actionGridSubLabel}>Add to phone</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Add Note Banner */}
                <View style={styles.addNoteBannerContainer}>
                    <TouchableOpacity style={styles.addNoteBanner} onPress={() => setNoteModalVisible(true)}>
                        <View style={styles.addNoteBannerLeft}>
                            <View style={[styles.actionGridIconWrapper, { backgroundColor: COLORS.brandLight }]}>
                                <MaterialIcons name="assignment" size={20} color={COLORS.brand} />
                            </View>
                            <View>
                                <Text style={styles.actionGridLabel}>Add Note</Text>
                                <Text style={styles.actionGridSubLabel}>Keep track of details</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={20} color="#CBD5E1" />
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabContainer}>
                    {(['Details', 'Activity', 'Notes'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Content Sections */}
                {activeTab === 'Details' && renderDetails()}
                {activeTab === 'Activity' && renderActivity()}
                {activeTab === 'Notes' && renderNotes()}
            </ScrollView>

            <QuickActionModal
                visible={quickActionVisible}
                onClose={() => setQuickActionVisible(false)}
                lead={lead}
                onUpdate={async (updates) => {
                    await updateLead(lead.id, updates);
                    fetchLead();
                }}
            />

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
                onClose={() => {
                    setNoteModalVisible(false);
                    setEditingNoteIndex(null);
                    setEditingNoteText('');
                }}
                onSave={handleSaveNote}
                initialNote={editingNoteText}
            />

            <WhatsAppActionSheet
                visible={whatsAppSheetVisible}
                onClose={() => setWhatsAppSheetVisible(false)}
                phone={lead.phone || ''}
            />
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    profileCardWrapper: {
        paddingHorizontal: 16,
        marginTop: 4,
    },
    profileCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e3e2e6',
    },
    profileAvatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.brand,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    profileAvatarText: {
        color: '#ffffff',
        fontSize: 24,
        fontWeight: '700',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1b1b1f',
        marginBottom: 4,
    },
    profileSubInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    profileRole: {
        fontSize: 14,
        color: COLORS.slate[500],
        fontWeight: '500',
    },
    profileDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: COLORS.slate[400],
        marginHorizontal: 4,
    },
    profileBadges: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
    },
    profileBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        gap: 4,
    },
    profileBadgeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    profileBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    profileEditBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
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
    actionGridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        marginTop: 16,
        gap: 12,
        justifyContent: 'space-between',
    },
    actionGridItem: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#e3e2e6',
    },
    actionGridItemContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    actionGridIconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionGridLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1b1b1f',
        marginBottom: 2,
    },
    actionGridSubLabel: {
        fontSize: 11,
        color: COLORS.slate[500],
    },
    addNoteBannerContainer: {
        paddingHorizontal: 16,
        marginTop: 12,
    },
    addNoteBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#e3e2e6',
    },
    addNoteBannerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginTop: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
        gap: 24,
    },
    tabButton: {
        paddingVertical: 12,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    tabButtonActive: {
        borderBottomColor: COLORS.brand,
    },
    tabButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.slate[500],
    },
    tabButtonTextActive: {
        color: COLORS.brand,
        fontWeight: '700',
    },
    cardContainer: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1b1b1f',
    },
    cardContent: {
        padding: 16,
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    cardRowIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#f5f3f8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardRowText: {
        flex: 1,
    },
    cardRowLabel: {
        fontSize: 11,
        color: COLORS.slate[500],
        marginBottom: 2,
    },
    cardRowValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    cardRowActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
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
