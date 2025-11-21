import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {HP, WP, FS} from '../../utils/dimentions';
import {Button, Input} from '../../components';
import {loginUser, selectAuthLoading} from '../../store/slices/authSlice';

/**
 * Login Screen
 * Handles user login with Redux and custom components
 */
const LoginScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Login
  const handleLogin = async () => {
    if (!validateForm()) return;

    const result = await dispatch(loginUser(email, password));
    
    if (result.success) {
      // Navigation will happen automatically via Redux state change
      // No need to manually navigate
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <Input
            label="Email"
            value={email}
            onChangeText={text => {
              setEmail(text);
              setErrors({...errors, email: ''});
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
            error={errors.email}
          />

          {/* Password Input */}
          <Input
            label="Password"
            value={password}
            onChangeText={text => {
              setPassword(text);
              setErrors({...errors, password: ''});
            }}
            placeholder="Enter your password"
            secureTextEntry
            icon="lock-closed-outline"
            error={errors.password}
          />

          {/* Forgot Password */}
          <TouchableOpacity style={styles.forgotButton}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <Button
            title="Login"
            onPress={handleLogin}
            loading={loading}
            variant="primary"
            style={styles.loginButton}
          />

          {/* Signup Link */}
          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingTop: HP(7),
    paddingHorizontal: WP(6),
    paddingBottom: HP(5),
  },
  title: {
    fontSize: FS(4),
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: HP(1),
  },
  subtitle: {
    fontSize: FS(2),
    color: '#666666',
  },
  form: {
    paddingHorizontal: WP(6),
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: HP(3),
    marginTop: HP(-1),
  },
  forgotText: {
    fontSize: FS(1.8),
    color: '#007AFF',
    fontWeight: '600',
  },
  loginButton: {
    marginBottom: HP(2.5),
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: HP(2),
  },
  signupText: {
    fontSize: FS(1.8),
    color: '#666666',
  },
  signupLink: {
    fontSize: FS(1.8),
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default LoginScreen;