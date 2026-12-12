import React, { useRef, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, Platform } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EVENT_TEMPLATES } from '../../constants/event-templates';

interface EventTemplateSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectTemplate: (templateId: string) => void;
}

export const EventTemplateSelectionModal = ({
    visible,
    onClose,
    onSelectTemplate,
}: EventTemplateSelectionModalProps) => {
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

    const run = (fn: () => void) => {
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
        ]).start(() => {
            onClose();
            fn();
        });
    };

    const handleBackdropPress = () => {
        run(() => {});
    };

    if (!visible) return null;

    return (
        <Modal visible transparent animationType="none" onRequestClose={handleBackdropPress}>
            <View style={styles.overlay}>
                <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                    <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={handleBackdropPress} />
                </Animated.View>
                
                <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                    <View style={styles.handle} />
                    
                    <View style={styles.header}>
                        <View style={styles.headerIconWrapper}>
                            <MaterialIcons name="event-available" size={22} color={COLORS.brand} />
                        </View>
                        <View style={styles.headerTextContainer}>
                            <Text style={styles.title}>Choose an Event Template</Text>
                            <Text style={styles.subtitle}>Start with a pre-configured template or build your own from scratch.</Text>
                        </View>
                    </View>

                    <ScrollView style={styles.scrollBody} contentContainerStyle={styles.scrollContent}>
                        
                        {/* Guided Setup */}
                        <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => run(() => onSelectTemplate('scratch'))}>
                            <View style={styles.cardHeader}>
                                <View style={[styles.iconBox, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                                    <MaterialIcons name="auto-awesome" size={22} color="#2563EB" />
                                </View>
                                <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[400]} />
                            </View>
                            <Text style={styles.cardTitle}>Guided Setup</Text>
                            <Text style={styles.cardSubtitle}>Answer a few questions and we'll set up the event configuration for you.</Text>
                        </TouchableOpacity>

                        {/* One on One */}
                        <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => run(() => onSelectTemplate('one_on_one'))}>
                            <View style={styles.cardHeader}>
                                <View style={[styles.iconBox, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}>
                                    <MaterialIcons name="person" size={22} color="#6366F1" />
                                </View>
                                <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[400]} />
                            </View>
                            <Text style={styles.cardTitle}>One-on-One Event</Text>
                            <Text style={styles.cardSubtitle}>Good for coffee chats, 1:1 interviews, etc. Start from scratch.</Text>
                        </TouchableOpacity>

                        {/* Group */}
                        <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => run(() => onSelectTemplate('group'))}>
                            <View style={styles.cardHeader}>
                                <View style={[styles.iconBox, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                                    <MaterialIcons name="groups" size={22} color="#10B981" />
                                </View>
                                <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[400]} />
                            </View>
                            <Text style={styles.cardTitle}>Group Event</Text>
                            <Text style={styles.cardSubtitle}>Good for webinars, online classes, etc. Start from scratch.</Text>
                        </TouchableOpacity>

                        {/* Predefined Templates */}
                        {EVENT_TEMPLATES.map((template) => (
                            <TouchableOpacity key={template.id} style={styles.card} activeOpacity={0.7} onPress={() => run(() => onSelectTemplate(template.id))}>
                                <View style={styles.cardHeader}>
                                    <View style={[styles.iconBox, { backgroundColor: COLORS.slate[50], borderColor: COLORS.slate[200] }]}>
                                        <MaterialIcons name={template.icon} size={22} color={COLORS.slate[700]} />
                                    </View>
                                    <View style={styles.headerRight}>
                                        {template.badge && (
                                            <View style={styles.badge}>
                                                <Text style={styles.badgeText}>{template.badge}</Text>
                                            </View>
                                        )}
                                        <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[400]} />
                                    </View>
                                </View>
                                <Text style={styles.cardTitle}>{template.name}</Text>
                                <Text style={styles.cardSubtitle}>{template.description}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xl,
        borderTopRightRadius: BORDER_RADIUS.xl,
        maxHeight: '90%',
        paddingBottom: 20, // safe area spacing roughly
    },
    handle: {
        width: 36,
        height: 4,
        backgroundColor: COLORS.slate[200],
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 4,
    },
    header: {
        flexDirection: 'row',
        padding: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[100],
        gap: SPACING.md,
        alignItems: 'center',
    },
    headerIconWrapper: {
        width: 44,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.brand + '15',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTextContainer: {
        flex: 1,
    },
    title: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[900],
        marginBottom: 2,
    },
    subtitle: {
        fontSize: 13,
        color: COLORS.slate[500],
        lineHeight: 18,
    },
    scrollBody: {
        maxHeight: '100%',
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xl * 2,
        gap: SPACING.md,
    },
    card: {
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.white,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.md,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.slate[100],
    },
    badgeText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[700],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: 13,
        color: COLORS.slate[500],
        lineHeight: 18,
    },
});
