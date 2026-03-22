import {
    getMessaging,
    getToken,
    requestPermission,
    onMessage,
    getInitialNotification,
    onNotificationOpenedApp
} from '@react-native-firebase/messaging';
import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { navigate } from './navigationRef';
import { showInAppNotification } from '../components/InAppNotification';

export class NotificationService {
    static async checkPermission() {
        const messaging = getMessaging();
        const authStatus = await messaging.hasPermission();
        return authStatus; // 1 = authorized, 0 = denied, -1 = notDetermined, 2 = provisional
    }

    static async requestUserPermission() {
        const messaging = getMessaging();
        const authStatus = await requestPermission(messaging);
        const enabled = authStatus === 1 || authStatus === 2;

        if (enabled) {
            await this.getFcmToken();
        }
    }

    static async getFcmToken() {
        try {
            const messaging = getMessaging();
            let fcmToken = await AsyncStorage.getItem('fcmToken');
            const currentToken = await getToken(messaging);

            if (currentToken) {
                if (currentToken !== fcmToken) {
                    await AsyncStorage.setItem('fcmToken', currentToken);
                }
                await this.updateTokenOnServer(currentToken);
            }
        } catch (error) {
            console.error('Error getting FCM token:', error);
        }
    }

    static async updateTokenOnServer(token: string) {
        try {
            const userToken = await AsyncStorage.getItem('token');
            if (!userToken) return;

            await api.post('/save-fcm-token', {
                fcm_token: token,
                platform: 'mobile',
                device_model: Platform.OS === 'ios' ? 'iOS Device' : 'Android Device',
                device_id: Platform.Version.toString() // Use OS version as a simple ID for now
            });
            console.log('FCM token synced with server:', token);
        } catch (error: any) {
            console.error('Failed to sync FCM token:', error);
        }
    }

    static async setupNotificationListeners() {
        const messaging = getMessaging();

        const unsubscribe = onMessage(messaging, async remoteMessage => {
            console.log('Foreground Message received:', remoteMessage);
            const type = (remoteMessage.data?.type || 'info') as any;
            let icon = 'notifications';
            const lowerType = (String(remoteMessage.data?.type || '')).toLowerCase();

            if (lowerType.includes('meeting')) icon = 'event-available';
            else if (lowerType.includes('lead')) icon = 'person-add';
            else if (lowerType.includes('sync')) icon = 'sync';
            else if (lowerType.includes('update')) icon = 'update';
            else if (lowerType.includes('test')) icon = 'science';

            showInAppNotification({
                title: remoteMessage.notification?.title || 'New Notification',
                body: remoteMessage.notification?.body || '',
                imageUrl: (remoteMessage.notification?.android as any)?.imageUrl || remoteMessage.data?.image_url as any,
                type: type,
                icon: icon,
                onPress: () => this.handleNotificationAction(remoteMessage)
            });
        });

        getInitialNotification(messaging).then(remoteMessage => {
            if (remoteMessage) {
                console.log('App opened from quit state by notification:', remoteMessage);
                this.handleNotificationAction(remoteMessage);
            }
        });

        onNotificationOpenedApp(messaging, remoteMessage => {
            console.log('App opened from background by notification:', remoteMessage);
            this.handleNotificationAction(remoteMessage);
        });

        return unsubscribe;
    }

    static handleNotificationAction(remoteMessage: any) {
        const data = remoteMessage.data;
        if (!data) return;

        // Navigate based on type
        if (data.lead_id) {
            navigate('LeadProfile', { id: parseInt(data.lead_id) });
        } else if (data.type === 'meeting') {
            navigate('Main', { screen: 'Meetings' });
        } else {
            navigate('Notifications');
        }
    }
}
