import React, {useState} from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {HP, WP, FS} from '../utils/dimentions';

/**
 * Custom Input Component
 * Reusable input field with label, icon, and error message
 * 
 * Props:
 * - label: Input label text
 * - value: Input value
 * - onChangeText: Function to call on text change
 * - placeholder: Placeholder text
 * - secureTextEntry: Hide text (for passwords)
 * - keyboardType: Keyboard type
 * - autoCapitalize: Auto capitalize setting
 * - error: Error message to display
 * - icon: Icon name (Ionicons)
 * - style: Custom container style
 * - inputStyle: Custom input style
 */
const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  icon,
  style,
  inputStyle,
  ...props
}) => {
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      {label && <Text style={styles.label}>{label}</Text>}

      {/* Input Container */}
      <View style={[styles.inputContainer, error && styles.inputError]}>
        {/* Icon */}
        {icon && (
          <Icon name={icon} size={20} color="#666666" style={styles.icon} />
        )}

        {/* Text Input */}
        <TextInput
          style={[styles.input, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#999999"
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          {...props}
        />

        {/* Show/Hide Password Toggle */}
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setIsSecure(!isSecure)}
            style={styles.eyeIcon}>
            <Icon
              name={isSecure ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color="#666666"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: HP(2.5),
  },
  label: {
    fontSize: FS(1.8),
    fontWeight: '600',
    color: '#000000',
    marginBottom: HP(1),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: HP(6.5),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: WP(2),
    backgroundColor: '#F9F9F9',
    paddingHorizontal: WP(4),
  },
  inputError: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFF5F5',
  },
  icon: {
    marginRight: WP(2),
  },
  input: {
    flex: 1,
    fontSize: FS(2),
    color: '#000000',
    padding: 0,
  },
  eyeIcon: {
    padding: WP(1),
    marginLeft: WP(2),
  },
  errorText: {
    fontSize: FS(1.5),
    color: '#FF3B30',
    marginTop: HP(0.5),
    marginLeft: WP(1),
  },
});

export default Input;