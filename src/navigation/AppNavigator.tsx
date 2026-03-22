import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { navigationRef } from '../lib/navigationRef';
import { ActivityIndicator, View } from 'react-native';
import { COLORS } from '../constants/theme';

// Import Navigators
import MainTabNavigator from './MainTabNavigator';

// Import Screens
import LoginScreen from '../screens/auth/login';
import SignupScreen from '../screens/auth/signup';
import AnalyticsScreen from '../screens/dashboard/AnalyticsScreen';
import AIChatBotScreen from '../screens/chat/AIChatBotScreen';
import LeadReportsScreen from '../screens/leads/LeadReportsScreen';
import MeetingDetailsScreen from '../screens/meetings/MeetingDetailsScreen';
import ChatBotBuilderScreen from '../screens/chat/ChatBotBuilderScreen';
import LeadProfileScreen from '../screens/leads/LeadProfileScreen';
import IntegrationsScreen from '../screens/settings/IntegrationsScreen';
import NotificationsScreen from '../screens/dashboard/NotificationsScreen';
import SearchScreen from '../screens/dashboard/SearchScreen';
import MeetingsSearchScreen from '../screens/meetings/MeetingsSearchScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import ChatDetailsScreen from '../screens/chat/ChatDetailsScreen';
import NotificationSettingsScreen from '../screens/settings/NotificationSettingsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer ref={navigationRef}>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
                {!user ? (
                    /* Auth Group */
                    <Stack.Group>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Signup" component={SignupScreen} />
                    </Stack.Group>
                ) : (
                    /* Authenticated Group */
                    <>
                        <Stack.Screen name="Main" component={MainTabNavigator} />

                        {/* Leads Group */}
                        <Stack.Group>
                            <Stack.Screen name="LeadProfile" component={LeadProfileScreen} />
                            <Stack.Screen name="LeadReports" component={LeadReportsScreen} />
                        </Stack.Group>

                        {/* Meetings Group */}
                        <Stack.Group>
                            <Stack.Screen name="MeetingDetails" component={MeetingDetailsScreen} />
                            <Stack.Screen name="MeetingsSearch" component={MeetingsSearchScreen} />
                        </Stack.Group>

                        {/* Chat & AI Group */}
                        <Stack.Group>
                            <Stack.Screen name="ChatDetails" component={ChatDetailsScreen} />
                            <Stack.Screen name="Bot" component={AIChatBotScreen} />
                            <Stack.Screen name="ChatBotBuilder" component={ChatBotBuilderScreen} />
                        </Stack.Group>

                        {/* Settings & Profile Group */}
                        <Stack.Group>
                            <Stack.Screen name="Profile" component={ProfileScreen} />
                            <Stack.Screen name="Integrations" component={IntegrationsScreen} />
                            <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
                        </Stack.Group>

                        {/* Common Utilities Group */}
                        <Stack.Group screenOptions={{ animation: 'fade_from_bottom' }}>
                            <Stack.Screen name="Notifications" component={NotificationsScreen} />
                            <Stack.Screen name="Search" component={SearchScreen} />
                            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
                        </Stack.Group>
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
