import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';
import { getVisibleMeetingActions } from '../lib/meetingActions';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface ActionItem {
    key: string;
    label: string;
    icon: string;
    iconSet?: 'ionicon' | 'fontawesome';
    color?: string;
    onPress: () => void;
}

interface MeetingActionSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    items?: ActionItem[];
    isCancelled?: boolean;
    isPast?: boolean;
    hasPhone?: boolean;
    hasMeetingLink?: boolean;
    onViewDetails?: () => void;
    onCall?: () => void;
    onWhatsApp?: () => void;
    onJoin?: () => void;
    onReschedule?: () => void;
    onCancel?: () => void;
    onReassignHost?: () => void;
}

export const MeetingActionSheet = ({
    visible,
    onClose,
    title,
    items: customItems,
    isCancelled = false,
    isPast = false,
    hasPhone = false,
    hasMeetingLink = false,
    onViewDetails = () => {},
    onCall = () => {},
    onWhatsApp = () => {},
    onJoin = () => {},
    onReschedule = () => {},
    onCancel = () => {},
    onReassignHost = () => {},
}: MeetingActionSheetProps) => {
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;
    const [isVisible, setIsVisible] = useState(visible);

    useEffect(() => {
        if (visible) {
            setIsVisible(true);
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        } else if (isVisible) {
            handleCloseAnimation();
        }
    }, [visible]);

    const handleCloseAnimation = (callback?: () => void) => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(backdropAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            })
        ]).start(() => {
            setIsVisible(false);
            if (callback) callback();
            else onClose();
        });
    };

    const run = (fn?: () => void) => {
        handleCloseAnimation(() => {
            onClose();
            if (fn) setTimeout(fn, 100);
        });
    };

    if (!isVisible && !visible) return null;

    const visibleKeys = getVisibleMeetingActions({ isCancelled, isPast, hasPhone, hasMeetingLink });

    const allItems: Record<string, ActionItem> = {
        details: { key: 'details', label: 'View Details', icon: 'information-circle-outline', iconSet: 'ionicon', onPress: () => run(onViewDetails) },
        join: { key: 'join', label: 'Join Meeting', icon: 'videocam-outline', iconSet: 'ionicon', color: COLORS.brand, onPress: () => run(onJoin) },
        call: { key: 'call', label: 'Call', icon: 'call-outline', iconSet: 'ionicon', onPress: () => run(onCall) },
        whatsapp: { key: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', iconSet: 'fontawesome', color: '#16a34a', onPress: () => run(onWhatsApp) },
        reassign: { key: 'reassign', label: 'Assign Host', icon: 'swap-horizontal-outline', iconSet: 'ionicon', color: COLORS.brand, onPress: () => run(onReassignHost) },
        reschedule: { key: 'reschedule', label: 'Reschedule', icon: 'calendar-outline', iconSet: 'ionicon', color: COLORS.brand, onPress: () => run(onReschedule) },
        cancel: { key: 'cancel', label: 'Cancel Meeting', icon: 'close-circle-outline', iconSet: 'ionicon', color: COLORS.danger, onPress: () => run(onCancel) },
    };

    const items: ActionItem[] = visibleKeys.map(key => allItems[key]);

    return (
        <Modal visible={isVisible} transparent onRequestClose={() => handleCloseAnimation()} animationType="none">
            <Animated.View style={[styles.overlay, { opacity: backdropAnim }]}>
                <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => handleCloseAnimation()} />
            </Animated.View>
            
            <View style={styles.sheetContainer} pointerEvents="box-none">
                <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                    <View style={styles.handle} />
                    
                    {!!title && (
                        <View style={styles.titleContainer}>
                            <Text style={styles.title} numberOfLines={1}>{title}</Text>
                        </View>
                    )}

                    <View style={styles.content}>
                        {items.map((item, index) => (
                            <TouchableOpacity 
                                key={item.key} 
                                style={[styles.row, index !== items.length - 1 && styles.rowBorder]} 
                                onPress={item.onPress}
                            >
                                <View style={[styles.iconBox, item.color ? { backgroundColor: `${item.color}15` } : { backgroundColor: COLORS.slate[100] }]}>
                                    {item.iconSet === 'fontawesome' ? (
                                        <FontAwesome name={item.icon} size={18} color={item.color || COLORS.slate[600]} />
                                    ) : (
                                        <Icon name={item.icon} size={20} color={item.color || COLORS.slate[600]} />
                                    )}
                                </View>
                                <Text style={[styles.rowText, item.color === COLORS.danger && { color: COLORS.danger }]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        ))}

                        <TouchableOpacity style={styles.closeBtn} onPress={() => handleCloseAnimation()}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
    },
    sheetContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    handle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#e2e8f0',
        alignSelf: 'center',
        marginBottom: 16,
    },
    titleContainer: {
        paddingHorizontal: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
        marginBottom: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
        letterSpacing: 0.3,
    },
    content: {
        paddingHorizontal: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    rowText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
    closeBtn: {
        marginTop: 16,
        height: 52,
        borderRadius: 14,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#475569',
    },
});
