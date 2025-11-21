import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {HP, WP, FS} from '../utils/dimentions';

/**
 * Custom Header Component
 * Reusable header with title, back button, and right action
 * 
 * Props:
 * - title: Header title text
 * - onBackPress: Function to call on back button press
 * - showBack: Show back button (default: false)
 * - rightIcon: Right side icon name (Ionicons)
 * - onRightPress: Function to call on right icon press
 * - style: Custom style object
 */
const Header = ({
  title,
  onBackPress,
  showBack = false,
  rightIcon,
  onRightPress,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {/* Left Side - Back Button */}
      <View style={styles.leftContainer}>
        {showBack ? (
          <TouchableOpacity
            onPress={onBackPress}
            style={styles.iconButton}
            activeOpacity={0.7}>
            <Icon name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>

      {/* Center - Title */}
      <View style={styles.centerContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {/* Right Side - Action Icon */}
      <View style={styles.rightContainer}>
        {rightIcon ? (
          <TouchableOpacity
            onPress={onRightPress}
            style={styles.iconButton}
            activeOpacity={0.7}>
            <Icon name={rightIcon} size={24} color="#000000" />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: HP(7),
    paddingHorizontal: WP(4),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  leftContainer: {
    width: WP(12),
    alignItems: 'flex-start',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: WP(2),
  },
  rightContainer: {
    width: WP(12),
    alignItems: 'flex-end',
  },
  iconButton: {
    width: WP(10),
    height: WP(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: FS(2.2),
    fontWeight: '600',
    color: '#000000',
  },
});

export default Header;