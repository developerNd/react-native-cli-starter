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
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';
import { ScreenHeader } from '../../components/ScreenHeader';
import { getNotificationSettings, updateNotificationSettings, NotificationSettings } from '../../lib/api';
import { NotificationService } from '../../lib/notifications';
import { authEvents } from '../../lib/authEvents';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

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

    // Refresh status once the permission modal's Enable flow (triggered below) completes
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
    // Always route through the custom modal instead of jumping straight to system Settings;
    // the modal itself falls back to Settings if the permission turns out to be hard-denied.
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

  const Row = ({ title, value, onToggle, last }: { title: string; value: boolean; onToggle: () => void; last?: boolean }) => (
    <View style={[styles.row, last && styles.rowLast]}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.slate[200], true: COLORS.primaryLight }}
        thumbColor={value ? COLORS.primary : COLORS.white}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Notification Settings" showBack onBackPress={() => navigation.goBack()} />

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.section}>
            <View style={styles.permissionRow}>
              <Text style={styles.rowTitle}>
                Notifications: <Text style={{ color: isPermissionGranted ? COLORS.success : COLORS.danger }}>
                  {isPermissionGranted ? 'On' : 'Off'}
                </Text>
              </Text>
              <TouchableOpacity onPress={handleManagePermission}>
                <Text style={styles.linkText}>{isPermissionGranted ? 'Manage' : 'Enable'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.groupTitle}>Leads</Text>
            <Row
              title="Email"
              value={settings?.email_notifications?.new_lead || false}
              onToggle={() => toggleSetting('email_notifications', 'new_lead')}
            />
            <Row
              title="Push"
              value={settings?.push_notifications?.new_lead || false}
              onToggle={() => toggleSetting('push_notifications', 'new_lead')}
            />

            <Text style={styles.groupTitle}>Meetings</Text>
            <Row
              title="Email"
              value={settings?.email_notifications?.meeting_booked || false}
              onToggle={() => toggleSetting('email_notifications', 'meeting_booked')}
            />
            <Row
              title="Push"
              value={settings?.push_notifications?.meeting_booked || false}
              onToggle={() => toggleSetting('push_notifications', 'meeting_booked')}
            />

            <Text style={styles.groupTitle}>Other</Text>
            <Row
              title="Daily Digest"
              value={settings?.email_notifications?.daily_digest || false}
              onToggle={() => toggleSetting('email_notifications', 'daily_digest')}
            />
            <Row
              title="Sounds"
              value={settings.sounds || false}
              onToggle={() => {
                const newVal = !settings.sounds;
                setSettings(prev => ({ ...prev, sounds: newVal }));
                updateNotificationSettings({ sounds: newVal });
              }}
              last
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
  },
  groupTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.slate[400],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate[100],
    marginTop: SPACING.xs,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.slate[50],
  },
  rowLast: {
    paddingBottom: SPACING.md,
  },
  rowTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
  },
  linkText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});
