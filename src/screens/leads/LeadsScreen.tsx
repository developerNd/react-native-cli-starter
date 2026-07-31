import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Linking,
    Image,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { AddLeadModal } from '../../components/AddLeadModal';
import { BulkAssignModal } from '../../components/BulkAssignModal';
import { FilterModal } from '../../components/FilterModal';
import { ImportExportModal } from '../../components/ImportExportModal';
import { LeadsDrawer } from '../../components/LeadsDrawer';
import { QuickActionModal } from '../../components/QuickActionModal';
import { DealValueModal } from '../../components/DealValueModal';
import { CustomAlert, AlertType } from '../../components/CustomAlert';
import { Skeleton } from '../../components/common/Skeleton';
import { BORDER_RADIUS, COLORS, SPACING } from '../../constants/theme';

import { getLeads, createLead, updateLead, createPayment, Lead } from '../../lib/api';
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

    // New Modal States
    const [addLeadModalVisible, setAddLeadModalVisible] = useState(false);
    const [importExportModalVisible, setImportExportModalVisible] = useState(false);
    const [importExportMode, setImportExportMode] = useState<'import' | 'export'>('import');
    const [bulkAssignModalVisible, setBulkAssignModalVisible] = useState(false);

    // Quick Action State
    const [quickActionVisible, setQuickActionVisible] = useState(false);
    const [dealValueVisible, setDealValueVisible] = useState(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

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

    const fetchLeads = async (pageNum: number = 1, shouldAppend: boolean = false) => {
        if (loadingMore) return;

        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            // Interface with API using joined strings for multi-select filters
            const statusParam = appliedFilters.status.includes('all') ? undefined : appliedFilters.status.join(',');
            const stageParam = appliedFilters.stage.includes('all') ? undefined : appliedFilters.stage.join(',');

            const response = await getLeads({
                search,
                page: pageNum,
                status: statusParam,
                stage: stageParam,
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
                    return [...prev, ...uniqueNewLeads];
                });
            } else {
                setLeads(newLeads);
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
    }, [search, appliedFilters]);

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

    const drawerMenuItems = [
        {
            id: 'add-lead',
            icon: 'person-add' as const,
            label: 'Add New Lead',
            description: 'Create a new lead entry',
            color: COLORS.primary,
            onPress: () => setAddLeadModalVisible(true),
        },
        {
            id: 'import-leads',
            icon: 'upload-file' as const,
            label: 'Import Leads',
            description: 'Import from CSV or Excel',
            color: COLORS.success,
            onPress: () => {
                setImportExportMode('import');
                setImportExportModalVisible(true);
            },
        },
        {
            id: 'export-leads',
            icon: 'download' as const,
            label: 'Export Leads',
            description: 'Download leads data',
            color: COLORS.coral,
            onPress: () => {
                setImportExportMode('export');
                setImportExportModalVisible(true);
            },
        },
        {
            id: 'bulk-assign',
            icon: 'group-add' as const,
            label: 'Bulk Assign',
            description: 'Assign multiple leads',
            color: '#8B5CF6',
            onPress: () => setBulkAssignModalVisible(true),
        },
        {
            id: 'lead-reports',
            icon: 'assessment' as const,
            label: 'Lead Reports',
            description: 'View analytics & insights',
            color: '#F59E0B',
            onPress: () => navigation.navigate('LeadReports'),
        },
        {
            id: 'settings',
            icon: 'settings' as const,
            label: 'Lead Settings',
            description: 'Configure lead preferences',
            color: COLORS.slate[500],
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

    const handleBulkAssign = (memberId: string) => {
        showAlert('success', 'Success', 'Leads assigned successfully!');
    };

    const handleCall = (phone: string) => {
        if (!phone) {
            showAlert('error', 'Error', 'No phone number available');
            return;
        }
        Linking.openURL(`tel:${toCallablePhone(phone)}`);
    };

    const handleWhatsApp = (phone: string) => {
        if (!phone) {
            showAlert('error', 'Error', 'No phone number available');
            return;
        }
        // Remove non-numeric characters for WhatsApp link
        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`);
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
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity style={styles.headerIcon} onPress={handleMenuPress}>
                        <MaterialIcons name="menu" size={24} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.headerTitle}>Leads ({totalLeads})</Text>
                        <Text style={styles.headerSubtitle}>
                            {loading ? 'Searching...' : `${leads.length} of ${totalLeads} Records`}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.profileBtn} onPress={handleProfilePress}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=1A237E&color=fff` }}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View style={styles.searchSection}>
                    <View style={[styles.searchContainer, searchFocused && styles.searchContainerFocused]}>
                        <MaterialIcons
                            name="search"
                            size={20}
                            color={searchFocused ? COLORS.primary : COLORS.slate[400]}
                            style={styles.searchIcon}
                        />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search leads..."
                            placeholderTextColor={COLORS.slate[400]}
                            value={search}
                            onChangeText={setSearch}
                            onFocus={() => setSearchFocused(true)}
                            onBlur={() => setSearchFocused(false)}
                            cursorColor={COLORS.primary}
                            selectionColor={COLORS.primary}
                        />
                    </View>
                    <TouchableOpacity style={styles.filterBtn} onPress={handleFilterPress}>
                        <MaterialIcons name="tune" size={20} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                </View>

                {/* Quick Filters */}
                {/* Quick Filters */}
                <View style={styles.filterRow}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filterChips}
                        style={{ flex: 1 }}
                    >
                        <TouchableOpacity
                            style={[
                                styles.chip,
                                !appliedFilters.status.includes('all') && styles.chipActive
                            ]}
                            onPress={() => handleQuickFilterPress('status')}
                        >
                            <Text style={[
                                styles.chipText,
                                !appliedFilters.status.includes('all') && styles.chipTextActive
                            ]}>
                                Status{(!appliedFilters.status.includes('all') ? `: ${appliedFilters.status.length}` : '')}
                            </Text>
                            <MaterialIcons
                                name="expand-more"
                                size={14}
                                color={!appliedFilters.status.includes('all') ? COLORS.primary : COLORS.textSecondary}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.chip,
                                !appliedFilters.stage.includes('all') && styles.chipActive
                            ]}
                            onPress={() => handleQuickFilterPress('stage')}
                        >
                            <Text style={[
                                styles.chipText,
                                !appliedFilters.stage.includes('all') && styles.chipTextActive
                            ]}>
                                Stage{(!appliedFilters.stage.includes('all') ? `: ${appliedFilters.stage.length}` : '')}
                            </Text>
                            <MaterialIcons
                                name="expand-more"
                                size={14}
                                color={!appliedFilters.stage.includes('all') ? COLORS.primary : COLORS.textSecondary}
                            />
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>

            {/* Lead List */}
            {loading ? (
                <ScrollView contentContainerStyle={styles.listContent}>
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                        <View key={i}>
                            <View style={[styles.leadRow, { gap: 8 }]}>
                                <Skeleton width="55%" height={15} />
                                <Skeleton width="35%" height={11} />
                                <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                                    <Skeleton width={55} height={20} borderRadius={6} />
                                    <Skeleton width={70} height={20} borderRadius={6} />
                                </View>
                            </View>
                            {i < 7 && <View style={styles.separator} />}
                        </View>
                    ))}
                </ScrollView>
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
                                <ActivityIndicator size="small" color={COLORS.primary} />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: COLORS.textSecondary }}>No leads found</Text>
                        </View>
                    }
                    renderItem={({ item: lead }: { item: Lead }) => {
                        const stageStyle = getStageStyle(lead.stage || 'New');
                        const tempStyle = getTemperatureStyle(lead.status || 'Warm');

                        return (
                            <TouchableOpacity
                                style={styles.leadRow}
                                onPress={() => navigation.navigate('LeadProfile', { id: lead.id })}
                                activeOpacity={0.6}
                            >
                                {/* Left: name + meta */}
                                <View style={styles.leadInfo}>
                                    <View style={styles.nameHeader}>
                                        <Text style={styles.leadName} numberOfLines={1}>{lead.name}</Text>
                                        <View style={styles.headerActions}>
                                            <TouchableOpacity
                                                style={[styles.miniActionBtn, { backgroundColor: '#F0FDF4' }]}
                                                onPress={() => handleWhatsApp(lead.phone)}
                                            >
                                                <FontAwesome name="whatsapp" size={14} color="#16A34A" />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.miniActionBtn, { backgroundColor: '#EFF6FF' }]}
                                                onPress={() => handleCall(lead.phone)}
                                            >
                                                <MaterialIcons name="call" size={14} color="#2563EB" />
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.miniActionBtn, { backgroundColor: '#F8FAFC' }]}
                                                onPress={() => handleQuickAction(lead)}
                                            >
                                                <MaterialIcons name="more-vert" size={14} color={COLORS.textSecondary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={styles.leadSourceRow}>
                                        <MaterialIcons name="work-outline" size={12} color={COLORS.slate[400]} />
                                        <Text style={styles.leadTitle} numberOfLines={1}>{lead.profession || 'Professional'}</Text>
                                        <View style={styles.metaDivider} />
                                        <MaterialIcons name="place" size={12} color={COLORS.slate[400]} />
                                        <Text style={styles.leadTitle} numberOfLines={1}>{lead.city || 'Location N/A'}</Text>
                                    </View>

                                    <View style={styles.badgeRow}>
                                        <View style={[styles.statusBadge, { backgroundColor: tempStyle.bg, borderColor: tempStyle.border }]}>
                                            <View style={[styles.dot, { backgroundColor: tempStyle.text }]} />
                                            <Text style={[styles.statusText, { color: tempStyle.text }]}>{(lead.status || 'Warm').toUpperCase()}</Text>
                                        </View>
                                        <View style={[styles.statusBadge, { backgroundColor: stageStyle.bg, borderColor: stageStyle.border }]}>
                                            <Text style={[styles.statusText, { color: stageStyle.text }]}>{(lead.stage || 'New').toUpperCase()}</Text>
                                        </View>
                                        <View style={{ flex: 1 }} />
                                        {lead.created_at && (
                                            <Text style={styles.updatedText}>{formatDateWithTime(lead.created_at)}</Text>
                                        )}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                    ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
            )}

            {/* Filter Modal */}
            <FilterModal
                visible={filterModalVisible}
                onClose={() => setFilterModalVisible(false)}
                onApply={handleApplyFilters}
                initialFilters={appliedFilters}
                targetSection={filterModalTarget}
            />

            {/* Leads Drawer Menu */}
            <LeadsDrawer
                visible={drawerVisible}
                onClose={() => setDrawerVisible(false)}
                menuItems={drawerMenuItems}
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
            />

            {/* Bulk Assign Modal */}
            <BulkAssignModal
                visible={bulkAssignModalVisible}
                onClose={() => setBulkAssignModalVisible(false)}
                onAssign={handleBulkAssign}
                onAlert={(type, title, message) => showAlert(type, title, message)}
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
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
    },
    headerIcon: {
        width: 40,
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.text,
        letterSpacing: -0.5,
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 11,
        color: COLORS.textSecondary,
        fontWeight: '600',
        textAlign: 'center',
    },
    profileBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.slate[100],
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    searchSection: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.md,
        gap: SPACING.sm,
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.slate[100],
        borderRadius: BORDER_RADIUS.lg,
        paddingHorizontal: SPACING.md,
        height: 44,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    searchContainerFocused: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    searchIcon: {
        marginRight: SPACING.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
    },
    filterBtn: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.lg,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,

        justifyContent: 'center',
        alignItems: 'center',
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.md,
    },
    filterChips: {
        gap: SPACING.sm,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 36,
        paddingHorizontal: SPACING.lg,
        borderRadius: 18,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 4,
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipText: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    chipTextActive: {
        color: COLORS.white,
    },
    listContent: {
        paddingBottom: 100,
    },
    leadRow: {
        backgroundColor: COLORS.white,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
    },
    separator: {
        height: 1,
        backgroundColor: COLORS.border,
        marginHorizontal: SPACING.lg,
    },
    nameHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 6,
    },
    miniActionBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    leadInfo: {
        flex: 1,
    },
    leadName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.slate[800],
        flex: 1,
        marginRight: 8,
    },
    leadSourceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    metaDivider: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: COLORS.slate[300],
        marginHorizontal: 4,
    },
    leadTitle: {
        fontSize: 11,
        color: COLORS.slate[400],
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        flexWrap: 'nowrap',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.2,
    },
    updatedText: {
        fontSize: 10,
        color: COLORS.muted,
        fontWeight: '600',
        marginLeft: 'auto',
    },
});
