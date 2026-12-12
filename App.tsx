import React from 'react';
import { StatusBar, Platform, AppState, AppStateStatus } from 'react-native';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { InAppNotificationProvider } from './src/components/InAppNotification';

import SplashScreen from 'react-native-splash-screen';

import SpInAppUpdates, {
  NeedsUpdateResponse,
  IAUUpdateKind,
  StartUpdateOptions,
  IAUAvailabilityStatus,
} from 'sp-react-native-in-app-updates';

const inAppUpdates = new SpInAppUpdates(
  false // isDebug
);

/**
 * Main App Component
 * Migrated from Expo to React Native CLI
 */
const App = () => {
  const isCheckingUpdate = React.useRef(false);
  const hasPromptedForUpdate = React.useRef(false);

  React.useEffect(() => {
    const runUpdateCheck = async () => {
      if (isCheckingUpdate.current) return;
      
      try {
        isCheckingUpdate.current = true;
        console.log('[UPDATE CHECK] Starting');
        const result = await inAppUpdates.checkNeedsUpdate();
        console.log('[UPDATE CHECK] checkNeedsUpdate result:', JSON.stringify(result, null, 2));
        console.log('[UPDATE CHECK] shouldUpdate:', result.shouldUpdate);
        
        if (result.shouldUpdate) {
          let updateOptions: StartUpdateOptions = {};
          if (Platform.OS === 'android') {
            const androidResult = result as any;
            console.log('[UPDATE CHECK] updateAvailability:', androidResult.other?.updateAvailability);
            console.log('[UPDATE CHECK] immediateAllowed:', androidResult.other?.isImmediateUpdateAllowed);
            console.log('[UPDATE CHECK] flexibleAllowed:', androidResult.other?.isFlexibleUpdateAllowed);
            
            // Resume an interrupted immediate update
            if (androidResult.other?.updateAvailability === IAUAvailabilityStatus.DEVELOPER_TRIGGERED) {
              updateOptions = { updateType: IAUUpdateKind.IMMEDIATE };
            } else {
              // Standard update logic
              if (hasPromptedForUpdate.current) {
                // If we already prompted this session, do not prompt again (prevents AppState loop)
                return;
              }
              hasPromptedForUpdate.current = true;
              
              const isImmediate = androidResult.other?.isImmediateUpdateAllowed;
              const isFlexible = androidResult.other?.isFlexibleUpdateAllowed;
              
              if (isImmediate) {
                updateOptions = { updateType: IAUUpdateKind.IMMEDIATE };
              } else if (isFlexible) {
                updateOptions = { updateType: IAUUpdateKind.FLEXIBLE };
                // Listen for when it finishes downloading so we can actually install it
                inAppUpdates.addStatusUpdateListener((downloadStatus) => {
                  if (downloadStatus.status === 11) { // 11 = DOWNLOADED
                    inAppUpdates.installUpdate();
                  }
                });
              } else {
                // Fallback to immediate if types are acting weird
                updateOptions = { updateType: IAUUpdateKind.IMMEDIATE };
              }
            }
          }
          await inAppUpdates.startUpdate(updateOptions);
        }
      } catch (err) {
        console.warn('InAppUpdate check/start error:', err);
        console.log('[UPDATE CHECK] error:', err);
      } finally {
        isCheckingUpdate.current = false;
      }
    };

    // 1. Check on cold start
    runUpdateCheck();

    // 2. Check every time the app comes to the foreground
    const appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        runUpdateCheck();
      }
    });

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
      appStateSubscription.remove();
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