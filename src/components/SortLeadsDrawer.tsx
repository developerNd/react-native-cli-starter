import React from 'react';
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
import { COLORS } from '../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export type SortOption = 'newest' | 'oldest' | 'recent' | 'az' | 'za' | 'followup';

interface SortLeadsDrawerProps {
    visible: boolean;
    onClose: () => void;
    currentSort: SortOption;
    onApplySort: (sort: SortOption) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string; description: string }[] = [
    { value: 'newest', label: 'Newest First', description: 'Show recently added leads at the top' },
    { value: 'oldest', label: 'Oldest First', description: 'Review your earlier prospects' },
    { value: 'recent', label: 'Recent Activity', description: 'Leads with the most recent updates' },
    { value: 'az', label: 'Alphabetical (A-Z)', description: 'Sort by lead or company name' },
    { value: 'za', label: 'Alphabetical (Z-A)', description: 'Reverse alphabetical order' },
    { value: 'followup', label: 'Follow-up Date', description: 'Prioritize upcoming tasks' },
];

export const SortLeadsDrawer = ({ visible, onClose, currentSort, onApplySort }: SortLeadsDrawerProps) => {
    const [selectedSort, setSelectedSort] = React.useState<SortOption>(currentSort);
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (visible) {
            setSelectedSort(currentSort);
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
    }, [visible, currentSort]);

    const handleApply = () => {
        onApplySort(selectedSort);
        onClose();
    };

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
                {/* Handle */}
                <View style={styles.dragHandleContainer}>
                    <View style={styles.dragHandle} />
                </View>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Sort Leads</Text>
                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <MaterialIcons name="close" size={20} color="#44464f" />
                    </TouchableOpacity>
                </View>

                {/* Sort Options List */}
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    {SORT_OPTIONS.map((option) => {
                        const isActive = selectedSort === option.value;
                        return (
                            <TouchableOpacity
                                key={option.value}
                                style={[
                                    styles.optionCard,
                                    isActive && styles.optionCardActive
                                ]}
                                onPress={() => setSelectedSort(option.value)}
                                activeOpacity={0.7}
                            >
                                <View style={styles.optionTextContainer}>
                                    <Text style={[
                                        styles.optionLabel,
                                        isActive && styles.optionLabelActive
                                    ]}>
                                        {option.label}
                                    </Text>
                                    <Text style={styles.optionDescription}>
                                        {option.description}
                                    </Text>
                                </View>
                                
                                {/* Custom Radio Button */}
                                <View style={[
                                    styles.radioOuter,
                                    isActive && styles.radioOuterActive
                                ]}>
                                    {isActive && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Action Button Area */}
                <View style={styles.footer}>
                    <TouchableOpacity 
                        style={styles.applyBtn}
                        onPress={handleApply}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.applyBtnText}>Apply Sort</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(27, 27, 31, 0.4)', // on-surface/40
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff', // changed to white
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '85%',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        flexDirection: 'column',
    },
    dragHandleContainer: {
        width: '100%',
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 4,
    },
    dragHandle: {
        width: 40, 
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0', // outline-variant
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6', // surface-variant
    },
    headerTitle: { 
        fontSize: 20, 
        fontWeight: '600', 
        color: '#1b1b1f',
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
        paddingTop: 16,
        paddingBottom: Platform.OS === 'android' ? 100 : 40,
        gap: 8,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 12,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: 'transparent',
    },
    optionCardActive: {
        backgroundColor: COLORS.brandOverlay, // primary-container/5
        borderColor: COLORS.brand, // primary-container/20
    },
    optionTextContainer: {
        flex: 1,
        flexDirection: 'column',
    },
    optionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f', // on-surface
    },
    optionLabelActive: {
        color: COLORS.brand, // primary
    },
    optionDescription: {
        fontSize: 12,
        color: '#44464f', // on-surface-variant
        marginTop: 4,
    },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#c5c6d0', // outline-variant
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioOuterActive: {
        borderColor: COLORS.brand, // primary-container
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.brand, // primary-container
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        backgroundColor: '#ffffff', // changed to white
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6', // surface-variant
    },
    applyBtn: {
        width: '100%',
        backgroundColor: COLORS.brand, // primary-container
        borderRadius: 100,
        paddingVertical: 12,
        paddingHorizontal: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    applyBtnText: { 
        fontSize: 14, 
        fontWeight: '600', 
        color: '#ffffff', // on-primary
    },
});
