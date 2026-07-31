import React, { useState, useEffect } from 'react';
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
import { COLORS, BORDER_RADIUS, SPACING, FONT_WEIGHTS } from '../constants/theme';
import { authEvents } from '../lib/authEvents';

const { width } = Dimensions.get('window');

export const GlobalErrorModal = () => {
    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const fadeAnim = new Animated.Value(0);

    useEffect(() => {
        const unsubscribe = authEvents.onError((msg) => {
            // Skip showing the modal for subscription errors because SubscriptionGuard
            // now reactively handles them by showing the full-screen Renew UI.
            const isSubscriptionError = msg.toLowerCase().includes('subscription');
            if (isSubscriptionError) return;

            // Don't show multiple modals if one is already visible
            if (!visible) {
                setMessage(msg);
                setVisible(true);
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }).start();
            }
        });

        return () => unsubscribe();
    }, [visible]);

    const handleClose = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
        }).start(() => {
            setVisible(false);
            setMessage('');
        });
    };

    if (!visible) return null;

    const isNetworkError = message.toLowerCase().includes('network') || message.toLowerCase().includes('connect');
    const isSubscriptionError = message.toLowerCase().includes('subscription');

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
                    <View style={[
                        styles.iconContainer, 
                        { backgroundColor: isSubscriptionError ? COLORS.warningLight : COLORS.dangerLight }
                    ]}>
                        <MaterialIcons 
                            name={isNetworkError ? 'wifi-off' : isSubscriptionError ? 'credit-card-off' : 'error-outline'} 
                            size={36} 
                            color={isSubscriptionError ? COLORS.warning : COLORS.danger} 
                        />
                    </View>

                    <Text style={styles.title}>
                        {isNetworkError ? 'Connection Issue' : isSubscriptionError ? 'Subscription Error' : 'System Error'}
                    </Text>
                    
                    <Text style={styles.message}>{message}</Text>

                    <TouchableOpacity
                        style={[
                            styles.btn, 
                            { backgroundColor: isSubscriptionError ? COLORS.warning : COLORS.danger }
                        ]}
                        onPress={handleClose}
                    >
                        <Text style={styles.btnText}>Dismiss</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.7)', // Darker, premium overlay
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    content: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xxl,
        padding: SPACING.xl,
        width: Math.min(width - 40, 360),
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 24,
    },
    iconContainer: {
        width: 72,
        height: 72,
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: 20,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    message: {
        fontSize: 15,
        color: COLORS.slate[500],
        textAlign: 'center',
        marginBottom: SPACING.xl,
        lineHeight: 22,
    },
    btn: {
        width: '100%',
        paddingVertical: 14,
        borderRadius: BORDER_RADIUS.lg,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    btnText: {
        fontSize: 16,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.white,
    },
});
