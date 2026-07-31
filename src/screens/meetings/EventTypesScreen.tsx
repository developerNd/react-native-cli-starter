import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Clipboard, Linking } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { getEventTypes, updateEventType, deleteEventType, EventType } from '../../lib/api';
import { formatEventTypeSubtitle, formatAvailabilitySummary, getEventTypeBookingUrl } from '../../lib/eventTypeFormat';
import { useAuth } from '../../contexts/AuthContext';
import { EventTypeActionSheet } from '../../components/eventTypeEditor/EventTypeActionSheet';
import { AppModal, AppModalType } from '../../components/AppModal';
import { Toast } from '../../components/Toast';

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

    const renderItem = ({ item }: { item: EventType }) => (
        <TouchableOpacity style={styles.card} onPress={() => setActiveSheetItem(item)} activeOpacity={0.7}>
            <View style={[styles.accentBar, { backgroundColor: item.active ? (item.color || COLORS.primary) : COLORS.slate[300] }]} />
            <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                    <Text style={[styles.cardTitle, !item.active && styles.cardTitleOff]} numberOfLines={1}>{item.title}</Text>
                    {!item.active && (
                        <View style={styles.offBadge}>
                            <Text style={styles.offBadgeText}>OFF</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.cardSubtitle}>{formatEventTypeSubtitle(item)}</Text>
                <Text style={styles.cardAvailability}>{formatAvailabilitySummary(item.scheduling)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader
                title="Events"
                showBack
                rightElement={
                    <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('EventTypeEditor', {})}>
                        <MaterialIcons name="add" size={20} color={COLORS.primary} />
                        <Text style={styles.addBtnText}>Add</Text>
                    </TouchableOpacity>
                }
            />

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={eventTypes}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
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

            <AppModal
                visible={!!resultModal}
                type={resultModal?.type || 'info'}
                title={resultModal?.title || ''}
                message={resultModal?.message}
                onDismiss={() => setResultModal(null)}
            />

            <Toast visible={toastVisible} message="Link copied to clipboard" onHide={() => setToastVisible(false)} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    addBtnText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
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
        borderRadius: 8,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        overflow: 'hidden',
    },
    accentBar: {
        width: 4,
    },
    cardBody: {
        flex: 1,
        padding: SPACING.md,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
        marginBottom: 6,
    },
    cardTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    cardTitleOff: {
        color: COLORS.slate[400],
    },
    offBadge: {
        backgroundColor: COLORS.slate[100],
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    offBadgeText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
    },
    cardSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[600],
        marginBottom: 4,
    },
    cardAvailability: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[500],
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
