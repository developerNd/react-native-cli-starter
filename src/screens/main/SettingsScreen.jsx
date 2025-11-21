import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Switch,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {HP, WP, FS} from '../../utils/dimentions';

/**
 * Settings Screen
 * App settings and preferences
 */
const SettingsScreen = ({navigation}) => {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoUpdate, setAutoUpdate] = useState(true);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* General Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>
          
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="notifications-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Notifications</Text>
                  <Text style={styles.settingSubtitle}>
                    Enable push notifications
                  </Text>
                </View>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{false: '#E0E0E0', true: '#007AFF'}}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="moon-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Dark Mode</Text>
                  <Text style={styles.settingSubtitle}>
                    Use dark theme
                  </Text>
                </View>
              </View>
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{false: '#E0E0E0', true: '#007AFF'}}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="volume-high-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Sound</Text>
                  <Text style={styles.settingSubtitle}>
                    Enable sound effects
                  </Text>
                </View>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{false: '#E0E0E0', true: '#007AFF'}}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          
          <View style={styles.settingsCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="sync-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Auto Update</Text>
                  <Text style={styles.settingSubtitle}>
                    Automatic app updates
                  </Text>
                </View>
              </View>
              <Switch
                value={autoUpdate}
                onValueChange={setAutoUpdate}
                trackColor={{false: '#E0E0E0', true: '#007AFF'}}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="language-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Language</Text>
                  <Text style={styles.settingSubtitle}>English</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="shield-checkmark-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Privacy</Text>
                  <Text style={styles.settingSubtitle}>
                    Manage your privacy
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Other Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Other</Text>
          
          <View style={styles.settingsCard}>
            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="star-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Rate App</Text>
                  <Text style={styles.settingSubtitle}>
                    Rate us on store
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="share-social-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Share App</Text>
                  <Text style={styles.settingSubtitle}>
                    Share with friends
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Icon name="mail-outline" size={24} color="#007AFF" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingTitle}>Contact Us</Text>
                  <Text style={styles.settingSubtitle}>
                    Get in touch
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#CCCCCC" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Cache & Data */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.dangerButton}>
            <Icon name="trash-outline" size={24} color="#FF3B30" />
            <Text style={styles.dangerButtonText}>Clear Cache</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: WP(5),
    paddingTop: HP(6),
    paddingBottom: HP(2.5),
  },
  headerTitle: {
    fontSize: FS(3.5),
    fontWeight: 'bold',
    color: '#000000',
  },
  section: {
    marginBottom: HP(3),
  },
  sectionTitle: {
    fontSize: FS(2.2),
    fontWeight: 'bold',
    color: '#000000',
    marginHorizontal: WP(5),
    marginBottom: HP(1.5),
  },
  settingsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: WP(5),
    borderRadius: WP(3),
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: HP(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTextContainer: {
    marginLeft: WP(4),
    flex: 1,
  },
  settingTitle: {
    fontSize: FS(2),
    fontWeight: '600',
    color: '#000000',
    marginBottom: HP(0.3),
  },
  settingSubtitle: {
    fontSize: FS(1.6),
    color: '#666666',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: WP(5),
    padding: HP(2),
    borderRadius: WP(3),
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  dangerButtonText: {
    fontSize: FS(2),
    fontWeight: '600',
    color: '#FF3B30',
    marginLeft: WP(3),
  },
});

export default SettingsScreen;