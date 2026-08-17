import React, { useEffect, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
    ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

const { width } = Dimensions.get('window');

export type AppModalType = 'confirm' | 'success' | 'error' | 'info';

interface AppModalProps {
    visible: boolean;
    type?: AppModalType;
    title: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    destructive?: boolean;
    loading?: boolean;
    onConfirm?: () => void;
    onDismiss: () => void;
}

const ICONS: Record<AppModalType, { name: string; color: string; bg: string }> = {
    confirm: { name: 'help-outline', color: COLORS.brand, bg: `${COLORS.brand}18` },
    success: { name: 'check-circle', color: COLORS.success, bg: `${COLORS.success}15` },
    error: { name: 'error-outline', color: COLORS.danger, bg: `${COLORS.danger}15` },
    info: { name: 'info-outline', color: COLORS.brand, bg: `${COLORS.brand}18` },
};

/**
 * Generic app-styled modal for confirmations and result messages —
 * used in place of the native Alert.alert to keep a consistent look.
 */
export const AppModal = ({
    visible,
    type = 'info',
    title,
    message,
    confirmText,
    cancelText = 'Cancel',
    destructive = false,
    loading = false,
    onConfirm,
    onDismiss,
}: AppModalProps) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;

    useEffect(() => {
        if (!visible) return;
        fadeAnim.setValue(0);
        scaleAnim.setValue(0.9);
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, friction: 8, useNativeDriver: true }),
        ]).start();
    }, [visible, fadeAnim, scaleAnim]);

    if (!visible) return null;

    const icon = ICONS[type];
    const isConfirm = type === 'confirm';

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={isConfirm ? undefined : onDismiss}
            >
                <Animated.View
                    onStartShouldSetResponder={() => true}
                    style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}
                >
                    {!isConfirm && (
                        <TouchableOpacity style={styles.closeBtn} onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialIcons name="close" size={20} color={COLORS.slate[400]} />
                        </TouchableOpacity>
                    )}

                    {/* Icon removed for cleaner look */}

                    <Text style={styles.title}>{title}</Text>
                    {!!message && <Text style={styles.message}>{message}</Text>}

                    {isConfirm ? (
                        <View style={styles.row}>
                            <TouchableOpacity style={styles.secondaryBtn} onPress={onDismiss} disabled={loading}>
                                <Text style={styles.secondaryText}>{cancelText}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.primaryBtn, destructive && styles.dangerBtn]}
                                onPress={onConfirm}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={styles.primaryText}>{confirmText}</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.row}>
                            <TouchableOpacity style={styles.primaryBtn} onPress={onDismiss}>
                                <Text style={styles.primaryText}>{confirmText || 'OK'}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </Animated.View>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    content: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        width: width * 0.85,
        padding: 24,
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
        position: 'relative',
    },
    closeBtn: {
        position: 'absolute',
        top: SPACING.sm,
        right: SPACING.sm,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.slate[100],
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    iconWrapper: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: 8,
    },
    message: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[500],
        marginBottom: 24,
        lineHeight: 22,
    },
    row: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
        justifyContent: 'flex-end',
    },
    primaryBtn: {
        paddingHorizontal: 20,
        minWidth: 100,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dangerBtn: {
        backgroundColor: COLORS.danger,
    },
    primaryText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
    secondaryBtn: {
        paddingHorizontal: 20,
        minWidth: 100,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryText: {
        color: COLORS.slate[600],
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
    },
});
