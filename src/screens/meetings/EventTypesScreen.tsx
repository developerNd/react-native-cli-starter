import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Clipboard, Linking, Share } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { getEventTypes, updateEventType, deleteEventType, EventType } from '../../lib/api';
import { formatEventTypeSubtitle, formatAvailabilitySummary, getEventTypeBookingUrl } from '../../lib/eventTypeFormat';
import { useAuth } from '../../contexts/AuthContext';
import { EventTypeActionSheet } from '../../components/eventTypeEditor/EventTypeActionSheet';
import { EventTemplateSelectionModal } from '../../components/meetings/EventTemplateSelectionModal';
import { AppModal, AppModalType } from '../../components/AppModal';
import { Toast } from '../../components/Toast';
import { EVENT_TEMPLATES } from '../../constants/event-templates';
import { buildDraftFromWizardAnswers, WizardAnswers } from '../../lib/eventTypeWizard';

export default function EventTypesScreen(props: any) {
    const navigation = useNavigation<any>();
    const { user } = useAuth();
    const [eventTypes, setEventTypes] = useState<EventType[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSheetItem, setActiveSheetItem] = useState<EventType | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<EventType | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [resultModal, setResultModal] = useState<{ type: AppModalType; title: string; message?: string } | null>(null);
    const [toastVisible, setToastVisible] = useState(false);
    const [templateModalVisible, setTemplateModalVisible] = useState(false);

    const fetchEventTypes = async () => {
        try {
            setLoading(true);
            const data = await getEventTypes();
            setEventTypes(data);
        } catch (error) {
            console.error('Failed to fetch event types:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchEventTypes();
        }, [])
    );

    const handleToggleActive = async (item: EventType) => {
        const newActive = !item.active;
        setEventTypes(prev => prev.map(e => e.id === item.id ? { ...e, active: newActive } : e));
        try {
            await updateEventType(item.id, { active: newActive });
        } catch (error) {
            setEventTypes(prev => prev.map(e => e.id === item.id ? { ...e, active: item.active } : e));
        }
    };

    const handleCopyLink = (item: EventType) => {
        const url = getEventTypeBookingUrl(item, user?.name);
        Clipboard.setString(url);
        setToastVisible(true);
    };

    const handleViewBookingPage = (item: EventType) => {
        Linking.openURL(getEventTypeBookingUrl(item, user?.name));
    };

    const handleShare = async (item: EventType) => {
        try {
            const url = getEventTypeBookingUrl(item, user?.name);
            await Share.share({
                message: `Book a meeting with me: ${url}`,
                url: url,
                title: `Book: ${item.title}`,
            });
        } catch (error) {
            console.error('Error sharing link:', error);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            await deleteEventType(deleteTarget.id);
            setEventTypes(prev => prev.filter(e => e.id !== deleteTarget.id));
            setDeleteTarget(null);
        } catch (error: any) {
            setDeleteTarget(null);
            setResultModal({ type: 'error', title: 'Error', message: error?.message || 'Failed to delete event' });
        } finally {
            setDeleting(false);
        }
    };

    const getDeviceTimezone = () => {
        try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        } catch {
            return 'UTC';
        }
    };

    const handleSelectTemplate = (templateId: string) => {
        setTemplateModalVisible(false);
        if (templateId === 'scratch') {
            navigation.navigate('EventTypeWizard', {});
        } else if (templateId === 'one_on_one') {
            navigation.navigate('EventTypeEditor', { eventType: { type: 'one_on_one' } });
        } else if (templateId === 'group') {
            navigation.navigate('EventTypeEditor', { eventType: { type: 'group' } });
        } else {
            const template = EVENT_TEMPLATES.find(t => t.id === templateId);
            if (template) {
                const templateName = template.name.replace('{{userName}}', user?.name || 'Your Name');
                
                if (template.fullPayload) {
                    const draft = {
                        ...template.fullPayload,
                        title: templateName,
                        description: template.description,
                    };
                    navigation.navigate('EventTypeEditor', { eventType: draft });
                } else if (template.answers) {
                    // Ensure default values for any missing answers to satisfy WizardAnswers type
                    const fullAnswers: WizardAnswers = {
                        purpose: template.answers.purpose || 'consultation',
                        duration: template.answers.duration || 30,
                        format: template.answers.format || 'one_on_one',
                        location: template.answers.location || 'video',
                        schedulePattern: template.answers.schedulePattern || 'wide_open',
                        notice: template.answers.notice || 'one_day',
                        buffer: template.answers.buffer || 'none',
                        dailyCap: template.answers.dailyCap || 'none',
                        bookingWindowDays: template.answers.bookingWindowDays || 60,
                        extraQuestions: template.answers.extraQuestions || [],
                        groupSize: template.answers.groupSize,
                        dailyCapCustom: template.answers.dailyCapCustom,
                    };
                    
                    const draft = buildDraftFromWizardAnswers(fullAnswers, getDeviceTimezone());
                    draft.title = templateName;
                    draft.description = template.description;
                    
                    navigation.navigate('EventTypeEditor', { eventType: draft });
                }
            }
        }
    };

    const renderItem = ({ item }: { item: EventType }) => (
        <View style={styles.card}>
            <View style={[styles.accentBar, { backgroundColor: item.active ? COLORS.brand : COLORS.slate[300] }]} />
            <View style={styles.cardContent}>
                <View style={styles.titleRow}>
                    <Text style={[styles.cardTitle, !item.active && styles.cardTitleOff]} numberOfLines={1}>{item.title}</Text>
                    <View style={styles.statusBadge}>
                        <View style={[styles.statusDot, { backgroundColor: item.active ? '#22c55e' : COLORS.slate[400] }]} />
                        <Text style={styles.statusText}>{item.active ? 'Active' : 'Inactive'}</Text>
                    </View>
                </View>
                
                <View style={styles.infoRow}>
                    <MaterialIcons name="person" size={16} color={COLORS.slate[500]} />
                    <Text style={styles.cardSubtitle}>{formatEventTypeSubtitle(item)}</Text>
                </View>
                <View style={styles.infoRow}>
                    <MaterialIcons name="schedule" size={16} color={COLORS.slate[500]} />
                    <Text style={styles.cardAvailability}>{formatAvailabilitySummary(item.scheduling)}</Text>
                </View>

                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleCopyLink(item)}>
                        <MaterialIcons name="content-copy" size={16} color={COLORS.brand} />
                        <Text style={styles.actionBtnText} numberOfLines={1}>Copy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleShare(item)}>
                        <MaterialIcons name="share" size={16} color={COLORS.brand} />
                        <Text style={styles.actionBtnText} numberOfLines={1}>Share</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => setActiveSheetItem(item)}>
                        <MaterialIcons name="more-horiz" size={18} color={COLORS.brand} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <ScreenHeader
                title="Booking Links"
                showBack
                transparent
                rightElement={
                    <TouchableOpacity style={styles.addIconBtn} onPress={() => setTemplateModalVisible(true)}>
                        <MaterialIcons name="add" size={24} color={COLORS.brand} />
                    </TouchableOpacity>
                }
            />

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color={COLORS.brand} />
                </View>
            ) : (
                <FlatList
                    data={eventTypes}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    ListHeaderComponent={
                        <View style={styles.headerSubtitleContainer}>
                            <Text style={styles.headerSubtitle}>Create and manage links that let leads schedule meetings.</Text>
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <MaterialIcons name="event-note" size={40} color={COLORS.slate[300]} />
                            <Text style={styles.emptyText}>No events yet</Text>
                            <Text style={styles.emptySubtext}>Create one to start accepting bookings.</Text>
                        </View>
                    }
                />
            )}

            <EventTypeActionSheet
                visible={!!activeSheetItem}
                eventType={activeSheetItem}
                onClose={() => setActiveSheetItem(null)}
                onCopyLink={() => activeSheetItem && handleCopyLink(activeSheetItem)}
                onShare={() => activeSheetItem && handleShare(activeSheetItem)}
                onViewBookingPage={() => activeSheetItem && handleViewBookingPage(activeSheetItem)}
                onEdit={() => activeSheetItem && navigation.navigate('EventTypeEditor', { eventType: activeSheetItem })}

                onToggleActive={() => activeSheetItem && handleToggleActive(activeSheetItem)}
                onDelete={() => setDeleteTarget(activeSheetItem)}
            />

            <AppModal
                visible={!!deleteTarget}
                type="confirm"
                title="Delete Event"
                message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                destructive
                loading={deleting}
                onConfirm={confirmDelete}
                onDismiss={() => setDeleteTarget(null)}
            />

            <EventTemplateSelectionModal
                visible={templateModalVisible}
                onClose={() => setTemplateModalVisible(false)}
                onSelectTemplate={handleSelectTemplate}
            />

            <AppModal
                visible={!!resultModal}
                type={resultModal?.type || 'info'}
                title={resultModal?.title || ''}
                message={resultModal?.message}
                onDismiss={() => setResultModal(null)}
            />

            <Toast visible={toastVisible} message="Link copied to clipboard" onHide={() => setToastVisible(false)} />
        </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    addIconBtn: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: COLORS.brandOverlay,
    },
    headerSubtitleContainer: {
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.lg,
        paddingBottom: SPACING.sm,
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#44464f',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: SPACING.lg,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: '#e1e2e4', // outline-variant
        shadowOpacity: 0,
        elevation: 0,
        overflow: 'hidden',
    },
    accentBar: {
        width: 4,
    },
    cardContent: {
        flex: 1,
        padding: 16,
        paddingLeft: 24, // extra padding on left near accent bar
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#191c1e', // on-surface
        flex: 1,
        marginRight: 8,
    },
    cardTitleOff: {
        color: COLORS.slate[400],
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        backgroundColor: '#f2f4f6', // surface-container-low
        borderWidth: 1,
        borderColor: '#e1e2e4', // outline-variant
        gap: 4,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.brand,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
    },
    cardSubtitle: {
        fontSize: 12,
        color: '#44464f',
    },
    cardAvailability: {
        fontSize: 12,
        color: '#44464f',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8, // reduced from 12
        paddingTop: 12,
        marginTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#e7e8ea', // surface-container-high
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4, // reduced from 8
        paddingVertical: 8,
        paddingHorizontal: 8, // reduced from 12
        backgroundColor: COLORS.brandOverlay, // surface-container
        borderRadius: 8,
    },
    actionBtnText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.brand, // primary
    },
    iconBtn: {
        padding: 8,
        backgroundColor: COLORS.brandOverlay,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    empty: {
        alignItems: 'center',
        paddingTop: SPACING.xxxl,
    },
    emptyText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
        marginTop: SPACING.md,
    },
    emptySubtext: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        marginTop: 4,
    },
});
