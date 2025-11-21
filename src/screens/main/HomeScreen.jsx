import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import {useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import {HP, WP, FS} from '../../utils/dimentions';
import {selectUser} from '../../store/slices/authSlice';

/**
 * Home Screen
 * Main screen after login - Dashboard/Home with Redux
 */
const HomeScreen = ({navigation}) => {
  const user = useSelector(selectUser);
  const userName = user?.name || 'User';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{userName}</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Icon name="notifications-outline" size={24} color="#000000" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Icon name="checkmark-circle" size={40} color="#34C759" />
          <Text style={styles.welcomeTitle}>Welcome to MyApp!</Text>
          <Text style={styles.welcomeSubtitle}>
            Your starter template is ready to use
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard}>
              <Icon name="person-outline" size={28} color="#007AFF" />
              <Text style={styles.actionTitle}>Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Icon name="settings-outline" size={28} color="#007AFF" />
              <Text style={styles.actionTitle}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Icon name="help-circle-outline" size={28} color="#007AFF" />
              <Text style={styles.actionTitle}>Help</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Icon name="share-outline" size={28} color="#007AFF" />
              <Text style={styles.actionTitle}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Stats</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>24</Text>
              <Text style={styles.statLabel}>Tasks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>8</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: WP(5),
    paddingTop: HP(6),
    paddingBottom: HP(2.5),
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: FS(2),
    color: '#666666',
  },
  userName: {
    fontSize: FS(3),
    fontWeight: 'bold',
    color: '#000000',
    marginTop: HP(0.5),
  },
  notificationButton: {
    width: WP(10),
    height: WP(10),
    borderRadius: WP(5),
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeCard: {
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
  welcomeTitle: {
    fontSize: FS(2.5),
    fontWeight: 'bold',
    color: '#000000',
    marginTop: HP(2),
  },
  welcomeSubtitle: {
    fontSize: FS(1.8),
    color: '#666666',
    marginTop: HP(1),
    textAlign: 'center',
  },
  section: {
    marginHorizontal: WP(5),
    marginBottom: HP(3.5),
  },
  sectionTitle: {
    fontSize: FS(2.2),
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: HP(2),
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: WP(3),
  },
  actionCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    padding: HP(2.5),
    borderRadius: WP(3),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionTitle: {
    fontSize: FS(1.8),
    fontWeight: '600',
    color: '#000000',
    marginTop: HP(1.5),
  },
  statsContainer: {
    flexDirection: 'row',
    gap: WP(3),
  },
  statCard: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: HP(2.5),
    borderRadius: WP(3),
    alignItems: 'center',
  },
  statNumber: {
    fontSize: FS(4),
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: FS(1.8),
    color: '#FFFFFF',
    marginTop: HP(0.5),
    opacity: 0.9,
  },
});

export default HomeScreen;