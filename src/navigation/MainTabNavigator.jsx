import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';

// Import Screens
import DashboardScreen from '../screens/DashboardScreen';
import LeadsScreen from '../screens/LeadsScreen';
import MeetingsScreen from '../screens/MeetingsScreen';
import LiveChatScreen from '../screens/LiveChatScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

/**
 * Main Tab Navigator
 * Updated to match Expo design with Dashboard, Leads, Meetings, Chat, Settings
 */
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.slate[400],
        tabBarShowLabel: true,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          height: 85,
          paddingBottom: 25,
          paddingTop: 12,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 0, // Prevent Android crash
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 4,
        },
      }}>

      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
              <Icon name={focused ? "grid" : "grid-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Leads"
        component={LeadsScreen}
        options={{
          tabBarLabel: 'Leads',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
              <Icon name={focused ? "people" : "people-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Meetings"
        component={MeetingsScreen}
        options={{
          tabBarLabel: 'Meetings',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
              <Icon name={focused ? "calendar" : "calendar-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="LiveChat"
        component={LiveChatScreen}
        options={{
          tabBarLabel: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
              <Icon name={focused ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
              <Icon name={focused ? "settings" : "settings-outline"} size={22} color={color} />
            </View>
          ),
        }}
      />

    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  activeTabBg: {
    backgroundColor: 'rgba(26, 35, 126, 0.1)', // COLORS.primary + opacity
    width: 50,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  inactiveTabIcon: {
    width: 50,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  }
});

export default MainTabNavigator;