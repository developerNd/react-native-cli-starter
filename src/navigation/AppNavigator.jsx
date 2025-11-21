import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useDispatch, useSelector} from 'react-redux';

// Import Navigators
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';

// Import Screens
import SplashScreen from '../screens/auth/SplashScreen';

// Import Redux
import {checkAuthStatus, selectIsAuthenticated} from '../store/slices/authSlice';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [isLoading, setIsLoading] = React.useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    const initAuth = async () => {
      await dispatch(checkAuthStatus());
      // Simulate splash screen delay
      setTimeout(() => {
        setIsLoading(false);
      }, 2000);
    };

    initAuth();
  }, [dispatch]);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        {!isAuthenticated ? (
          // Auth Stack - Login/Signup screens
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          // Main App Stack - Home/Profile/Settings
          <Stack.Screen name="Main" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;