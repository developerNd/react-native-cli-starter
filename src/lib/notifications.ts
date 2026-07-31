import {
    getMessaging,
    getToken,
    requestPermission,
    hasPermission,
    onMessage,
    getInitialNotification,
    onNotificationOpenedApp
} from '@react-native-firebase/messaging';
import { Platform, Alert, PermissionsAndroid, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { navigate } from './navigationRef';
import { showInAppNotification } from '../components/InAppNotification';

export interface PermissionRequestResult {
    granted: boolean;
    /** True when the OS can't grant this permission in-app — caller should open Settings. */
    requiresSettings: boolean;
}

export class NotificationService {
    /**
     * Cross-version notification status check.
     * Backed by NotificationManagerCompat.areNotificationsEnabled() on Android under the hood
     * (via Firebase's hasPermission()), so it correctly reports the OS-level toggle on
     * Android 10-12 (no runtime permission model) just as well as 13+ (POST_NOTIFICATIONS).
     */
    static async checkPermission() {
        const messaging = getMessaging();
        const authStatus = await hasPermission(messaging);
        return authStatus; // 1 = authorized, 0 = denied, -1 = notDetermined, 2 = provisional
    }

    static isGranted(status: number) {
        return status === 1 || status === 2;
    }

    /**
     * Attempts to enable notifications, branching per platform/OS version:
     *  - Android 13+: real runtime permission — asks via PermissionsAndroid.
     *  - Android 10-12: POST_NOTIFICATIONS doesn't exist; there is no in-app grant path,
     *    so this just reports the current OS toggle state.
     *  - iOS: Firebase's requestPermission() (native APNs prompt).
     * In every case where the app can't get it granted itself, requiresSettings=true tells
     * the caller to send the user to system Settings — the only remaining option.
     */
    static async requestUserPermission(): Promise<PermissionRequestResult> {
        if (Platform.OS === 'android') {
            if (Platform.Version >= 33) {
                // @react-native-firebase/messaging's requestPermission() is iOS-only —
                // on Android it always resolves AUTHORIZED without prompting the OS.
                // The real POST_NOTIFICATIONS prompt goes through PermissionsAndroid instead.
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );

                if (result === PermissionsAndroid.RESULTS.GRANTED) {
                    await this.getFcmToken();
                    return { granted: true, requiresSettings: false };
                }

                // Denied, or permanently denied ("never_ask_again") — either way the OS won't
                // grant it from here anymore; only system Settings can.
                return { granted: false, requiresSettings: true };
            }

            // Android 10-12: no runtime permission API exists. The OS toggle
            // (checkPermission(), backed by NotificationManagerCompat) is the only
            // source of truth, and it can only be changed from system Settings.
            const status = await this.checkPermission();
            const granted = this.isGranted(status);
            if (granted) {
                await this.getFcmToken();
            }
            return { granted, requiresSettings: !granted };
        }

        // iOS
        const messaging = getMessaging();
        const authStatus = await requestPermission(messaging);
        const granted = this.isGranted(authStatus);

        if (granted) {
            await this.getFcmToken();
        }
        return { granted, requiresSettings: !granted };
    }

    /** Opens the app's notification/app settings screen — the only way to change
     * the OS toggle on Android <13, or once a 13+ permission is permanently denied. */
    static async openNotificationSettings() {
        try {
            if (Platform.OS === 'ios') {
                await Linking.openURL('app-settings:');
            } else {
                await Linking.openSettings();
            }
        } catch {
            // ignore — nothing more we can do
        }
    }

    private static sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * SERVICE_NOT_AVAILABLE is FCM's own documented signal that the backend couldn't
     * process the token request right now — it explicitly asks callers to retry with
     * backoff, not a real failure. Commonly seen right after a fresh install/login,
     * before Play Services/FCM registration has fully settled, or on a brief network blip.
     */
    static async getFcmToken(retriesLeft = 3, delayMs = 2000): Promise<void> {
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
        } catch (error: any) {
            const message = String(error?.message || '');
            const isRetryable = message.includes('SERVICE_NOT_AVAILABLE') || message.includes('INTERNAL');

            if (isRetryable && retriesLeft > 0) {
                await this.sleep(delayMs);
                return this.getFcmToken(retriesLeft - 1, delayMs * 2);
            }

            console.warn('Error getting FCM token (giving up after retries):', error);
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
        } catch (error: any) {
            // Silently ignore subscription expiration errors for FCM sync
            // as this is a background task and the user will already be 
            // notified by the SubscriptionGuard if they try to use the app.
            if (error?.response?.status === 402 || error?.response?.status === 403) {
                return;
            }
            console.error('Failed to sync FCM token:', error);
        }
    }

    static async setupNotificationListeners() {
        const messaging = getMessaging();

        const unsubscribe = onMessage(messaging, async remoteMessage => {
            console.log('Foreground Message received:', remoteMessage);
            const data = remoteMessage.data || {};
            const type = (data.type || 'info') as any;

            if (type === 'platform_modal') {
                const { authEvents } = require('./authEvents');
                authEvents.emitPromotion({
                    id: data.broadcast_id || Date.now(),
                    title: remoteMessage.notification?.title || data.title,
                    message: remoteMessage.notification?.body || data.message,
                    image_url: data.image_url,
                    data: data
                });
                return;
            }

            let icon = 'notifications';
            const lowerType = (String(data.type || '')).toLowerCase();

            if (lowerType.includes('meeting')) icon = 'event-available';
            else if (lowerType.includes('lead')) icon = 'person-add';
            else if (lowerType.includes('sync')) icon = 'sync';
            else if (lowerType.includes('update')) icon = 'update';
            else if (lowerType.includes('test')) icon = 'science';

            showInAppNotification({
                title: remoteMessage.notification?.title || 'New Notification',
                body: remoteMessage.notification?.body || '',
                imageUrl: (remoteMessage.notification?.android as any)?.imageUrl || data.image_url as any,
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
