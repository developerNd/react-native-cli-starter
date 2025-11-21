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
import {signupUser, selectAuthLoading} from '../../store/slices/authSlice';

/**
 * Signup Screen
 * Handles user registration with Redux and custom components
 */
const SignupScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!name) {
      newErrors.name = 'Name is required';
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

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

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Signup
  const handleSignup = async () => {
    if (!validateForm()) return;

    const result = await dispatch(signupUser(name, email, password));
    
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to get started</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Name Input */}
          <Input
            label="Full Name"
            value={name}
            onChangeText={text => {
              setName(text);
              setErrors({...errors, name: ''});
            }}
            placeholder="Enter your name"
            autoCapitalize="words"
            icon="person-outline"
            error={errors.name}
          />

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

          {/* Confirm Password Input */}
          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={text => {
              setConfirmPassword(text);
              setErrors({...errors, confirmPassword: ''});
            }}
            placeholder="Confirm your password"
            secureTextEntry
            icon="lock-closed-outline"
            error={errors.confirmPassword}
          />

          {/* Signup Button */}
          <Button
            title="Sign Up"
            onPress={handleSignup}
            loading={loading}
            variant="primary"
            style={styles.signupButton}
          />

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login</Text>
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
  signupButton: {
    marginTop: HP(1.5),
    marginBottom: HP(2.5),
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: HP(2),
    marginBottom: HP(4),
  },
  loginText: {
    fontSize: FS(1.8),
    color: '#666666',
  },
  loginLink: {
    fontSize: FS(1.8),
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default SignupScreen;