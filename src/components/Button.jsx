import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {HP, WP, FS} from '../utils/dimentions';

/**
 * Custom Button Component
 * Reusable button with loading state and custom styles
 * 
 * Props:
 * - title: Button text
 * - onPress: Function to call on press
 * - loading: Show loading indicator
 * - disabled: Disable button
 * - variant: 'primary' | 'secondary' | 'outline' | 'danger'
 * - style: Custom style object
 * - textStyle: Custom text style
 */
const Button = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
}) => {
  // Get button style based on variant
  const getButtonStyle = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondaryButton;
      case 'outline':
        return styles.outlineButton;
      case 'danger':
        return styles.dangerButton;
      default:
        return styles.primaryButton;
    }
  };

  // Get text style based on variant
  const getTextStyle = () => {
    switch (variant) {
      case 'outline':
        return styles.outlineText;
      default:
        return styles.buttonText;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getButtonStyle(),
        (disabled || loading) && styles.disabledButton,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? '#007AFF' : '#FFFFFF'}
          size="small"
        />
      ) : (
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: HP(6.5),
    borderRadius: WP(2),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: WP(4),
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#5856D6',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#007AFF',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: FS(2),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  outlineText: {
    fontSize: FS(2),
    fontWeight: '600',
    color: '#007AFF',
  },
});

export default Button;