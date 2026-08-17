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
import { authEvents } from '../lib/authEvents';
import { NotificationService } from '../lib/notifications';
import { COLORS, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

const { width } = Dimensions.get('window');

export const NOTIFICATION_PROMPT_SHOWN_KEY = 'notificationPermissionPrompted';

export const NotificationPermissionModal = () => {
    const [visible, setVisible] = useState(false);
    const [manualTrigger, setManualTrigger] = useState(false);
    const [granted, setGranted] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        const unsubscribe = authEvents.onNotificationPermissionPrompt(async (force) => {
            if (!force) {
                const alreadyPrompted = await AsyncStorage.getItem(NOTIFICATION_PROMPT_SHOWN_KEY);
                if (alreadyPrompted === 'true') return;
            }

            const status = await NotificationService.checkPermission();
            const isGranted = NotificationService.isGranted(status);

            if (!force && isGranted) {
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
                        duration: 250,
                        useNativeDriver: true,
                    }),
                    Animated.spring(scaleAnim, {
                        toValue: 1,
                        friction: 8,
                        tension: 100,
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
                toValue: 0.95,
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
                await NotificationService.openNotificationSettings();
                return;
            }

            if (!manualTrigger) {
                AsyncStorage.setItem(NOTIFICATION_PROMPT_SHOWN_KEY, 'true').catch(() => {});
            }

            await NotificationService.requestUserPermission();
            const status = await NotificationService.checkPermission();
            authEvents.emitPermissionResult(status);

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
                    <Text style={styles.title}>{granted ? 'Notifications are on' : 'Enable Notifications'}</Text>
                    <Text style={styles.message}>
                        {granted ? 'Turn off anytime in system settings.' : 'Get alerts for new leads and meetings.'}
                    </Text>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.dismissBtn} onPress={handleSecondary}>
                            <Text style={styles.dismissText}>{granted ? 'Close' : 'Not Now'}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={[styles.enableBtn, granted && { backgroundColor: COLORS.danger }]} 
                            onPress={handlePrimary}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.enableText}>{granted ? 'Disable' : 'Enable'}</Text>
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
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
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
    footer: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
        justifyContent: 'flex-end',
    },
    enableBtn: {
        paddingHorizontal: 20,
        minWidth: 100,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
    },
    enableText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.white,
    },
    dismissBtn: {
        paddingHorizontal: 20,
        minWidth: 100,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    dismissText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600],
    },
});
