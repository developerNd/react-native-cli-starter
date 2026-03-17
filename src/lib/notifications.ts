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

export class NotificationService {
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
                platform: 'mobile'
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
            Alert.alert(
                remoteMessage.notification?.title || 'New Notification',
                remoteMessage.notification?.body || ''
            );
        });

        getInitialNotification(messaging).then(remoteMessage => {
            if (remoteMessage) {
                console.log('App opened from quit state by notification:', remoteMessage);
                // Background handling
            }
        });

        onNotificationOpenedApp(messaging, remoteMessage => {
            console.log('App opened from background by notification:', remoteMessage);
            // Background handling
        });

        return unsubscribe;
    }
}
