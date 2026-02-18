import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

// Import Screens
import LoginScreen from '../screens/login';
import SignupScreen from '../screens/signup';
import DashboardScreen from '../screens/DashboardScreen';
import LeadsScreen from '../screens/LeadsScreen';
import MeetingsScreen from '../screens/MeetingsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ChatScreen from '../screens/LiveChatScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import AIChatBotScreen from '../screens/AIChatBotScreen';
import LeadReportsScreen from '../screens/LeadReportsScreen';
import MeetingDetailsScreen from '../screens/MeetingDetailsScreen';
import ChatBotBuilderScreen from '../screens/ChatBotBuilderScreen';
import LeadProfileScreen from '../screens/LeadProfileScreen';
import IntegrationsScreen from '../screens/IntegrationsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import SearchScreen from '../screens/SearchScreen';
import MeetingsSearchScreen from '../screens/MeetingsSearchScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ChatDetailsScreen from '../screens/ChatDetailsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

// ... other imports

function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.slate[400],
                tabBarShowLabel: true,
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
                    elevation: 0,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '700',
                    marginTop: 4,
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
                            <Ionicons name={focused ? "grid" : "grid-outline"} size={22} color={color} />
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
                            <Ionicons name={focused ? "people" : "people-outline"} size={22} color={color} />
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
                            <Ionicons name={focused ? "calendar" : "calendar-outline"} size={22} color={color} />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Chat"
                component={ChatScreen}
                options={{
                    tabBarLabel: 'Chat',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={focused ? styles.activeTabBg : styles.inactiveTabIcon}>
                            <Ionicons name={focused ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} size={22} color={color} />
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
                            <Ionicons name={focused ? "settings" : "settings-outline"} size={22} color={color} />
                        </View>
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    activeTabBg: {
        backgroundColor: 'rgba(26, 35, 126, 0.1)',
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

export default function AppNavigator() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#1A237E" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    <>
                        <Stack.Screen name="Main" component={TabNavigator} />
                        <Stack.Screen name="Analytics" component={AnalyticsScreen} />
                        <Stack.Screen name="Bot" component={AIChatBotScreen} />
                        <Stack.Screen name="LeadReports" component={LeadReportsScreen} />
                        <Stack.Screen name="MeetingDetails" component={MeetingDetailsScreen} />
                        <Stack.Screen name="ChatBotBuilder" component={ChatBotBuilderScreen} />
                        <Stack.Screen name="LeadProfile" component={LeadProfileScreen} />
                        <Stack.Screen name="Integrations" component={IntegrationsScreen} />
                        <Stack.Screen name="Notifications" component={NotificationsScreen} />
                        <Stack.Screen name="Search" component={SearchScreen} />
                        <Stack.Screen name="MeetingsSearch" component={MeetingsSearchScreen} />
                        <Stack.Screen name="ChatDetails" component={ChatDetailsScreen} />
                        <Stack.Screen name="Profile" component={ProfileScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Signup" component={SignupScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
