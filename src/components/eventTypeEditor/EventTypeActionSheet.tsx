import React, { useRef, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Platform, Animated, Easing, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { EventType } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/theme';

interface EventTypeActionSheetProps {
    visible: boolean;
    eventType: EventType | null;
    onClose: () => void;
    onCopyLink: () => void;
    onShare: () => void;
    onViewBookingPage: () => void;
    onEdit?: () => void;

    onToggleActive: () => void;
    onDelete: () => void;
}

const CustomSwitch = ({ value, onValueChange }: { value: boolean; onValueChange: () => void }) => {
    const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: value ? 1 : 0,
            duration: 200,
            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
            useNativeDriver: false,
        }).start();
    }, [value]);

    const backgroundColor = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['#e1e2e4', COLORS.brand], // surface-container-highest to secondary
    });

    const translateX = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [2, 22],
    });

    return (
        <TouchableOpacity activeOpacity={0.8} onPress={onValueChange}>
            <Animated.View style={[styles.switchTrack, { backgroundColor }]}>
                <Animated.View style={[styles.switchThumb, { transform: [{ translateX }] }]} />
            </Animated.View>
        </TouchableOpacity>
    );
};

export const EventTypeActionSheet = ({
    visible,
    eventType,
    onClose,
    onCopyLink,
    onShare,
    onViewBookingPage,
    onEdit,
    onToggleActive,
    onDelete,
}: EventTypeActionSheetProps) => {
    const { user } = useAuth();
    const slideAnim = useRef(new Animated.Value(800)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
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
                    toValue: 800,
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

    if (!eventType) return null;

    const run = (fn: () => void) => {
        onClose();
        setTimeout(fn, 200);
    };

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <Animated.View style={[styles.overlay, { opacity: backdropAnim }]}>
                <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
                <View style={styles.sheetContainer}>
                    <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                        {/* Drag Handle & Header */}
                        <View style={styles.header}>
                            <View style={styles.handle} />
                            <View style={styles.metaContainer}>
                                <Text style={styles.metaTitle}>{eventType.title}</Text>
                                <View style={styles.metaSubtitleRow}>
                                    <MaterialCommunityIcons name="account-outline" size={16} color="#44464f" />
                                    <Text style={styles.metaSubtitleText}> One-on-one · </Text>
                                    <MaterialCommunityIcons name="clock-outline" size={16} color="#44464f" />
                                    <Text style={styles.metaSubtitleText}> {eventType.duration} mins</Text>
                                </View>
                                <Text style={styles.metaHostText}>Host: {user?.name || 'Unknown'}</Text>
                            </View>
                        </View>

                        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
                            
                            {/* SCHEDULING */}
                            <View style={styles.group}>
                                <Text style={styles.groupLabel}>SCHEDULING</Text>
                                <View style={styles.groupCard}>
                                    {onEdit && (
                                        <TouchableOpacity style={[styles.actionRow, styles.actionRowBorder]} onPress={() => run(onEdit)}>
                                            <MaterialCommunityIcons name="pencil-outline" size={20} color={COLORS.slate[700]} style={styles.actionIcon} />
                                            <Text style={styles.actionText}>Edit event type</Text>
                                        </TouchableOpacity>
                                    )}
                                    <TouchableOpacity style={[styles.actionRow, styles.actionRowBorder]} onPress={() => run(onCopyLink)}>
                                        <MaterialCommunityIcons name="content-copy" size={20} color={COLORS.brand} style={styles.actionIcon} />
                                        <Text style={styles.actionText}>Copy booking link</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.actionRow, styles.actionRowBorder]} onPress={() => run(onViewBookingPage)}>
                                        <MaterialCommunityIcons name="eye-outline" size={20} color="#44464f" style={styles.actionIcon} />
                                        <Text style={styles.actionText}>View booking page</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.actionRow} onPress={() => run(onShare)}>
                                        <MaterialCommunityIcons name="share-variant-outline" size={20} color="#44464f" style={styles.actionIcon} />
                                        <Text style={styles.actionText}>Share booking link</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>


                            {/* DANGER */}
                            <View style={[styles.group, { marginBottom: Platform.OS === 'ios' ? 40 : 24 }]}>
                                <Text style={[styles.groupLabel, { color: '#ba1a1a' }]}>DANGER</Text>
                                <View style={[styles.groupCard, { backgroundColor: 'rgba(255, 218, 214, 0.2)', borderColor: '#ffdad6' }]}>
                                    <TouchableOpacity style={styles.actionRow} onPress={() => run(onDelete)}>
                                        <MaterialCommunityIcons name="delete-outline" size={20} color="#ba1a1a" style={styles.actionIcon} />
                                        <Text style={[styles.actionText, { color: '#ba1a1a', fontWeight: '600' }]}>Delete event</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            
                        </ScrollView>
                    </Animated.View>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(23, 32, 51, 0.4)',
    },
    sheetContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '85%',
        elevation: 1, // subtle elevation for android
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#c5c6d0',
        alignItems: 'center',
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0',
        marginBottom: 16,
    },
    metaContainer: {
        alignItems: 'center',
        width: '100%',
    },
    metaTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#191c1e',
        marginBottom: 4,
    },
    metaSubtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    metaSubtitleText: {
        fontSize: 12,
        color: '#44464f',
    },
    metaHostText: {
        fontSize: 12,
        color: '#44464f',
        marginTop: 4,
    },
    content: {
        flexGrow: 1,
    },
    contentContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    group: {
        marginBottom: 24,
    },
    groupLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#8b95ac',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        marginBottom: 8,
        marginLeft: 16,
    },
    groupCard: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        overflow: 'hidden',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    actionRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#c5c6d0',
    },
    actionIcon: {
        marginRight: 12,
    },
    actionText: {
        fontSize: 14,
        color: '#191c1e',
        flex: 1,
    },
    switchTrack: {
        width: 44,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
    },
    switchThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#d1d5db',
    },
});
