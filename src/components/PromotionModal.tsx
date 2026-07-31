import React, { useState, useEffect, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
    Image,
    Linking,
    ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_WEIGHTS, FONT_SIZES } from '../constants/theme';
import { authEvents } from '../lib/authEvents';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../lib/api';

const { width, height } = Dimensions.get('window');

export const PromotionModal = () => {
    const [visible, setVisible] = useState(false);
    const [promotion, setPromotion] = useState<any>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.9)).current;

    useEffect(() => {
        const unsubscribe = authEvents.onPromotion((data) => {
            if (!visible && data) {
                setPromotion(data);
                setVisible(true);
                // Use a slight delay to ensure the Modal is fully mounted on Android before animating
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
            }
        });

        return () => unsubscribe();
    }, [visible, fadeAnim, scaleAnim]);

    const handleClose = async () => {
        if (!promotion) return;

        const data = promotion.data || {};
        const frequency = data.frequency || 'once';

        // If 'once', mark as read on server
        if (frequency === 'once') {
            try {
                await api.post('/notifications/mark-read', { notification_ids: [promotion.id] });
            } catch (e) {
                console.warn('[PromotionModal] Failed to mark as read:', e);
            }
        }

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
            setPromotion(null);
        });
    };

    const handleCTA = () => {
        const data = promotion.data || {};
        if (data.cta_link) {
            Linking.openURL(data.cta_link);
        }
        handleClose();
    };

    if (!visible || !promotion) return null;

    const data = promotion.data || {};
    const alertType = data.alert_type || 'info';

    const getColors = () => {
        switch (alertType) {
            case 'warning': return { primary: COLORS.warning, light: `${COLORS.warning}15`, text: COLORS.warning };
            case 'success': return { primary: COLORS.success, light: `${COLORS.success}15`, text: COLORS.success };
            default: return { primary: COLORS.primary, light: `${COLORS.primary}15`, text: COLORS.primary };
        }
    };

    const colors = getColors();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <Animated.View style={[
                    styles.content, 
                    { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
                ]}>
                    <TouchableOpacity style={styles.closeIcon} onPress={handleClose}>
                        <MaterialIcons name="close" size={24} color={COLORS.slate[400]} />
                    </TouchableOpacity>

                    {promotion.image_url && (
                        <Image 
                            source={{ uri: promotion.image_url }} 
                            style={styles.image}
                            resizeMode="cover"
                        />
                    )}

                    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                        {!promotion.image_url && (
                            <View style={[styles.iconWrapper, { backgroundColor: colors.light }]}>
                                <MaterialIcons name="campaign" size={40} color={colors.primary} />
                            </View>
                        )}

                        <Text style={styles.title}>{promotion.title}</Text>
                        <Text style={styles.message}>{promotion.message}</Text>
                    </ScrollView>

                    <View style={styles.footer}>
                        {data.cta_link && (
                            <TouchableOpacity
                                style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
                                onPress={handleCTA}
                            >
                                <Text style={styles.ctaText}>{data.cta_text || 'Learn More'}</Text>
                                <MaterialIcons name="open-in-new" size={18} color={COLORS.white} style={{ marginLeft: 8 }} />
                            </TouchableOpacity>
                        )}
                        
                        <TouchableOpacity
                            style={styles.dismissBtn}
                            onPress={handleClose}
                        >
                            <Text style={styles.dismissText}>Maybe Later</Text>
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
        width: width * 0.92,
        maxHeight: height * 0.85,
        overflow: 'hidden',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.4,
        shadowRadius: 24,
        elevation: 32,
    },
    closeIcon: {
        position: 'absolute',
        top: 16,
        right: 16,
        zIndex: 10,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 20,
        padding: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    image: {
        width: '100%',
        height: 250,
        backgroundColor: COLORS.slate[100],
    },
    scroll: {
        maxHeight: 400,
    },
    scrollContent: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    iconWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: 24,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[900],
        textAlign: 'center',
        marginBottom: SPACING.md,
        letterSpacing: -0.5,
    },
    message: {
        fontSize: 16,
        color: COLORS.slate[600],
        textAlign: 'center',
        lineHeight: 24,
        fontWeight: '500',
    },
    footer: {
        padding: SPACING.xl,
        paddingTop: 0,
    },
    ctaBtn: {
        width: '100%',
        height: 56,
        borderRadius: BORDER_RADIUS.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
        marginBottom: SPACING.sm,
    },
    ctaText: {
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
