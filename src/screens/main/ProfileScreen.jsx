import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ScrollView,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import {HP, WP, FS} from '../../utils/dimentions';
import {logoutUser, selectUser} from '../../store/slices/authSlice';

/**
 * Profile Screen
 * Shows user profile and logout option with Redux
 */
const ProfileScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const userName = user?.name || 'User';
  const userEmail = user?.email || 'user@example.com';

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            const result = await dispatch(logoutUser());
            if (result.success) {
              // Navigation will happen automatically via Redux state change
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Icon name="person" size={50} color="#FFFFFF" />
          </View>
          <Text style={styles.profileName}>{userName}</Text>
          <Text style={styles.profileEmail}>{userEmail}</Text>
          
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Options */}
        <View style={styles.menuSection}>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="person-outline" size={24} color="#007AFF" />
            <Text style={styles.menuText}>Account Settings</Text>
            <Icon name="chevron-forward" size={20} color="#CCCCCC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Icon name="notifications-outline" size={24} color="#007AFF" />
            <Text style={styles.menuText}>Notifications</Text>
            <Icon name="chevron-forward" size={20} color="#CCCCCC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Icon name="lock-closed-outline" size={24} color="#007AFF" />
            <Text style={styles.menuText}>Privacy & Security</Text>
            <Icon name="chevron-forward" size={20} color="#CCCCCC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Icon name="help-circle-outline" size={24} color="#007AFF" />
            <Text style={styles.menuText}>Help & Support</Text>
            <Icon name="chevron-forward" size={20} color="#CCCCCC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Icon name="information-circle-outline" size={24} color="#007AFF" />
            <Text style={styles.menuText}>About</Text>
            <Icon name="chevron-forward" size={20} color="#CCCCCC" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="log-out-outline" size={24} color="#FF3B30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.versionText}>Version 1.0.0</Text>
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
  profileCard: {
    backgroundColor: '#FFFFFF',
    margin: WP(5),
    padding: HP(3.5),
    borderRadius: WP(3),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    width: WP(25),
    height: WP(25),
    borderRadius: WP(12.5),
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: HP(2),
  },
  profileName: {
    fontSize: FS(3),
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: HP(0.5),
  },
  profileEmail: {
    fontSize: FS(1.8),
    color: '#666666',
    marginBottom: HP(2.5),
  },
  editButton: {
    paddingHorizontal: WP(6),
    paddingVertical: HP(1.2),
    borderRadius: WP(5),
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  editButtonText: {
    fontSize: FS(1.8),
    fontWeight: '600',
    color: '#007AFF',
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: WP(5),
    borderRadius: WP(3),
    overflow: 'hidden',
    marginBottom: HP(2.5),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: HP(2),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuText: {
    flex: 1,
    fontSize: FS(2),
    color: '#000000',
    marginLeft: WP(4),
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: WP(5),
    padding: HP(2),
    borderRadius: WP(3),
    marginBottom: HP(2.5),
  },
  logoutText: {
    fontSize: FS(2),
    fontWeight: '600',
    color: '#FF3B30',
    marginLeft: WP(3),
  },
  versionText: {
    textAlign: 'center',
    fontSize: FS(1.5),
    color: '#999999',
    marginBottom: HP(3.5),
  },
});

export default ProfileScreen;