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
  Linking,
  AppState,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';
import { ScreenHeader } from '../../components/ScreenHeader';
import { getNotificationSettings, updateNotificationSettings, NotificationSettings, testPushNotification } from '../../lib/api';
import { NotificationService } from '../../lib/notifications';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export default function NotificationSettingsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<NotificationSettings>({
    leads: true,
    meetings: true,
    marketing: true,
    sounds: true
  });
  const [testing, setTesting] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<number | null>(null);

  useEffect(() => {
    loadSettings();
    checkSystemPermissions();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        checkSystemPermissions();
      }
    });

    return () => subscription.remove();
  }, []);

  const checkSystemPermissions = async () => {
    const status = await NotificationService.checkPermission();
    setPermissionStatus(status);
  };

  const handleOpenSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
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

  const toggleSetting = async (key: keyof NotificationSettings) => {
    const newVal = !settings[key];
    const oldSettings = { ...settings };
    
    // Optimistic update
    setSettings(prev => ({ ...prev, [key]: newVal }));

    try {
      await updateNotificationSettings({ [key]: newVal });
    } catch (error) {
      Alert.alert('Error', 'Failed to update setting');
      setSettings(oldSettings);
    }
  };

  const handleTestNotification = async () => {
    try {
      setTesting(true);
      const result = await testPushNotification();
      if (result) {
        Alert.alert('Success', 'Test notification sent to your device(s). It should arrive in a few seconds.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to send test notification');
    } finally {
      setTesting(false);
    }
  };

  const SettingItem = ({ 
    title, 
    description, 
    value, 
    onToggle, 
    icon 
  }: { 
    title: string; 
    description: string; 
    value: boolean; 
    onToggle: () => void;
    icon: string;
  }) => (
    <View style={styles.settingItem}>
      <View style={[styles.iconContainer, { backgroundColor: value ? `${COLORS.primary}10` : COLORS.slate[100] }]}>
        <MaterialIcons name={icon} size={22} color={value ? COLORS.primary : COLORS.slate[400]} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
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
            <Text style={styles.sectionTitle}>System Permissions</Text>
            <View style={styles.permissionBox}>
              <View style={styles.permissionInfo}>
                <View style={[
                  styles.statusBadge, 
                  { backgroundColor: permissionStatus === 1 ? COLORS.successLight : COLORS.dangerLight }
                ]}>
                  <View style={[
                    styles.statusDot, 
                    { backgroundColor: permissionStatus === 1 ? COLORS.success : COLORS.danger }
                  ]} />
                  <Text style={[
                    styles.statusText, 
                    { color: permissionStatus === 1 ? COLORS.success : COLORS.danger }
                  ]}>
                    {permissionStatus === 1 ? 'Authorized' : 'Disabled'}
                  </Text>
                </View>
                <Text style={styles.permissionDescription}>
                  System-level notifications must be enabled for you to receive any alerts.
                </Text>
              </View>
              <TouchableOpacity style={styles.settingsLink} onPress={handleOpenSettings}>
                <Text style={styles.settingsLinkText}>Open System Settings</Text>
                <MaterialIcons name="open-in-new" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alert Preferences</Text>
            <SettingItem
              title="New Leads"
              description="Receive alerts when new leads are assigned to you."
              icon="person-add"
              value={settings.leads}
              onToggle={() => toggleSetting('leads')}
            />
            <SettingItem
              title="Meeting Reminders"
              description="Get notified about upcoming meetings and events."
              icon="event"
              value={settings.meetings}
              onToggle={() => toggleSetting('meetings')}
            />
            <SettingItem
              title="Marketing & Updates"
              description="Special offers, feature updates, and tips."
              icon="campaign"
              value={settings.marketing}
              onToggle={() => toggleSetting('marketing')}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Behavior</Text>
            <SettingItem
              title="Notification Sounds"
              description="Play sound when a notification arrives."
              icon="volume-up"
              value={settings.sounds}
              onToggle={() => toggleSetting('sounds')}
            />
          </View>

          <View style={[styles.section, styles.testSection]}>
            <Text style={styles.sectionTitle}>Troubleshooting</Text>
            <Text style={styles.testDescription}>
              Not receiving alerts? Use the button below to send a trigger to all your registered devices.
            </Text>
            <TouchableOpacity 
              style={[styles.testButton, testing && styles.testButtonDisabled]} 
              onPress={handleTestNotification}
              disabled={testing}
            >
              {testing ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <MaterialIcons name="send" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                  <Text style={styles.testButtonText}>Send Test Notification</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.infoBox}>
            <MaterialIcons name="info-outline" size={20} color={COLORS.slate[500]} />
            <Text style={styles.infoText}>
              System-wide notifications can be managed in your device's System Settings.
            </Text>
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
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.slate[500],
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.slate[50],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  textContainer: {
    flex: 1,
    marginRight: SPACING.md,
  },
  settingTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.text,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.slate[100],
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontSize: FONT_SIZES.xs,
    color: COLORS.slate[600],
  },
  testSection: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FEF3C7',
    borderWidth: 1,
  },
  testDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.slate[600],
    marginBottom: SPACING.md,
    lineHeight: 20,
    paddingHorizontal: SPACING.sm,
  },
  testButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: 12,
    marginTop: SPACING.sm,
  },
  testButtonDisabled: {
    opacity: 0.7,
  },
  testButtonText: {
    color: COLORS.white,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.md,
  },
  permissionBox: {
    paddingHorizontal: SPACING.sm,
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: SPACING.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: SPACING.sm,
    marginBottom: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.bold,
    textTransform: 'uppercase',
  },
  permissionDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    flex: 1,
    minWidth: 200,
  },
  settingsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  settingsLinkText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
    marginRight: 4,
  }
});
