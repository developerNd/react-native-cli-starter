import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

export interface Notification {
    id: string;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    type?: 'info' | 'success' | 'warning' | 'danger';
    icon?: string;
}

interface NotificationListProps {
    notifications: Notification[];
    onNotificationPress?: (notification: Notification) => void;
    onMarkAsRead?: (id: string) => void;
    onClearAll?: () => void;
}

export const NotificationList = ({
    notifications,
    onNotificationPress,
    onMarkAsRead,
    onClearAll
}: NotificationListProps) => {
    const getIconColor = (type?: string) => {
        switch (type) {
            case 'success': return COLORS.success;
            case 'warning': return COLORS.warning;
            case 'danger': return COLORS.danger;
            default: return COLORS.primary;
        }
    };

    const getIcon = (type?: string, customIcon?: string) => {
        if (customIcon) return customIcon;
        switch (type) {
            case 'success': return 'check-circle';
            case 'warning': return 'warning';
            case 'danger': return 'error';
            default: return 'notifications';
        }
    };

    const renderNotification = ({ item }: { item: Notification }) => (
        <TouchableOpacity
            style={[styles.notificationItem, !item.read && styles.unreadItem]}
            onPress={() => {
                onNotificationPress?.(item);
                if (!item.read) {
                    onMarkAsRead?.(item.id);
                }
            }}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: `${getIconColor(item.type)}15` }]}>
                <MaterialIcons
                    name={getIcon(item.type, item.icon)}
                    size={24}
                    color={getIconColor(item.type)}
                />
            </View>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    {!item.read && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <MaterialIcons name="notifications-none" size={64} color={COLORS.slate[300]} />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptyText}>You're all caught up!</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            {notifications.length > 0 && (
                <View style={styles.listHeader}>
                    <Text style={styles.headerTitle}>Notifications</Text>
                    <TouchableOpacity onPress={onClearAll}>
                        <Text style={styles.clearAllText}>Clear All</Text>
                    </TouchableOpacity>
                </View>
            )}
            <FlatList
                data={notifications}
                renderItem={renderNotification}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={notifications.length === 0 && styles.emptyList}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={false}
                initialNumToRender={10}
                windowSize={10}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.lg,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    clearAllText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.coral,
    },
    notificationItem: {
        flexDirection: 'row',
        padding: SPACING.lg,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: SPACING.md,
    },
    unreadItem: {
        backgroundColor: COLORS.primaryLight,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        gap: 4,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    title: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.coral,
    },
    message: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        lineHeight: 18,
    },
    timestamp: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        marginTop: 2,
    },
    emptyList: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: SPACING.xxxl * 2,
    },
    emptyTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        marginTop: SPACING.lg,
    },
    emptyText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[300],
        marginTop: SPACING.sm,
    },
});
