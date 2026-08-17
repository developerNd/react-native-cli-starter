import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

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
            case 'success': return '#10b981'; // green
            case 'warning': return '#f59e0b'; // amber
            case 'danger': return '#ba1a1a'; // red
            default: return COLORS.brand; // primary brand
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
            <View style={[styles.iconContainer, { backgroundColor: `${getIconColor(item.type)}1A` }]}>
                <MaterialIcons
                    name={getIcon(item.type, item.icon)}
                    size={20}
                    color={getIconColor(item.type)}
                />
            </View>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    {!item.read && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.message}>{item.message}</Text>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBox}>
                <MaterialIcons name="notifications-none" size={48} color="#c5c6d0" />
            </View>
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptyText}>You're all caught up!</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            {notifications.length > 0 && (
                <View style={styles.listHeader}>
                    <Text style={styles.headerTitle}>Notifications</Text>
                    <TouchableOpacity style={styles.clearBtn} onPress={onClearAll}>
                        <Text style={styles.clearAllText}>Clear All</Text>
                    </TouchableOpacity>
                </View>
            )}
            <FlatList
                data={notifications}
                renderItem={renderNotification}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={[
                    notifications.length === 0 ? styles.emptyList : styles.listContent,
                ]}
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
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#191c1e',
    },
    clearBtn: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: 'rgba(186, 26, 26, 0.08)',
        borderRadius: 100,
    },
    clearAllText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ba1a1a', // Destructive color for clear all
    },
    notificationItem: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e1e2e4',
        elevation: 0,
        gap: 16,
    },
    unreadItem: {
        backgroundColor: COLORS.brandOverlay, // Very subtle primary tint
        borderColor: 'transparent',
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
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
        gap: 8,
    },
    title: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
        color: '#44464f',
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.brand, // Primary color for unread indicator
    },
    message: {
        fontSize: 15,
        fontWeight: '600',
        color: '#191c1e',
        lineHeight: 22,
    },
    timestamp: {
        fontSize: 12,
        color: '#74777f',
        marginTop: 4,
    },
    listContent: {
        paddingVertical: 12,
        paddingBottom: 40,
    },
    emptyList: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 64,
    },
    emptyIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f2f4f6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#191c1e',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#74777f',
    },
});
