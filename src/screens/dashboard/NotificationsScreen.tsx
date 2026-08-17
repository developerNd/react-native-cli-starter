import React, { useState, useEffect } from 'react';
import { Alert, StyleSheet, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { Notification, NotificationList } from '../../components/NotificationList';
import { ScreenHeader } from '../../components/ScreenHeader';
import { AppModal } from '../../components/AppModal';
import { COLORS } from '../../constants/theme';
import { getNotifications, markNotificationsRead, markAllNotificationsRead, clearAllNotifications, BackendNotification } from '../../lib/api';

export default function NotificationsScreen(props: any) {
    const navigation = useNavigation<any>();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        type: 'confirm' | 'success' | 'error' | 'info';
        title: string;
        message?: string;
        confirmText?: string;
        destructive?: boolean;
        onConfirm?: () => void;
    }>({
        visible: false,
        type: 'info',
        title: '',
    });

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
            setModalConfig({
                visible: true,
                type: 'info',
                title: notification.title,
                message: notification.message,
                confirmText: 'OK',
            });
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
        setModalConfig({
            visible: true,
            type: 'confirm',
            title: 'Clear All Notifications',
            message: 'Are you sure you want to clear all notifications?',
            confirmText: 'Clear All',
            destructive: true,
            onConfirm: async () => {
                setModalConfig(prev => ({ ...prev, visible: false }));
                try {
                    await clearAllNotifications();
                    setNotifications([]);
                } catch (error) {
                    console.error('Failed to clear notifications:', error);
                }
            }
        });
    };

    if (loading) {
        return (
            <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScreenHeader
                    title="Notifications"
                    showBack
                    transparent
                    onBackPress={handleBackPress}
                    rightElement={
                        <TouchableOpacity onPress={() => navigation.navigate('NotificationSettings')}>
                            <MaterialIcons name="settings" size={24} color={COLORS.brand} />
                        </TouchableOpacity>
                    }
                />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.brand} />
                </View>
            </SafeAreaView>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <View style={styles.contentContainer}>
                <ScreenHeader
                    title="Notifications"
                    showBack
                    transparent
                    onBackPress={handleBackPress}
                    rightElement={
                        <TouchableOpacity onPress={() => navigation.navigate('NotificationSettings')}>
                            <MaterialIcons name="settings" size={24} color={COLORS.brand} />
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
        <AppModal
            visible={modalConfig.visible}
            type={modalConfig.type}
            title={modalConfig.title}
            message={modalConfig.message}
            confirmText={modalConfig.confirmText}
            destructive={modalConfig.destructive}
            onConfirm={modalConfig.onConfirm}
            onDismiss={() => setModalConfig(prev => ({ ...prev, visible: false }))}
        />
        </LinearGradient>
    );
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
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
