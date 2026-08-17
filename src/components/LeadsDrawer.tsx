import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { COLORS } from '../constants/theme';
import {
    Animated,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
} from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MenuItem {
    id: string;
    icon: string;
    label: string;
    description?: string;
    color?: string;
    iconBg?: string;
    danger?: boolean;
    dividerAbove?: boolean;
    onPress: () => void;
}

interface LeadsDrawerProps {
    visible: boolean;
    onClose: () => void;
    menuItems: MenuItem[];
}

export const LeadsDrawer = ({ visible, onClose, menuItems }: LeadsDrawerProps) => {
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (visible) {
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
    }, [visible]);

    const renderItem = (item: MenuItem) => (
        <View key={item.id}>
            {item.dividerAbove && <View style={styles.divider} />}
            <TouchableOpacity
                style={styles.actionItem}
                onPress={() => {
                    item.onPress();
                    onClose();
                }}
                activeOpacity={0.65}
            >
                <View style={[
                    styles.iconCircle,
                    { backgroundColor: item.danger ? '#ffdad6' : (item.iconBg || COLORS.brandLight) }
                ]}>
                    <MaterialIcons
                        name={item.icon as any}
                        size={20}
                        color={item.danger ? '#ba1a1a' : (item.color || COLORS.brand)}
                    />
                </View>
                <View style={styles.actionTextBlock}>
                    <Text style={[styles.actionLabel, item.danger && styles.actionLabelDanger]}>
                        {item.label}
                    </Text>
                    {item.description ? (
                        <Text style={styles.actionDesc}>{item.description}</Text>
                    ) : null}
                </View>
            </TouchableOpacity>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent={true}
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View
                style={[styles.backdrop, { opacity: backdropAnim }]}
            >
                <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    { transform: [{ translateY: slideAnim }] },
                ]}
            >
                {/* Drag handle */}
                <View style={styles.dragHandle} />

                {/* Header */}
                <View style={styles.sheetHeader}>
                    <View style={styles.sheetHeaderIcon}>
                        <MaterialIcons name="tune" size={22} color="#ffffff" />
                    </View>
                    <View>
                        <Text style={styles.sheetTitle}>Lead Actions</Text>
                        <Text style={styles.sheetSubtitle}>Manage your lead database</Text>
                    </View>
                </View>

                {/* Scrollable actions */}
                <ScrollView
                    style={styles.actionList}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    {menuItems.map(renderItem)}
                    <View style={{ height: 8 }} />
                </ScrollView>

                {/* Cancel button */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.7}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 16,
    },
    dragHandle: {
        width: 48,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#c5c6d0',
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 16,
    },
    sheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        marginBottom: 8,
    },
    sheetHeaderIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000000',
    },
    sheetSubtitle: {
        fontSize: 12,
        color: '#44464f',
        marginTop: 1,
    },
    actionList: {
        paddingHorizontal: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 8,
        marginHorizontal: 8,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 12,
    },
    iconCircle: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionTextBlock: {
        flex: 1,
    },
    actionLabel: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1b1b1f',
    },
    actionLabelDanger: {
        color: '#ba1a1a',
    },
    actionDesc: {
        fontSize: 12,
        color: '#44464f',
        marginTop: 1,
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 28,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    cancelBtn: {
        backgroundColor: '#f5f3f8',
        borderRadius: 100,
        paddingVertical: 14,
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000000',
    },
});
