import React, { useState, useEffect } from 'react';
import { COLORS } from '../constants/theme';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FilterOption {
    id: string;
    label: string;
    selected: boolean;
}

interface FilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: any) => void;
    initialFilters?: {
        status: string[];
        source: string[];
        assigned: string[];
        stage: string[];
    };
    targetSection?: 'status' | 'source' | 'assigned' | 'stage';
}

export const FilterModal = ({ visible, onClose, onApply, initialFilters, targetSection }: FilterModalProps) => {
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;

    const [showStagePicker, setShowStagePicker] = useState(false);

    const [statusFilters, setStatusFilters] = useState<FilterOption[]>([
        { id: 'all', label: 'All', selected: true },
        { id: 'Hot', label: 'Hot', selected: false },
        { id: 'Warm', label: 'Warm', selected: false },
        { id: 'Cold', label: 'Cold', selected: false },
    ]);

    const [sourceFilters, setSourceFilters] = useState<FilterOption[]>([
        { id: 'all', label: 'All Sources', selected: true },
        { id: 'web', label: 'Web Direct', selected: false },
        { id: 'facebook', label: 'Facebook Ads', selected: false },
        { id: 'google', label: 'Google Search', selected: false },
        { id: 'referral', label: 'Referral', selected: false },
    ]);

    const [assignedFilters, setAssignedFilters] = useState<FilterOption[]>([
        { id: 'all', label: 'All Team', selected: true },
        { id: 'me', label: 'Me', selected: false },
    ]);

    const [stageFilters, setStageFilters] = useState<FilterOption[]>([
        { id: 'all', label: 'All Stages', selected: true },
        { id: 'Lead', label: 'Lead', selected: false },
        { id: 'Appointment Booked', label: 'Appointment Booked', selected: false },
        { id: 'Qualified', label: 'Qualified', selected: false },
        { id: 'Disqualified', label: 'Disqualified', selected: false },
        { id: 'Not Connected', label: 'Not Connected', selected: false },
        { id: 'Deal Closed', label: 'Deal Closed', selected: false },
        { id: 'DNP', label: 'DNP', selected: false },
        { id: 'Follow Up', label: 'Follow Up', selected: false },
        { id: 'Call Back', label: 'Call Back', selected: false },
        { id: 'Consultation', label: 'Consultation', selected: false },
        { id: 'Not Interested', label: 'Not Interested', selected: false },
        { id: 'Broadcast Done', label: 'Broadcast Done', selected: false },
        { id: 'Wrong Number', label: 'Wrong Number', selected: false },
        { id: 'Payment Received', label: 'Payment Received', selected: false },
    ]);

    useEffect(() => {
        if (visible) {
            if (initialFilters) {
                const updateFilters = (currentFilters: FilterOption[], selectedIds: string[]) => {
                    return currentFilters.map(f => ({
                        ...f,
                        selected: selectedIds.includes(f.id)
                    }));
                };
                setStatusFilters(prev => updateFilters(prev, initialFilters.status));
                setSourceFilters(prev => updateFilters(prev, initialFilters.source));
                setAssignedFilters(prev => updateFilters(prev, initialFilters.assigned));
                setStageFilters(prev => updateFilters(prev, initialFilters.stage));
            }

            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
            setShowStagePicker(false);
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 220,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible, initialFilters]);

    const toggleFilter = (
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>,
        id: string
    ) => {
        const newFilters = filters.map(f => ({
            ...f,
            selected: f.id === id ? !f.selected : (id === 'all' ? false : f.selected)
        }));

        if (id === 'all') {
            setFilters(newFilters.map(f => ({ ...f, selected: f.id === 'all' })));
        } else {
            setFilters(newFilters.map(f => ({ ...f, selected: f.id === 'all' ? false : f.selected })));
        }
    };

    const handleReset = () => {
        if (targetSection) {
            if (targetSection === 'status') setStatusFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'source') setSourceFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'assigned') setAssignedFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'stage') setStageFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
        } else {
            setStatusFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            setSourceFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            setAssignedFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            setStageFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
        }
    };

    const handleApply = () => {
        onApply({
            status: statusFilters.filter(f => f.selected).map(f => f.id),
            source: sourceFilters.filter(f => f.selected).map(f => f.id),
            assigned: assignedFilters.filter(f => f.selected).map(f => f.id),
            stage: stageFilters.filter(f => f.selected).map(f => f.id),
        });
        onClose();
    };

    const renderPillsSection = (
        title: string,
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>
    ) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.pillsWrap}>
                {filters.map(filter => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[styles.pill, filter.selected && styles.pillActive]}
                        onPress={() => toggleFilter(filters, setFilters, filter.id)}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.pillText, filter.selected && styles.pillTextActive]}>
                            {filter.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderDropdownSection = (
        title: string,
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>
    ) => {
        const selectedFilters = filters.filter(f => f.selected);
        let displayText = 'Select stage';
        if (selectedFilters.length === 1) {
            displayText = selectedFilters[0].label;
        } else if (selectedFilters.length > 1) {
            if (selectedFilters.some(f => f.id === 'all')) {
                displayText = 'All Stages';
            } else {
                displayText = `${selectedFilters.length} Selected`;
            }
        }

        return (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <TouchableOpacity
                    style={styles.selectBtn}
                    onPress={() => setShowStagePicker(v => !v)}
                >
                    <Text style={[styles.selectBtnText, selectedFilters.length === 0 && { color: '#9ca3af' }]}>
                        {displayText}
                    </Text>
                    <MaterialIcons name={showStagePicker ? 'expand-less' : 'expand-more'} size={20} color="#757680" />
                </TouchableOpacity>
                {showStagePicker && (
                    <View style={styles.pickerList}>
                        {filters.map(filter => (
                            <TouchableOpacity
                                key={filter.id}
                                style={[styles.pickerItem, filter.selected && styles.pickerItemActive]}
                                onPress={() => toggleFilter(filters, setFilters, filter.id)}
                            >
                                <Text style={[styles.pickerItemText, filter.selected && styles.pickerItemTextActive]}>{filter.label}</Text>
                                {filter.selected && <MaterialIcons name="check" size={14} color={COLORS.brand} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>
        );
    };

    const renderCheckboxCardsSection = (
        title: string,
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>
    ) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.grid}>
                {filters.map(filter => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[styles.checkboxCard, filter.selected && styles.checkboxCardActive]}
                        onPress={() => toggleFilter(filters, setFilters, filter.id)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.checkboxOuter, filter.selected && styles.checkboxOuterActive]}>
                            {filter.selected && <MaterialIcons name="check" size={14} color={COLORS.brand} />}
                        </View>
                        <Text style={styles.checkboxCardText}>{filter.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const getInitials = (name: string) => {
        if (name === 'All Team') return 'AT';
        if (name === 'Me') return 'ME';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const renderAgentListSection = (
        title: string,
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>
    ) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.agentList}>
                {filters.map(filter => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[styles.agentItem, filter.selected && styles.agentItemActive]}
                        onPress={() => toggleFilter(filters, setFilters, filter.id)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.agentInfoRow}>
                            <View style={styles.agentAvatar}>
                                <Text style={styles.agentAvatarText}>{getInitials(filter.label)}</Text>
                            </View>
                            <Text style={styles.agentName}>{filter.label}</Text>
                        </View>
                        <View style={[styles.radioOuter, filter.selected && styles.radioOuterActive]}>
                            {filter.selected && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                {/* Header (Sticky) */}
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>
                            {targetSection ? `Filter ${targetSection.charAt(0).toUpperCase() + targetSection.slice(1)}` : 'Filter Leads'}
                        </Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Scrollable Content */}
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {(!targetSection || targetSection === 'stage') && renderDropdownSection('Lead Stage', stageFilters, setStageFilters)}
                    {(!targetSection || targetSection === 'status') && renderPillsSection('Temperature', statusFilters, setStatusFilters)}
                    {(!targetSection || targetSection === 'source') && renderCheckboxCardsSection('Source', sourceFilters, setSourceFilters)}
                    {(!targetSection || targetSection === 'assigned') && renderAgentListSection('Assigned Agent', assignedFilters, setAssignedFilters)}
                </ScrollView>

                {/* Sticky Footer */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.clearBtn} onPress={handleReset} activeOpacity={0.7}>
                        <Text style={styles.clearBtnText}>Clear All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.applyBtn} onPress={handleApply} activeOpacity={0.85}>
                        <Text style={styles.applyBtnText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff', // surface-container-lowest
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '90%',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        flexDirection: 'column',
    },
    headerContainer: {
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6', // surface-variant
    },
    dragHandle: {
        width: 48,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0', // outline-variant
        marginBottom: 16,
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1b1b1f', // on-surface
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    scrollView: {
        flexGrow: 0,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: Platform.OS === 'android' ? 120 : 40,
        gap: 24,
    },
    section: {},
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#44464f', // on-surface-variant
        marginBottom: 8,
    },
    
    // --- Segmented Pills (Lead Stage / Status) ---
    pillsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 100,
        backgroundColor: '#efedf2', // surface-container
        borderWidth: 1,
        borderColor: 'transparent',
    },
    pillActive: {
        backgroundColor: COLORS.brand, // primary
    },
    pillText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1b1b1f', // on-surface
    },
    pillTextActive: {
        color: '#ffffff', // on-primary
    },

    // --- Dropdown Picker ---
    selectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#c5c6d0', // outline-variant
        backgroundColor: '#ffffff',
    },
    selectBtnText: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    pickerList: {
        marginTop: 8,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e3e2e6', // surface-variant
        overflow: 'hidden',
    },
    pickerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f2f0f5', // inverse-on-surface
    },
    pickerItemActive: {
        backgroundColor: COLORS.brandOverlay,
    },
    pickerItemText: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    pickerItemTextActive: {
        color: COLORS.brand,
        fontWeight: '600',
    },

    // --- Checkbox Cards (Source) ---
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -4,
    },
    checkboxOuter: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#757680', // outline
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    checkboxOuterActive: {
        borderColor: COLORS.brand, // secondary
        backgroundColor: COLORS.brandOverlay,
    },
    checkboxCardText: {
        fontSize: 14,
        color: '#1b1b1f',
    },

    // A small wrapper component to make grid cards look right
    // Overriding above checkboxCard style for a better card look
    checkboxCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#c5c6d0', // outline-variant
        backgroundColor: '#ffffff', // surface-container-lowest
        flexBasis: '48%',
        margin: '1%',
    },
    checkboxCardActive: {
        borderColor: COLORS.brand,
        backgroundColor: COLORS.brandOverlay,
    },

    // --- Agent List (Assigned) ---
    agentList: {
        gap: 8,
        marginTop: 4,
    },
    agentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    agentItemActive: {
        backgroundColor: COLORS.brandOverlay, // secondary/5
    },
    agentInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    agentAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.brand, // primary-container
        alignItems: 'center',
        justifyContent: 'center',
    },
    agentAvatarText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#ffffff', // on-primary-container
    },
    agentName: {
        fontSize: 14,
        color: '#1b1b1f', // on-surface
    },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#757680', // outline
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioOuterActive: {
        borderColor: COLORS.brand, // secondary
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.brand, // secondary
    },

    // --- Sticky Footer ---
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        backgroundColor: '#ffffff', // surface-container-lowest
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6', // surface-variant
        gap: 16,
    },
    clearBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#c5c6d0', // outline-variant
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    clearBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    applyBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        backgroundColor: COLORS.brand, // secondary
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    applyBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff', // on-secondary
    },
});
