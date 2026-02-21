import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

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
        { id: 'alex', label: 'Alex R.', selected: false },
        { id: 'sarah', label: 'Sarah T.', selected: false },
        { id: 'mike', label: 'Mike W.', selected: false },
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
        if (visible && initialFilters) {
            // Helper to update filters based on initial values
            const updateFilters = (
                currentFilters: FilterOption[],
                selectedIds: string[]
            ) => {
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

        // If "All" is selected, deselect others
        if (id === 'all') {
            setFilters(newFilters.map(f => ({ ...f, selected: f.id === 'all' })));
        } else {
            // If any other is selected, deselect "All"
            setFilters(newFilters.map(f => ({ ...f, selected: f.id === 'all' ? false : f.selected })));
        }
    };

    const handleReset = () => {
        if (targetSection) {
            // Reset only specific section if focused
            if (targetSection === 'status') setStatusFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'source') setSourceFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'assigned') setAssignedFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
            if (targetSection === 'stage') setStageFilters(prev => prev.map(f => ({ ...f, selected: f.id === 'all' })));
        } else {
            // Reset all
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

    const renderFilterSection = (
        title: string,
        filters: FilterOption[],
        setFilters: React.Dispatch<React.SetStateAction<FilterOption[]>>
    ) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.optionsGrid}>
                {filters.map(filter => (
                    <TouchableOpacity
                        key={filter.id}
                        style={[styles.option, filter.selected && styles.optionSelected]}
                        onPress={() => toggleFilter(filters, setFilters, filter.id)}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.optionText, filter.selected && styles.optionTextSelected]}>
                            {filter.label}
                        </Text>
                        {filter.selected && (
                            <MaterialIcons name="check" size={16} color={COLORS.white} />
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>
                            {targetSection ? `Filter ${targetSection.charAt(0).toUpperCase() + targetSection.slice(1)}` : 'Filter Leads'}
                        </Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Filter Options */}
                    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                        {(!targetSection || targetSection === 'status') && renderFilterSection('Status', statusFilters, setStatusFilters)}
                        {(!targetSection || targetSection === 'source') && renderFilterSection('Source', sourceFilters, setSourceFilters)}
                        {(!targetSection || targetSection === 'assigned') && renderFilterSection('Assigned To', assignedFilters, setAssignedFilters)}
                        {(!targetSection || targetSection === 'stage') && renderFilterSection('Stage', stageFilters, setStageFilters)}
                    </ScrollView>

                    {/* Footer Actions */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                            <Text style={styles.resetText}>Reset All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
                            <Text style={styles.applyText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.xl,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollView: {
        padding: SPACING.xl,
    },
    section: {
        marginBottom: SPACING.xxl,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    optionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        borderWidth: 2,
        borderColor: 'transparent',
        gap: SPACING.xs,
    },
    optionSelected: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    optionText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
    },
    optionTextSelected: {
        color: COLORS.white,
        fontWeight: FONT_WEIGHTS.bold,
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.xl,
        gap: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    resetButton: {
        flex: 1,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    resetText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    applyButton: {
        flex: 2,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    applyText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
});
