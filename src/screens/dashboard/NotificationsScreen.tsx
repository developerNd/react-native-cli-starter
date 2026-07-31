import React, { useState, useEffect } from 'react';
import { Alert, StyleSheet, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Notification, NotificationList } from '../../components/NotificationList';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { getNotifications, markNotificationsRead, markAllNotificationsRead, clearAllNotifications, BackendNotification } from '../../lib/api';

export default function NotificationsScreen(props: any) {
    const navigation = useNavigation<any>();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            const response = await getNotifications();
            
            if (response && response.data) {
                const mapped: Notification[] = response.data.map((n: BackendNotification) => {
                    const createdDate = new Date(n.created_at);
                    const now = new Date();
                    const diffMs = now.getTime() - createdDate.getTime();
                    const diffMins = Math.floor(diffMs / 60000);
                    const diffHours = Math.floor(diffMs / 3600000);
                    const diffDays = Math.floor(diffMs / 86400000);

                    let timestamp = '';
                    if (diffMins < 1) timestamp = 'Just now';
                    else if (diffMins < 60) timestamp = `${diffMins}m ago`;
                    else if (diffHours < 24) timestamp = `${diffHours}h ago`;
                    else timestamp = `${diffDays}d ago`;

                    // Advanced type and icon mapping
                    let type: 'info' | 'success' | 'warning' | 'danger' = 'info';
                    let icon = 'notifications';

                    const lowerType = (n.type || '').toLowerCase();
                    
                    if (lowerType.includes('meeting')) {
                        type = 'warning'; // Amber
                        icon = 'event-available';
                    } else if (lowerType.includes('lead_created') || lowerType.includes('new_lead')) {
                        type = 'info'; // Blue
                        icon = 'person-add';
                    } else if (lowerType.includes('update')) {
                        type = 'success'; // Green
                        icon = 'update';
                    } else if (lowerType.includes('sync')) {
                        type = 'info';
                        icon = 'sync';
                    } else if (lowerType.includes('facebook')) {
                        type = 'info';
                        icon = 'facebook';
                    } else if (lowerType.includes('test')) {
                        type = 'danger'; // Using danger for high-vis purple/red
                        icon = 'science';
                    } else if (lowerType.includes('summary')) {
                        type = 'success';
                        icon = 'assessment';
                    }

                    return {
                        id: n.id.toString(),
                        title: n.title,
                        message: n.message,
                        timestamp,
                        read: n.is_read,
                        type,
                        icon,
                        data: n.data // Keep original data for navigation
                    };
                });
                setNotifications(mapped);
            }
        } catch (error) {
            console.error('Error loading notifications:', error);
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    const handleBackPress = () => {
        console.log('NOTIFICATIONS_SCREEN_BACK_PRESSED');
        try {
            if (navigation.canGoBack()) {
                navigation.goBack();
            } else {
                console.log('Cannot go back, navigating to Main');
                navigation.navigate('Main');
            }
        } catch (error) {
            console.error('NOTIFICATIONS_SCREEN_BACK_ERROR', error);
            navigation.navigate('Main');
        }
    };

    const handleNotificationPress = (notification: any) => {
        const data = notification.data || {};
        
        // Navigate based on data available
        if (data.lead_id) {
            navigation.navigate('LeadProfile', { id: parseInt(data.lead_id) });
        } else if (LowerType(notification.type).includes('meeting')) {
             navigation.navigate('Main', { screen: 'Meetings' });
        } else {
            // Default behavior
            Alert.alert(
                notification.title,
                notification.message,
                [{ text: 'OK' }]
            );
        }

        // Mark as read
        handleMarkAsRead(notification.id);
    };

    const LowerType = (type: any) => String(type || '').toLowerCase();

    const handleMarkAsRead = async (id: string) => {
        try {
            await markNotificationsRead([parseInt(id)]);
            setNotifications(prev =>
                prev.map(notif =>
                    notif.id === id ? { ...notif, read: true } : notif
                )
            );
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const handleClearAll = () => {
        Alert.alert(
            'Clear All Notifications',
            'Are you sure you want to clear all notifications?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await clearAllNotifications();
                            setNotifications([]);
                        } catch (error) {
                            console.error('Failed to clear notifications:', error);
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <ScreenHeader
                    title="Notifications"
                    showBack
                    onBackPress={handleBackPress}
                    rightElement={
                        <TouchableOpacity onPress={() => navigation.navigate('NotificationSettings')}>
                            <MaterialIcons name="settings" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                    }
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.contentContainer}>
                <ScreenHeader
                    title="Notifications"
                    showBack
                    onBackPress={handleBackPress}
                    rightElement={
                        <TouchableOpacity onPress={() => navigation.navigate('NotificationSettings')}>
                            <MaterialIcons name="settings" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                    }
                />
                <NotificationList
                    notifications={notifications}
                    onNotificationPress={handleNotificationPress}
                    onMarkAsRead={handleMarkAsRead}
                    onClearAll={handleClearAll}
                />
            </View>
        </SafeAreaView>
    );
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    contentContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
