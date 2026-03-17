import React from 'react';
import { StatusBar } from 'react-native';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';

/**
 * Main App Component
 * Migrated from Expo to React Native CLI
 */
const App = () => {
  React.useEffect(() => {
    const setupNotifications = async () => {
      const { NotificationService } = require('./src/lib/notifications');
      await NotificationService.requestUserPermission();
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
      <AuthProvider>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;