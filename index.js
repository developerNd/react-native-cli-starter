import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { setBackgroundMessageHandler, getMessaging } from '@react-native-firebase/messaging';

// Register background handler
setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
    // Silence is golden in production
});

AppRegistry.registerComponent(appName, () => App);
