import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { navigationRef } from '../lib/navigationRef';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { SubscriptionGuard } from '../components/SubscriptionGuard';
import { GlobalErrorModal } from '../components/GlobalErrorModal';
import { PromotionModal } from '../components/PromotionModal';
import { NotificationPermissionModal } from '../components/NotificationPermissionModal';
import SplashScreen from 'react-native-splash-screen';

// Import Navigators
import MainTabNavigator from './MainTabNavigator';

// Import Screens
import LoginScreen from '../screens/auth/login';
import SignupScreen from '../screens/auth/signup';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ContactSupportScreen from '../screens/auth/ContactSupportScreen';
import AnalyticsScreen from '../screens/dashboard/AnalyticsScreen';
import MeetingDetailsScreen from '../screens/meetings/MeetingDetailsScreen';
import MeetingHistoryScreen from '../screens/meetings/MeetingHistoryScreen';
import LeadProfileScreen from '../screens/leads/LeadProfileScreen';
import NotificationsScreen from '../screens/dashboard/NotificationsScreen';
import SearchScreen from '../screens/dashboard/SearchScreen';
import MeetingsSearchScreen from '../screens/meetings/MeetingsSearchScreen';
import EventTypesScreen from '../screens/meetings/EventTypesScreen';
import EventTypeEditorScreen from '../screens/meetings/EventTypeEditorScreen';
import EventTypeWizardScreen from '../screens/meetings/EventTypeWizardScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import ChatDetailsScreen from '../screens/chat/ChatDetailsScreen';
import NotificationSettingsScreen from '../screens/settings/NotificationSettingsScreen';
import PlansScreen from '../screens/settings/PlansScreen';
import BillingUsageScreen from '../screens/settings/BillingUsageScreen';
import ComingSoonScreen from '../screens/common/ComingSoonScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, isLoading } = useAuth();

    // Logic to fetch unread promotions on load - MUST be before conditional returns
    React.useEffect(() => {
        if (user && !isLoading) {
            const fetchPromotions = async () => {
                try {
                    const { api } = require('../lib/api');
                    const response = await api.get('/notifications');
                    const notifications = response.data.data || [];
                    const modalPromos = notifications.filter((n: any) => n.type === 'platform_modal' && !n.is_read);

                    if (modalPromos.length > 0) {
                        const promo = modalPromos[0];
                        // Emit the promotion event to show the modal
                        const { authEvents } = require('../lib/authEvents');
                        authEvents.emitPromotion(promo);
                    }
                } catch (e: any) {
                    if (e.response?.status !== 402) {
                        console.error('[AppNavigator] Failed to fetch promotions:', e);
                    }
                }
            };
            fetchPromotions();
        }
    }, [user, isLoading]);

    // Hide native splash screen ONLY when initial loading is fully complete
    React.useEffect(() => {
        if (!isLoading) {
            SplashScreen.hide();
        }
    }, [isLoading]);

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#E84C3A" />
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
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                        <Stack.Screen name="ContactSupport" component={ContactSupportScreen} />
                    </Stack.Group>
                ) : (
                    /* Authenticated Group Wrapped in SubscriptionGuard */
                    <Stack.Group>
                        <Stack.Screen name="Main">
                            {(props) => (
                                <SubscriptionGuard>
                                    <MainTabNavigator {...props} />
                                </SubscriptionGuard>
                            )}
                        </Stack.Screen>

                        {/* Leads Group */}
                        <Stack.Group>
                            <Stack.Screen name="LeadProfile">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <LeadProfileScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="LeadReports">
                                {(props) => <ComingSoonScreen {...props} featureName="Lead Reports" />}
                            </Stack.Screen>
                        </Stack.Group>

                        {/* Meetings Group */}
                        <Stack.Group>
                            <Stack.Screen name="MeetingDetails">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <MeetingDetailsScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="MeetingHistory">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <MeetingHistoryScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="MeetingsSearch">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <MeetingsSearchScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="EventTypes">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <EventTypesScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="EventTypeEditor">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <EventTypeEditorScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="EventTypeWizard">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <EventTypeWizardScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                        </Stack.Group>

                        {/* Chat & AI Group */}
                        <Stack.Group>
                            <Stack.Screen name="ChatDetails">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <ChatDetailsScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="Bot">
                                {(props) => <ComingSoonScreen {...props} featureName="AI Chatbots" />}
                            </Stack.Screen>
                            <Stack.Screen name="ChatBotBuilder">
                                {(props) => <ComingSoonScreen {...props} featureName="AI Chatbot Builder" />}
                            </Stack.Screen>
                        </Stack.Group>

                        {/* Settings & Profile Group */}
                        <Stack.Group>
                            <Stack.Screen name="Profile">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <ProfileScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="Integrations">
                                {(props) => <ComingSoonScreen {...props} featureName="Integrations" />}
                            </Stack.Screen>
                            <Stack.Screen name="NotificationSettings">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <NotificationSettingsScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="Plans">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <PlansScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="BillingUsage">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <BillingUsageScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                        </Stack.Group>

                        {/* Common Utilities Group */}
                        <Stack.Group screenOptions={{ animation: 'fade_from_bottom' }}>
                            <Stack.Screen name="Notifications">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <NotificationsScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="Search">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <SearchScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                            <Stack.Screen name="Analytics">
                                {(props) => (
                                    <SubscriptionGuard>
                                        <AnalyticsScreen {...props} />
                                    </SubscriptionGuard>
                                )}
                            </Stack.Screen>
                        </Stack.Group>
                    </Stack.Group>
                )}
            </Stack.Navigator>
            <GlobalErrorModal />
            <PromotionModal />
            <NotificationPermissionModal />
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FEF5F4', // New design system soft blush background
    },
});
