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

        } catch (error) {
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
        Linking.openURL(`tel:${phone}`);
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
                    {[1, 2, 3, 4, 5].map((i) => (
                        <View key={i} style={[styles.leadCard, { gap: 12 }]}>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <Skeleton width={48} height={48} borderRadius={12} />
                                <View style={{ flex: 1, gap: 8 }}>
                                    <Skeleton width="60%" height={16} />
                                    <Skeleton width="40%" height={12} />
                                    <View style={{ flexDirection: 'row', gap: 6 }}>
                                        <Skeleton width={60} height={20} borderRadius={8} />
                                        <Skeleton width={60} height={20} borderRadius={8} />
                                    </View>
                                </View>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                                <Skeleton width="30%" height={32} borderRadius={8} />
                                <Skeleton width="30%" height={32} borderRadius={8} />
                                <Skeleton width="30%" height={32} borderRadius={8} />
                            </View>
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
                        const initials = lead.initials || lead.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
                        const color = lead.color || COLORS.primary; // Or generate random color

                        return (
                            <TouchableOpacity
                                style={styles.leadCard}
                                onPress={() => navigation.navigate('LeadProfile', { id: lead.id })}
                            >
                                <View style={styles.cardHeader}>
                                    <View style={styles.leadMain}>
                                        <View style={[styles.avatarBox, { backgroundColor: color }]}>
                                            <Text style={styles.avatarText}>{initials}</Text>
                                        </View>
                                        <View style={styles.leadInfo}>
                                            <Text style={styles.leadName} numberOfLines={1}>{lead.name}</Text>
                                            <View style={styles.leadSourceRow}>
                                                <MaterialIcons name="language" size={12} color={COLORS.muted} />
                                                <Text style={styles.leadTitle} numberOfLines={1}>{lead.source || 'Unknown'} • {lead.assigned_to || 'Unassigned'}</Text>
                                            </View>
                                            <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                                                <TouchableOpacity onPress={() => handleQuickAction(lead)}>
                                                    <View style={[styles.statusBadge, { backgroundColor: tempStyle.bg, borderColor: tempStyle.border }]}>
                                                        <Text style={[styles.statusText, { color: tempStyle.text }]}>{(lead.status || 'Warm').toUpperCase()}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={() => handleQuickAction(lead)}>
                                                    <View style={[styles.statusBadge, { backgroundColor: stageStyle.bg, borderColor: stageStyle.border }]}>
                                                        <Text style={[styles.statusText, { color: stageStyle.text }]}>{(lead.stage || 'New').toUpperCase()}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                    <View style={styles.cardRight}>
                                        <Text style={styles.updatedText}>{lead.updated_at ? new Date(lead.updated_at).toLocaleDateString() : ''}</Text>
                                    </View>
                                </View>

                                <View style={styles.cardActions}>
                                    <TouchableOpacity
                                        style={styles.callBtn}
                                        onPress={() => handleCall(lead.phone)}
                                    >
                                        <MaterialIcons name="call" size={16} color={COLORS.white} />
                                        <Text style={styles.callBtnText}>Call</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.whatsappBtn}
                                        onPress={() => handleWhatsApp(lead.phone)}
                                    >
                                        <FontAwesome name="whatsapp" size={16} color={COLORS.white} />
                                        <Text style={styles.whatsappBtnText}>WhatsApp</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.editBtn}
                                        onPress={() => handleQuickAction(lead)}
                                    >
                                        <MaterialIcons name="edit" size={16} color={COLORS.text} />
                                        <Text style={styles.editBtnText}>Edit</Text>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        );
                    }}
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
        backgroundColor: COLORS.background,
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
        backgroundColor: '#F1F5F9',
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
        backgroundColor: '#F1F5F9',
        borderRadius: BORDER_RADIUS.lg,
        paddingHorizontal: SPACING.md,
        height: 48,
        borderWidth: 2,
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
        backgroundColor: '#0F172A',
        borderColor: '#0F172A',
    },
    chipText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    chipTextActive: {
        color: COLORS.white,
    },
    listContent: {
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    leadCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,

    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.lg,
    },
    leadMain: {
        flexDirection: 'row',
        gap: SPACING.md,
        flex: 1,
    },
    avatarBox: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.md,
        justifyContent: 'center',

        alignItems: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.white,
    },
    leadInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    leadName: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
    },
    leadSourceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    leadTitle: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    cardRight: {
        alignItems: 'flex-end',
        gap: 8,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    updatedText: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    cardActions: {
        flexDirection: 'row',
        gap: SPACING.md,
    },
    callBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        height: 36,
        borderRadius: BORDER_RADIUS.md,
        gap: 6,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    callBtnText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 12,
    },
    whatsappBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#25D366', // WhatsApp Green
        height: 36,
        borderRadius: BORDER_RADIUS.md,
        gap: 6,
        shadowColor: '#25D366',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    whatsappBtnText: {
        color: COLORS.white,
        fontWeight: '700',
        fontSize: 12,
    },
    editBtn: {
        flex: 0.6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F1F5F9',
        height: 36,
        borderRadius: BORDER_RADIUS.md,
        gap: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    editBtnText: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 12,
    },
});
