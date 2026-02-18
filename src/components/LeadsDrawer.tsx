import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import {
    Animated,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

interface MenuItem {
    id: string;
    icon: string;
    label: string;
    description?: string;
    color?: string;
    onPress: () => void;
}

interface LeadsDrawerProps {
    visible: boolean;
    onClose: () => void;
    menuItems: MenuItem[];
}

export const LeadsDrawer = ({ visible, onClose, menuItems }: LeadsDrawerProps) => {
    const slideAnim = React.useRef(new Animated.Value(-300)).current;

    React.useEffect(() => {
        if (visible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: -300,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const renderMenuItem = (item: MenuItem) => (
        <TouchableOpacity
            key={item.id}
            style={styles.menuItem}
            onPress={() => {
                item.onPress();
                onClose();
            }}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: item.color ? `${item.color}15` : COLORS.background }]}>
                <MaterialIcons
                    name={item.icon}
                    size={24}
                    color={item.color || COLORS.primary}
                />
            </View>
            <View style={styles.menuItemContent}>
                <Text style={styles.menuItemLabel}>{item.label}</Text>
                {item.description && (
                    <Text style={styles.menuItemDescription}>{item.description}</Text>
                )}
            </View>
            <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[300]} />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                {/* Backdrop */}
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />

                {/* Drawer Content */}
                <Animated.View
                    style={[
                        styles.drawerContainer,
                        { transform: [{ translateX: slideAnim }] }
                    ]}
                >
                    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'bottom']}>
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerContent}>
                                <View style={styles.headerIcon}>
                                    <MaterialIcons name="menu" size={24} color={COLORS.primary} />
                                </View>
                                <View>
                                    <Text style={styles.headerTitle}>Leads Menu</Text>
                                    <Text style={styles.headerSubtitle}>Quick Actions</Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                <MaterialIcons name="close" size={24} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {/* Menu Items */}
                        <View style={styles.menuContainer}>
                            {menuItems.map(renderMenuItem)}
                        </View>

                        {/* Footer */}
                        <View style={styles.footer}>
                            <View style={styles.footerDivider} />
                            <Text style={styles.footerText}>LeadBajaar CRM v1.0</Text>
                        </View>
                    </SafeAreaView>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    drawerContainer: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 300,
        backgroundColor: COLORS.white,
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.xl,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: `${COLORS.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    headerSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuContainer: {
        flex: 1,
        paddingTop: SPACING.md,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xl,
        gap: SPACING.md,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: BORDER_RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuItemContent: {
        flex: 1,
    },
    menuItemLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    menuItemDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    footer: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    footerDivider: {
        width: '100%',
        height: 1,
        backgroundColor: COLORS.border,
        marginBottom: SPACING.md,
    },
    footerText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        fontWeight: FONT_WEIGHTS.medium,
    },
});
