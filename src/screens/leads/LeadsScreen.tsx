import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    StatusBar,
    ActivityIndicator,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Linking,
    Image,
    PermissionsAndroid,
    Platform,
} from 'react-native';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { AddLeadModal } from '../../components/AddLeadModal';
import { BulkAssignModal } from '../../components/BulkAssignModal';
import { FilterModal } from '../../components/FilterModal';
import { ImportExportModal } from '../../components/ImportExportModal';
import { DeleteLeadsModal } from '../../components/DeleteLeadsModal';
import { LeadsDrawer } from '../../components/LeadsDrawer';
import { SortLeadsDrawer, SortOption } from '../../components/SortLeadsDrawer';
import { QuickActionModal } from '../../components/QuickActionModal';
import { DealValueModal } from '../../components/DealValueModal';
import { WhatsAppActionSheet } from '../../components/WhatsAppActionSheet';
import { CustomAlert, AlertType } from '../../components/CustomAlert';
import { Skeleton } from '../../components/common/Skeleton';
import { BORDER_RADIUS, COLORS, SPACING } from '../../constants/theme';

import { getLeads, createLead, updateLead, deleteLead, createPayment, Lead } from '../../lib/api';
import { toCallablePhone } from '../../lib/phone';

export default function LeadsScreen() {
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);
    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [appliedFilters, setAppliedFilters] = useState({
        status: ['all'],
        source: ['all'],
        assigned: ['all'],
        stage: ['all'],
    });
    const [filterModalTarget, setFilterModalTarget] = useState<'status' | 'source' | 'assigned' | 'stage' | undefined>(undefined);
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);

    // Sort State
    const [sortDrawerVisible, setSortDrawerVisible] = useState(false);
    const [currentSort, setCurrentSort] = useState<SortOption>('newest');

    const hasActiveFilters = 
        !appliedFilters.status.includes('all') ||
        !appliedFilters.source.includes('all') ||
        !appliedFilters.assigned.includes('all') ||
        !appliedFilters.stage.includes('all');

    const hasActiveSort = currentSort !== 'newest';

    // New Modal States
    const [addLeadModalVisible, setAddLeadModalVisible] = useState(false);
    const [importExportModalVisible, setImportExportModalVisible] = useState(false);
    const [importExportMode, setImportExportMode] = useState<'import' | 'export'>('import');
    const [bulkAssignModalVisible, setBulkAssignModalVisible] = useState(false);

    // Quick Action State
    const [quickActionVisible, setQuickActionVisible] = useState(false);
    const [dealValueVisible, setDealValueVisible] = useState(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [whatsAppSheetVisible, setWhatsAppSheetVisible] = useState(false);
    const [whatsAppPhone, setWhatsAppPhone] = useState('');

    // Custom Alert State
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertType, setAlertType] = useState<AlertType>('info');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [alertOnConfirm, setAlertOnConfirm] = useState<(() => void) | undefined>(undefined);

    const showAlert = (type: AlertType, title: string, message: string, onConfirm?: () => void) => {
        setAlertType(type);
        setAlertTitle(title);
        setAlertMessage(message);
        setAlertOnConfirm(() => onConfirm);
        setAlertVisible(true);
    };

    const navigation = useNavigation<any>();

    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);

    const [hasMore, setHasMore] = useState(true);
    const [totalLeads, setTotalLeads] = useState(0);

    const [selectedLeads, setSelectedLeads] = useState<number[]>([]);

    const toggleLeadSelection = (leadId: number) => {
        setSelectedLeads(prev =>
            prev.includes(leadId) ? prev.filter(id => id !== leadId) : [...prev, leadId]
        );
    };

    const selectAllLeads = () => {
        if (selectedLeads.length === leads.length) {
            setSelectedLeads([]);
        } else {
            setSelectedLeads(leads.map(l => l.id));
        }
    };

    const sortLeadsLocally = (leadsList: Lead[], sort: SortOption) => {
        const sorted = [...leadsList];
        switch(sort) {
            case 'newest':
                return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            case 'oldest':
                return sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            case 'recent':
                return sorted.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
            case 'az':
                return sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            case 'za':
                return sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
            case 'followup':
                // Sort by last_contact ascending (oldest contact first so they get followed up on)
                // Leads with no last_contact at all will appear at the top.
                return sorted.sort((a, b) => {
                    if (!a.last_contact && !b.last_contact) return 0;
                    if (!a.last_contact) return -1;
                    if (!b.last_contact) return 1;
                    return new Date(a.last_contact).getTime() - new Date(b.last_contact).getTime();
                });
            default:
                return sorted;
        }
    };

    const fetchLeads = async (pageNum: number = 1, shouldAppend: boolean = false) => {
        if (loadingMore) return;

        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            // Interface with API using joined strings for multi-select filters
            const statusParam = appliedFilters.status.includes('all') ? undefined : appliedFilters.status.join(',');
            const stageParam = appliedFilters.stage.includes('all') ? undefined : appliedFilters.stage.join(',');
            const sourceParam = appliedFilters.source.includes('all') ? undefined : appliedFilters.source.join(',');
            const assignedParam = appliedFilters.assigned.includes('all') ? undefined : appliedFilters.assigned.join(',');

            const response = await getLeads({
                search,
                page: pageNum,
                status: statusParam,
                stage: stageParam,
                source: sourceParam,
                user_id: assignedParam,
                sort_by: currentSort,
            });

            let newLeads: Lead[] = [];
            let totalPages = 1;

            if (response && response.data) {
                newLeads = response.data;
                if (response.current_page && response.last_page) {
                    totalPages = response.last_page;
                    setTotalLeads(response.total || 0);
                } else if (response.meta) {
                    totalPages = response.meta.last_page;
                    setTotalLeads(response.meta.total || 0);
                }
            } else if (Array.isArray(response)) {
                newLeads = response;
                setTotalLeads(response.length);
            }

            if (shouldAppend) {
                setLeads(prev => {
                    const existingIds = new Set(prev.map(l => l.id));
                    const uniqueNewLeads = newLeads.filter(l => !existingIds.has(l.id));
                    return sortLeadsLocally([...prev, ...uniqueNewLeads], currentSort);
                });
            } else {
                setLeads(sortLeadsLocally(newLeads, currentSort));
            }

            setHasMore(pageNum < totalPages);
            setPage(pageNum);

        } catch (error: any) {
            // Silently ignore subscription expiration errors as they are 
            // handled at the navigation level by SubscriptionGuard
            if (error?.response?.status === 402 || error?.response?.status === 403 || error?.message?.includes('subscription')) {
                return;
            }
            console.error('Fetch Leads Error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    };

    // Only fetch when search or filters change, not on every focus
    React.useEffect(() => {
        setPage(1);
        fetchLeads(1, false);
    }, [search, appliedFilters, currentSort]);

    const handleRefresh = () => {
        setRefreshing(true);
        setPage(1);
        fetchLeads(1, false);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && !loading) {
            fetchLeads(page + 1, true);
        }
    };

    const safeParseDate = (dateString: string) => {
        if (!dateString) return new Date();
        // Force UTC if Z is missing, regardless of T
        if (!dateString.includes('Z')) {
            // Some strings have a space, some have a T, ensure we have T and Z
            const iso = dateString.replace(' ', 'T');
            return new Date(iso + 'Z');
        }
        return new Date(dateString);
    };

    const formatDateMinimal = (dateString: string) => {
        const date = safeParseDate(dateString);
        const day = date.getUTCDate();
        const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase();
        const year = date.getUTCFullYear();
        return `${day} ${month} ${year}`;
    };

    const formatDateWithTime = (dateString: string) => {
        if (!dateString) return '';
        // Parse as UTC (the format in the DB) but display as LOCAL
        // to match the Dashboard's behavior for Leads.
        const iso = dateString.replace(' ', 'T');
        const date = new Date(iso.includes('Z') ? iso : iso + 'Z');

        const day = date.getDate(); // Local day
        const month = date.toLocaleString('en-US', { month: 'short' }).toLowerCase(); // Local month
        const year = date.getFullYear(); // Local year
        
        let hours = date.getHours(); // Local hours
        const minutes = date.getMinutes(); // Local minutes
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const strMinutes = minutes < 10 ? '0' + minutes : minutes;
        const timeStr = `${hours}:${strMinutes} ${ampm}`;

        return `${day} ${month} ${year}, ${timeStr}`;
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

    const drawerMenuItems = [
        {
            id: 'add-lead',
            icon: 'person-add',
            label: 'Add Lead',
            description: 'Manually add a new prospect',
            iconBg: COLORS.brand,
            color: '#ffffff',
            onPress: () => setAddLeadModalVisible(true),
        },
        {
            id: 'import-leads',
            icon: 'download',
            label: 'Import Leads',
            description: 'Upload leads from CSV files',
            iconBg: COLORS.brandOverlay,
            color: COLORS.brand,
            onPress: () => {
                setImportExportMode('import');
                setImportExportModalVisible(true);
            },
        },
        {
            id: 'export-leads',
            icon: 'upload',
            label: 'Export Leads',
            description: 'Download your lead database',
            iconBg: COLORS.brandOverlay,
            color: COLORS.brand,
            onPress: () => {
                setImportExportMode('export');
                setImportExportModalVisible(true);
            },
        },
        {
            id: 'lead-reports',
            icon: 'assessment',
            label: 'Lead Reports',
            description: 'View analytics & insights',
            iconBg: COLORS.brandLight,
            color: COLORS.brand,
            onPress: () => navigation.navigate('LeadReports'),
        },
        {
            id: 'settings',
            icon: 'settings',
            label: 'Lead Settings',
            description: 'Configure lead preferences',
            iconBg: COLORS.brandLight,
            color: '#44464f',
            dividerAbove: true,
            onPress: () => navigation.navigate('Settings'),
        },
    ];

    const handleMenuPress = () => {
        setDrawerVisible(true);
    };

    const handleProfilePress = () => {
        navigation.navigate('Profile');
    };

    const handleFilterPress = () => {
        setFilterModalTarget(undefined);
        setFilterModalVisible(true);
    };

    const handleQuickFilterPress = (target: 'status' | 'source' | 'assigned' | 'stage') => {
        setFilterModalTarget(target);
        setFilterModalVisible(true);
    };

    const handleApplyFilters = (filters: any) => {
        // Just update state, useEffect will handle the fetch automatically
        setAppliedFilters(filters);
    };

    const handleAddLead = async (data: any) => {
        try {
            await createLead(data);
            showAlert('success', 'Success', 'New lead added successfully!', () => {
                fetchLeads(1, false); // Refresh list
                setAddLeadModalVisible(false);
            });
        } catch (error) {
            showAlert('error', 'Error', 'Failed to add lead');
        }
    };

    const handleBulkAssign = async (memberId: number) => {
        try {
            await Promise.all(selectedLeads.map(id => updateLead(id, { user_id: memberId } as any)));
            setSelectedLeads([]);
            fetchLeads(1, false);
            showAlert('success', 'Success', `${selectedLeads.length} leads assigned successfully!`);
        } catch (error) {
            showAlert('error', 'Error', 'Failed to assign some leads.');
        }
    };

    const handleCall = async (phone: string) => {
        if (!phone) {
            showAlert('error', 'Error', 'No phone number available');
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
            showAlert('error', 'Error', 'No phone number available');
            return;
        }
        setWhatsAppPhone(phone);
        setWhatsAppSheetVisible(true);
    };

    const handleQuickAction = (lead: Lead) => {
        setSelectedLead(lead);
        setQuickActionVisible(true);
    };

    const handleUpdateLead = async (updates: Partial<Lead>) => {
        if (!selectedLead) return;

        // Optimistic update for UI immediate feedback
        setLeads(prev => prev.map(l =>
            l.id === selectedLead.id ? { ...l, ...updates } : l
        ));

        try {
            await updateLead(selectedLead.id, updates);

            // If stage changed to Deal Closed, show the deal value modal
            if ((updates.stage === 'Deal Closed' || updates.stage === 'Closed Won') &&
                selectedLead.stage !== 'Deal Closed' && selectedLead.stage !== 'Closed Won') {
                setDealValueVisible(true);
            } else {
                showAlert('success', 'Success', 'Lead updated successfully');
            }
        } catch (error) {
            showAlert('error', 'Error', 'Failed to update lead');
        }
    };

    const handleSaveDealValue = async (amount: number, initialPayment?: number, method?: string) => {
        if (!selectedLead) return;
        try {
            // 1. Update Lead with total contract value
            await updateLead(selectedLead.id, { deal_value: amount });

            // 2. If an initial payment was recorded, create it
            if (initialPayment && initialPayment > 0) {
                await createPayment({
                    lead_id: selectedLead.id,
                    amount: initialPayment,
                    payment_method: method || 'UPI',
                    status: 'Completed',
                    payment_date: new Date().toISOString().split('T')[0]
                });
            }

            // Update local state to show new value
            setLeads(prev => prev.map(l =>
                l.id === selectedLead.id ? { ...l, deal_value: amount } : l
            ));

            showAlert('success', 'Success', initialPayment ? 'Contract and payment saved!' : 'Deal value updated successfully');
        } catch (error) {
            showAlert('error', 'Error', 'Failed to save deal details');
        }
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }}>
                <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.headerTitle}>Leads</Text>
                    <Text style={styles.headerSubtitle}>{loading ? 'Searching...' : `${totalLeads} active leads`}</Text>
                </View>
                <TouchableOpacity style={styles.headerAddBtn} onPress={() => setAddLeadModalVisible(true)}>
                    <MaterialIcons name="add" size={20} color="#ffffff" />
                    <Text style={styles.headerAddBtnText}>New Lead</Text>
                </TouchableOpacity>
            </View>

            {/* Top Bar: Search + Pills + Tools */}
            <View style={styles.topBar}>
                {/* Search */}
                <View style={styles.searchSection}>
                    <View style={styles.searchContainer}>
                        <MaterialIcons name="search" size={20} color="#44464f" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search leads..."
                            placeholderTextColor="#757680"
                            value={search}
                            onChangeText={setSearch}
                        />
                    </View>
                </View>

                {/* Stage Filter Pills */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.stageScroll}
                    contentContainerStyle={styles.stageScrollContent}
                >
                    {['all', 'Lead', 'Appointment Booked', 'Qualified', 'Disqualified', 'Not Connected', 'Deal Closed', 'DNP', 'Follow Up', 'Call Back', 'Consultation', 'Not Interested', 'Broadcast Done', 'Wrong Number', 'Payment Received'].map(stage => {
                        const isActive = appliedFilters.stage.includes(stage) || (stage === 'all' && appliedFilters.stage.includes('all'));
                        return (
                            <TouchableOpacity
                                key={stage}
                                style={[styles.stagePill, isActive ? styles.stagePillActive : styles.stagePillInactive]}
                                onPress={() => {
                                    setAppliedFilters(prev => ({ ...prev, stage: [stage] }));
                                }}
                            >
                                <Text
                                    style={[styles.stagePillText, isActive ? styles.stagePillTextActive : styles.stagePillTextInactive]}
                                    numberOfLines={1}
                                >
                                    {stage === 'all' ? 'All' : stage}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                <View style={styles.toolsRow}>
                    {selectedLeads.length > 0 ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0, paddingRight: 8 }}>
                            <TouchableOpacity onPress={() => setSelectedLeads([])}>
                                <MaterialIcons name="close" size={20} color="#44464f" />
                            </TouchableOpacity>
                            <Text style={styles.showingText}>{selectedLeads.length}</Text>
                        </View>
                    ) : (
                        <Text style={styles.showingText}>{leads.length} leads</Text>
                    )}
                    
                    <View style={[styles.toolsActions, { flex: 1, justifyContent: 'flex-end' }]}>
                        {selectedLeads.length > 0 ? (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 4 }}>
                                <TouchableOpacity onPress={selectAllLeads} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                    <MaterialIcons name="select-all" size={20} color="#44464f" />
                                    <Text style={{ fontSize: 13, color: '#44464f' }}>All</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setBulkAssignModalVisible(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                    <MaterialIcons name="group-add" size={20} color={COLORS.brand} />
                                    <Text style={{ fontSize: 13, color: COLORS.brand }}>Assign</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => {
                                    setImportExportMode('export');
                                    setImportExportModalVisible(true);
                                }} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                    <MaterialIcons name="download" size={20} color={COLORS.brand} />
                                    <Text style={{ fontSize: 13, color: COLORS.brand }}>Export</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => {
                                    setDeleteModalVisible(true);
                                }} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                    <MaterialIcons name="delete" size={20} color="#DC2626" />
                                    <Text style={{ fontSize: 13, color: '#DC2626' }}>Delete</Text>
                                </TouchableOpacity>
                            </ScrollView>
                        ) : (
                            <>
                                {/* Filter Button Group */}
                                <View style={styles.toolBtnWrap}>
                                    <TouchableOpacity style={styles.toolBtn} onPress={() => setFilterModalVisible(true)}>
                                        <View style={styles.toolIconWrap}>
                                            <MaterialIcons name="filter-list" size={18} color={hasActiveFilters ? COLORS.brand : "#44464f"} />
                                            {hasActiveFilters && <View style={styles.activeDot} />}
                                        </View>
                                        <Text style={[styles.toolBtnText, hasActiveFilters && styles.toolBtnTextActive]}>Filter</Text>
                                    </TouchableOpacity>
                                    {hasActiveFilters && (
                                        <TouchableOpacity 
                                            style={styles.clearQuickBtn}
                                            onPress={() => setAppliedFilters({ status: ['all'], source: ['all'], assigned: ['all'], stage: ['all'] })}
                                        >
                                            <MaterialIcons name="close" size={14} color={COLORS.brand} />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {/* Sort Button Group */}
                                <View style={styles.toolBtnWrap}>
                                    <TouchableOpacity style={styles.toolBtn} onPress={() => setSortDrawerVisible(true)}>
                                        <View style={styles.toolIconWrap}>
                                            <MaterialIcons name="sort" size={18} color={hasActiveSort ? COLORS.brand : "#44464f"} />
                                            {hasActiveSort && <View style={styles.activeDot} />}
                                        </View>
                                        <Text style={[styles.toolBtnText, hasActiveSort && styles.toolBtnTextActive]}>Sort</Text>
                                    </TouchableOpacity>
                                    {hasActiveSort && (
                                        <TouchableOpacity 
                                            style={styles.clearQuickBtn}
                                            onPress={() => setCurrentSort('newest')}
                                        >
                                            <MaterialIcons name="close" size={14} color={COLORS.brand} />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {/* More Actions Button */}
                                <TouchableOpacity style={styles.moreBtn} onPress={() => setDrawerVisible(true)}>
                                    <Text style={styles.moreBtnText}>More</Text>
                                    <MaterialIcons name="arrow-drop-down" size={18} color="#44464f" />
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </View>

            {/* Lead List */}
            <View style={styles.mainContent}>
                {loading ? (
                    <View style={{ padding: 20 }}>
                        <ActivityIndicator size="large" color={COLORS.brand} />
                    </View>
                ) : (
                    <FlatList
                        data={leads}
                        keyExtractor={(item: Lead) => item.id.toString()}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={{ padding: 20 }}>
                                    <ActivityIndicator size="small" color={COLORS.brand} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Text style={{ color: '#44464f' }}>No leads found</Text>
                            </View>
                        }
                        renderItem={({ item: lead }: { item: Lead }) => {
                            const stageStyle = getStageStyle(lead.stage || 'New');
                            const isSelected = selectedLeads.includes(lead.id);
                            return (
                                <TouchableOpacity
                                    style={[styles.leadCard, isSelected && { borderColor: COLORS.brand, borderWidth: 2 }]}
                                    onPress={() => {
                                        if (selectedLeads.length > 0) {
                                            toggleLeadSelection(lead.id);
                                        } else {
                                            navigation.navigate('LeadProfile', { id: lead.id });
                                        }
                                    }}
                                    onLongPress={() => toggleLeadSelection(lead.id)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.leadCardTop}>
                                        <View style={styles.leadCardHeader}>
                                            <Text style={styles.leadCardName}>{lead.name}</Text>
                                            <View style={styles.leadCardDetails}>
                                                <Text style={styles.leadCardSource}>{lead.phone || 'No Phone'}</Text>
                                                <View style={styles.leadCardMetaRow}>
                                                    <View style={styles.leadCardMetaItem}>
                                                        <MaterialIcons name="work" size={14} color="#44464f" />
                                                        <Text style={styles.leadCardMetaText}>{lead.profession || 'Professional'}</Text>
                                                    </View>
                                                    <View style={styles.leadCardMetaItem}>
                                                        <MaterialIcons name="location-on" size={14} color="#44464f" />
                                                        <Text style={styles.leadCardMetaText}>{lead.city || 'Location N/A'}</Text>
                                                    </View>
                                                </View>
                                            </View>
                                        </View>
                                        <View style={[styles.stageBadge, { backgroundColor: stageStyle.bg, borderColor: stageStyle.border }]}>
                                            <Text style={[styles.stageBadgeText, { color: stageStyle.text }]}>{(lead.stage || 'New')}</Text>
                                        </View>
                                    </View>
                                    
                                    <View style={styles.leadCardBottom}>
                                        <Text style={styles.leadCardDate}>{formatDateWithTime(lead.created_at || '')}</Text>
                                        <View style={styles.leadCardActions}>
                                            <TouchableOpacity style={styles.leadCardActionBtn} onPress={() => handleQuickAction(lead)}>
                                                <MaterialIcons name="edit" size={18} color="#000000" />
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.leadCardActionBtn} onPress={() => handleWhatsApp(lead.phone)}>
                                                <FontAwesome name="whatsapp" size={18} color="#000000" />
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.leadCardActionBtn} onPress={() => handleCall(lead.phone)}>
                                                <MaterialIcons name="call" size={18} color="#000000" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    />
                )}
            </View>



            {/* Filter Modal */}
            <FilterModal
                visible={filterModalVisible}
                onClose={() => setFilterModalVisible(false)}
                onApply={handleApplyFilters}
                initialFilters={appliedFilters}
                targetSection={filterModalTarget}
            />

            {/* Sort Leads Drawer */}
            <SortLeadsDrawer
                visible={sortDrawerVisible}
                onClose={() => setSortDrawerVisible(false)}
                currentSort={currentSort}
                onApplySort={(sort) => setCurrentSort(sort)}
            />

            {/* Leads Drawer Menu */}
            <LeadsDrawer
                visible={drawerVisible}
                onClose={() => setDrawerVisible(false)}
                menuItems={drawerMenuItems}
            />

            <WhatsAppActionSheet
                visible={whatsAppSheetVisible}
                onClose={() => setWhatsAppSheetVisible(false)}
                phone={whatsAppPhone}
            />

            {/* Add Lead Modal */}
            <AddLeadModal
                visible={addLeadModalVisible}
                onClose={() => setAddLeadModalVisible(false)}
                onSubmit={handleAddLead}
            />

            {/* Import/Export Modal */}
            <ImportExportModal
                visible={importExportModalVisible}
                onClose={() => setImportExportModalVisible(false)}
                mode={importExportMode}
                onAlert={(type, title, message) => showAlert(type, title, message)}
                dataToExport={selectedLeads.length > 0 ? selectedLeads.map(id => leads.find(l => l.id == id)).filter(Boolean) : leads}
                onImportSuccess={() => fetchLeads(1, false)}
            />

            {/* Bulk Assign Modal */}
            <BulkAssignModal
                visible={bulkAssignModalVisible}
                onClose={() => setBulkAssignModalVisible(false)}
                onAssign={handleBulkAssign}
                onAlert={(type, title, message) => showAlert(type, title, message)}
                selectedCount={selectedLeads.length}
                currentAssignees={Array.from(new Set(leads.filter(l => selectedLeads.includes(l.id)).map(l => Number(l.assigned_to)).filter(id => !isNaN(id) && id !== 0)))}
            />

            {/* Delete Leads Modal */}
            <DeleteLeadsModal
                visible={deleteModalVisible}
                onClose={() => setDeleteModalVisible(false)}
                count={selectedLeads.length}
                onDelete={async () => {
                    try {
                        await Promise.all(selectedLeads.map(id => deleteLead(id)));
                        setSelectedLeads([]);
                        fetchLeads(1, false);
                        showAlert('success', 'Deleted', 'Selected leads have been deleted.');
                    } catch (error) {
                        showAlert('error', 'Error', 'Failed to delete some leads.');
                    }
                }}
            />

            {/* Quick Action Modal */}
            <QuickActionModal
                visible={quickActionVisible}
                onClose={() => setQuickActionVisible(false)}
                lead={selectedLead}
                onUpdate={handleUpdateLead}
            />

            <DealValueModal
                visible={dealValueVisible}
                onClose={() => setDealValueVisible(false)}
                lead={selectedLead}
                onSave={handleSaveDealValue}
            />

            {/* Custom Alert Modal */}
            <CustomAlert
                visible={alertVisible}
                type={alertType}
                title={alertTitle}
                message={alertMessage}
                onClose={() => setAlertVisible(false)}
                onConfirm={alertOnConfirm}
            />
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        height: 64,
        backgroundColor: 'transparent',
    },
    headerAddBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.brand,
    },
    headerAddBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ffffff',
    },
    headerLeft: {
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
        lineHeight: 28,
    },
    headerSubtitle: {
        fontSize: 11,
        color: '#44464f',
    },
    topBar: {
        backgroundColor: 'transparent',
        paddingTop: 12,
        paddingBottom: 4,
    },
    mainContent: {
        flex: 1,
        paddingTop: 8,
    },
    searchSection: {
        marginBottom: 12,
        paddingHorizontal: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        height: 44,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#1b1b1f',
    },
    stageScroll: {
        marginBottom: 20,
    },
    stageScrollContent: {
        paddingHorizontal: 20,
        paddingVertical: 4,
        gap: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    stagePill: {
        paddingHorizontal: 18,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        flexShrink: 0,
        flexGrow: 0,
    },
    stagePillActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
    },
    stagePillInactive: {
        backgroundColor: '#ffffff',
        borderColor: '#d1d5db',
    },
    stagePillText: {
        fontSize: 13,
        fontWeight: '600',
        flexShrink: 0,
    },
    stagePillTextActive: {
        color: '#ffffff',
    },
    stagePillTextInactive: {
        color: '#6b7280',
    },
    toolsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 20,
    },
    showingText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#44464f',
    },
    toolsActions: {
        flexDirection: 'row',
        gap: 16,
    },
    toolBtnWrap: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    moreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 100,
        paddingHorizontal: 12, // slightly reduced padding since the icon takes space
        paddingVertical: 6,
        backgroundColor: '#FFFFFF',
    },
    moreBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#44464f',
    },
    toolBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    clearQuickBtn: {
        padding: 4,
        marginLeft: 2,
    },
    toolBtnText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#44464f',
    },
    toolBtnTextActive: {
        color: COLORS.brand,
        fontWeight: '600',
    },
    toolIconWrap: {
        position: 'relative',
    },
    activeDot: {
        position: 'absolute',
        top: -2,
        right: -2,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ba1a1a',
        borderWidth: 1.5,
        borderColor: '#ffffff',
    },
    listContent: {
        paddingBottom: 100,
        gap: 16,
        paddingHorizontal: 20,
    },
    leadCard: {
        backgroundColor: '#ffffff',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    leadCardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    leadCardHeader: {
        flex: 1,
        marginRight: 16,
    },
    leadCardName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1b1b1f',
        marginBottom: 2,
    },
    leadCardDetails: {
        gap: 1,
    },
    leadCardSource: {
        fontSize: 12,
        color: '#757680',
    },
    leadCardMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 2,
    },
    leadCardMetaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    leadCardMetaText: {
        fontSize: 12,
        color: '#44464f',
    },
    stageBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
        borderWidth: 1,
        flexShrink: 1,
    },
    stageBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        letterSpacing: 0.1,
    },
    leadCardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        marginTop: 6,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    leadCardDate: {
        fontSize: 12,
        fontWeight: '500',
        color: '#757680',
    },
    leadCardActions: {
        flexDirection: 'row',
        gap: 16,
    },
    leadCardActionBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.brand,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
