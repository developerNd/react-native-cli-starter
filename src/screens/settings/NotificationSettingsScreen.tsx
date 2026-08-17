import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Switch,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { getNotificationSettings, updateNotificationSettings, NotificationSettings } from '../../lib/api';
import { NotificationService } from '../../lib/notifications';
import { authEvents } from '../../lib/authEvents';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function NotificationSettingsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_notifications: {
      new_lead: false,
      meeting_booked: false,
      daily_digest: false
    },
    push_notifications: {
      new_lead: true,
      meeting_booked: true,
      security_alerts: true
    },
    sounds: true
  });
  const [permissionStatus, setPermissionStatus] = useState<number | null>(null);

  useEffect(() => {
    loadSettings();
    checkSystemPermissions();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        checkSystemPermissions();
      }
    });

    const unsubscribePermission = authEvents.onPermissionResult((status) => {
      setPermissionStatus(status);
    });

    return () => {
      subscription.remove();
      unsubscribePermission();
    };
  }, []);

  const checkSystemPermissions = async () => {
    const status = await NotificationService.checkPermission();
    setPermissionStatus(status);
  };

  const handleManagePermission = () => {
    authEvents.emitNotificationPermissionPrompt(true);
  };

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getNotificationSettings();
      if (data) setSettings(data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSetting = async (channel: 'email_notifications' | 'push_notifications', key: string) => {
    const currentChannel = settings[channel] as any;
    const newVal = !currentChannel[key];
    const oldSettings = { ...settings };

    setSettings(prev => ({
      ...prev,
      [channel]: {
        ...prev[channel],
        [key]: newVal
      }
    }));

    try {
      await updateNotificationSettings({
        [channel]: {
          [key]: newVal
        }
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update setting');
      setSettings(oldSettings);
    }
  };

  const isPermissionGranted = permissionStatus === 1 || permissionStatus === 2;

  const Row = ({ title, value, onToggle, last, icon }: { title: string; value: boolean; onToggle: () => void; last?: boolean; icon?: string }) => (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.rowLeft}>
        {icon && <MaterialCommunityIcons name={icon} size={20} color="#74777f" style={{ marginRight: 12 }} />}
        <Text style={styles.rowTitle}>{title}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#e1e2e4', true: COLORS.brandOverlay }}
        thumbColor={value ? COLORS.brand : '#74777f'}
      />
    </View>
  );

  return (
    <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScreenHeader title="Notification Settings" showBack transparent onBackPress={() => navigation.goBack()} />

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.brand} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Permission Status Card */}
          <View style={styles.permissionCard}>
            <View style={styles.permissionLeft}>
              <View style={[styles.permissionIcon, { backgroundColor: isPermissionGranted ? 'rgba(16, 185, 129, 0.1)' : 'rgba(186, 26, 26, 0.1)' }]}>
                <MaterialCommunityIcons 
                  name={isPermissionGranted ? 'bell-ring-outline' : 'bell-off-outline'} 
                  size={24} 
                  color={isPermissionGranted ? '#10b981' : '#ba1a1a'} 
                />
              </View>
              <View>
                <Text style={styles.permissionTitle}>System Notifications</Text>
                <Text style={[styles.permissionStatus, { color: isPermissionGranted ? '#10b981' : '#ba1a1a' }]}>
                  {isPermissionGranted ? 'Enabled' : 'Disabled'}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.permissionBtn} onPress={handleManagePermission}>
              <Text style={styles.permissionBtnText}>{isPermissionGranted ? 'Manage' : 'Enable'}</Text>
            </TouchableOpacity>
          </View>

          {/* Leads */}
          <Text style={styles.groupTitle}>LEADS</Text>
          <View style={styles.section}>
            <Row
              icon="email-outline"
              title="Email Notifications"
              value={settings?.email_notifications?.new_lead || false}
              onToggle={() => toggleSetting('email_notifications', 'new_lead')}
            />
            <Row
              icon="cellphone-message"
              title="Push Notifications"
              value={settings?.push_notifications?.new_lead || false}
              onToggle={() => toggleSetting('push_notifications', 'new_lead')}
              last
            />
          </View>

          {/* Meetings */}
          <Text style={styles.groupTitle}>MEETINGS</Text>
          <View style={styles.section}>
            <Row
              icon="email-outline"
              title="Email Notifications"
              value={settings?.email_notifications?.meeting_booked || false}
              onToggle={() => toggleSetting('email_notifications', 'meeting_booked')}
            />
            <Row
              icon="cellphone-message"
              title="Push Notifications"
              value={settings?.push_notifications?.meeting_booked || false}
              onToggle={() => toggleSetting('push_notifications', 'meeting_booked')}
              last
            />
          </View>

          {/* Other */}
          <Text style={styles.groupTitle}>OTHER PREFERENCES</Text>
          <View style={styles.section}>
            <Row
              icon="view-list-outline"
              title="Daily Digest (Email)"
              value={settings?.email_notifications?.daily_digest || false}
              onToggle={() => toggleSetting('email_notifications', 'daily_digest')}
            />
            <Row
              icon="volume-high"
              title="In-App Sounds"
              value={settings.sounds || false}
              onToggle={() => {
                const newVal = !settings.sounds;
                setSettings(prev => ({ ...prev, sounds: newVal }));
                updateNotificationSettings({ sounds: newVal });
              }}
              last
            />
          </View>
          
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  permissionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e2e4',
    borderRadius: 20,
    padding: 16,
    marginBottom: 32,
  },
  permissionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  permissionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#191c1e',
    marginBottom: 4,
  },
  permissionStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  permissionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f2f4f6',
    borderRadius: 100,
  },
  permissionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191c1e',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e1e2e4',
    marginBottom: 24,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#74777f',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e7e8ea',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#191c1e',
  },
});
