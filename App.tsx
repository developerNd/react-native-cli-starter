import React from 'react';
import { StatusBar } from 'react-native';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { InAppNotificationProvider } from './src/components/InAppNotification';

import SplashScreen from 'react-native-splash-screen';

/**
 * Main App Component
 * Migrated from Expo to React Native CLI
 */
const App = () => {
  React.useEffect(() => {
    SplashScreen.hide();
    
    const setupNotifications = async () => {
      const { NotificationService } = require('./src/lib/notifications');
      const unsubscribe = await NotificationService.setupNotificationListeners();
      return unsubscribe;
    };

    let unsubscribe: any;
    setupNotifications().then(unsub => {
      unsubscribe = unsub;
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <InAppNotificationProvider>
        <AuthProvider>
          <StatusBar barStyle="light-content" backgroundColor="#1A237E" />
          <AppNavigator />
        </AuthProvider>
      </InAppNotificationProvider>
    </SafeAreaProvider>
  );
};

export default App;