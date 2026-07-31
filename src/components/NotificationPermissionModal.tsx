import React, { useState, useEffect, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, BORDER_RADIUS, SPACING, FONT_WEIGHTS } from '../constants/theme';
import { authEvents } from '../lib/authEvents';
import { NotificationService } from '../lib/notifications';

const { width } = Dimensions.get('window');

export const NOTIFICATION_PROMPT_SHOWN_KEY = 'notificationPermissionPrompted';

export const NotificationPermissionModal = () => {
    const [visible, setVisible] = useState(false);
    // True when opened manually from Notification Settings (bypasses the "only once" gate
    // and falls back to system Settings if the OS won't show a prompt / permission is hard-denied).
    const [manualTrigger, setManualTrigger] = useState(false);
    // True when notifications are already authorized — switches the modal to "disable" mode.
    const [granted, setGranted] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;

    useEffect(() => {
        const unsubscribe = authEvents.onNotificationPermissionPrompt(async (force) => {
            if (!force) {
                const alreadyPrompted = await AsyncStorage.getItem(NOTIFICATION_PROMPT_SHOWN_KEY);
                if (alreadyPrompted === 'true') return;
            }

            const status = await NotificationService.checkPermission();
            const isGranted = NotificationService.isGranted(status);

            if (!force && isGranted) {
                // Auto-prompt with nothing to ask (already granted) — just mark as done, no modal.
                AsyncStorage.setItem(NOTIFICATION_PROMPT_SHOWN_KEY, 'true').catch(() => {});
                return;
            }

            setManualTrigger(!!force);
            setGranted(isGranted);
            setVisible(true);
            setTimeout(() => {
                Animated.parallel([
                    Animated.timing(fadeAnim, {
                        toValue: 1,
                        duration: 300,
                        useNativeDriver: true,
                    }),
                    Animated.spring(scaleAnim, {
                        toValue: 1,
                        friction: 8,
                        useNativeDriver: true,
                    })
                ]).start();
            }, 50);
        });

        return () => unsubscribe();
    }, [fadeAnim, scaleAnim]);

    const close = (callback?: () => void) => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 0.9,
                duration: 200,
                useNativeDriver: true,
            })
        ]).start(() => {
            setVisible(false);
            callback?.();
        });
    };

    const handlePrimary = () => {
        close(async () => {
            if (granted) {
                // Apps can't revoke their own notification permission — only OS Settings can.
                await NotificationService.openNotificationSettings();
                return;
            }

            if (!manualTrigger) {
                AsyncStorage.setItem(NOTIFICATION_PROMPT_SHOWN_KEY, 'true').catch(() => {});
            }

            await NotificationService.requestUserPermission();
            const status = await NotificationService.checkPermission();
            authEvents.emitPermissionResult(status);

            // Android 10-12 (no in-app grant path) or Android 13+ permanently denied:
            // the OS can't be asked again from here — send the user to Settings.
            if (!NotificationService.isGranted(status)) {
                await NotificationService.openNotificationSettings();
            }
        });
    };

    const handleSecondary = () => {
        close(() => {
            if (!manualTrigger) {
                AsyncStorage.setItem(NOTIFICATION_PROMPT_SHOWN_KEY, 'true').catch(() => {});
            }
        });
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleSecondary}
        >
            <View style={styles.overlay}>
                <Animated.View style={[
                    styles.content,
                    { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
                ]}>
                    <View style={styles.iconWrapper}>
                        <MaterialIcons name="notifications-active" size={40} color={COLORS.primary} />
                    </View>

                    <Text style={styles.title}>{granted ? 'Notifications are on' : 'Enable Notifications'}</Text>
                    <Text style={styles.message}>
                        {granted ? 'Turn off anytime in system settings.' : 'Get alerts for new leads and meetings.'}
                    </Text>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.enableBtn} onPress={handlePrimary}>
                            <Text style={styles.enableText}>{granted ? 'Disable' : 'Enable Notifications'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.dismissBtn} onPress={handleSecondary}>
                            <Text style={styles.dismissText}>{granted ? 'Close' : 'Not Now'}</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    content: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xxl,
        width: width * 0.88,
        padding: SPACING.xl,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 32,
    },
    iconWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: `${COLORS.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: 22,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[900],
        textAlign: 'center',
        marginBottom: SPACING.md,
        letterSpacing: -0.5,
    },
    message: {
        fontSize: 15,
        color: COLORS.slate[600],
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '500',
        marginBottom: SPACING.xl,
    },
    footer: {
        width: '100%',
    },
    enableBtn: {
        width: '100%',
        height: 56,
        borderRadius: BORDER_RADIUS.lg,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
        marginBottom: SPACING.sm,
    },
    enableText: {
        fontSize: 16,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    dismissBtn: {
        width: '100%',
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dismissText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
});
