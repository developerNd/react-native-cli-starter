import React, { useState, useEffect } from 'react';
import { Alert, StyleSheet, View, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Notification, NotificationList } from '../../components/NotificationList';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { getLeads, getMeetings, Lead, Meeting } from '../../lib/api';

export default function NotificationsScreen() {
    const navigation = useNavigation<any>();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        try {
            setLoading(true);

            // Fetch recent leads and meetings
            const [leadsResponse, meetingsResponse]: any = await Promise.all([
                getLeads({ per_page: 10 }),
                getMeetings({ per_page: 10 })
            ]);

            const generatedNotifications: Notification[] = [];

            // Process leads
            const leads = leadsResponse?.data || (Array.isArray(leadsResponse) ? leadsResponse : []);
            leads.slice(0, 5).forEach((lead: Lead, index: number) => {
                const createdDate = new Date(lead.created_at);
                const now = new Date();
                const diffMs = now.getTime() - createdDate.getTime();
                const diffMins = Math.floor(diffMs / 60000);
                const diffHours = Math.floor(diffMs / 3600000);
                const diffDays = Math.floor(diffMs / 86400000);

                let timestamp = '';
                if (diffMins < 60) {
                    timestamp = `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
                } else if (diffHours < 24) {
                    timestamp = `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
                } else {
                    timestamp = `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
                }

                generatedNotifications.push({
                    id: `lead-${lead.id}`,
                    title: 'New Lead Assigned',
                    message: `${lead.name} has been assigned to you. ${lead.phone ? `Contact: ${lead.phone}` : 'Follow up soon.'}`,
                    timestamp,
                    read: index > 1, // First 2 unread
                    type: index === 0 ? 'info' : 'info',
                    icon: 'person-add',
                });
            });

            // Process meetings
            const meetings = meetingsResponse?.data || (Array.isArray(meetingsResponse) ? meetingsResponse : []);
            meetings.slice(0, 5).forEach((meeting: Meeting, index: number) => {
                const meetingDate = new Date(meeting.start_time);
                const now = new Date();
                const diffMs = meetingDate.getTime() - now.getTime();
                const diffMins = Math.floor(diffMs / 60000);
                const diffHours = Math.floor(diffMs / 3600000);
                const isPast = diffMs < 0;

                let timestamp = '';
                let message = '';
                let type: 'info' | 'warning' | 'success' | 'danger' = 'info';

                if (isPast) {
                    const pastDiffMs = Math.abs(diffMs);
                    const pastHours = Math.floor(pastDiffMs / 3600000);
                    const pastDays = Math.floor(pastDiffMs / 86400000);

                    if (pastHours < 24) {
                        timestamp = `${pastHours} hour${pastHours !== 1 ? 's' : ''} ago`;
                    } else {
                        timestamp = `${pastDays} day${pastDays !== 1 ? 's' : ''} ago`;
                    }
                    message = `Meeting "${meeting.title}" was completed. ${meeting.location || ''}`;
                    type = 'success';
                } else {
                    if (diffMins < 60) {
                        timestamp = `in ${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
                        message = `Upcoming meeting "${meeting.title}" starts soon! ${meeting.location || ''}`;
                        type = 'warning';
                    } else if (diffHours < 24) {
                        timestamp = `in ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
                        message = `Meeting "${meeting.title}" scheduled. ${meeting.location || ''}`;
                        type = 'info';
                    } else {
                        const days = Math.floor(diffMs / 86400000);
                        timestamp = `in ${days} day${days !== 1 ? 's' : ''}`;
                        message = `Upcoming meeting "${meeting.title}". ${meeting.location || ''}`;
                        type = 'info';
                    }
                }

                generatedNotifications.push({
                    id: `meeting-${meeting.id}`,
                    title: isPast ? 'Meeting Completed' : 'Meeting Reminder',
                    message,
                    timestamp,
                    read: isPast || index > 2, // Past meetings and older ones are read
                    type,
                    icon: 'event',
                });
            });

            // Sort by unread first, then by timestamp
            generatedNotifications.sort((a, b) => {
                if (a.read === b.read) return 0;
                return a.read ? 1 : -1;
            });

            setNotifications(generatedNotifications);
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

    const handleNotificationPress = (notification: Notification) => {
        // Navigate to relevant screen based on notification type
        if (notification.id.startsWith('lead-')) {
            const leadId = notification.id.replace('lead-', '');
            navigation.navigate('LeadProfile', { id: parseInt(leadId) });
        } else if (notification.id.startsWith('meeting-')) {
            // For meetings, we'd need to fetch the full meeting data
            Alert.alert(
                notification.title,
                notification.message,
                [{ text: 'OK' }]
            );
        } else {
            Alert.alert(
                notification.title,
                notification.message,
                [{ text: 'OK' }]
            );
        }

        // Mark as read
        handleMarkAsRead(notification.id);
    };

    const handleMarkAsRead = (id: string) => {
        setNotifications(prev =>
            prev.map(notif =>
                notif.id === id ? { ...notif, read: true } : notif
            )
        );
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
                    onPress: () => setNotifications([]),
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
