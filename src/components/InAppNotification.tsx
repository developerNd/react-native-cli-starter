import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  Image
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

export interface NotificationData {
  title: string;
  body: string;
  imageUrl?: string;
  type?: 'info' | 'success' | 'warning' | 'danger';
  icon?: string;
  onPress?: () => void;
}

// Global reference to the show function
let showNotificationGlobal: (data: NotificationData) => void;

export const showInAppNotification = (data: NotificationData) => {
  if (showNotificationGlobal) {
    showNotificationGlobal(data);
  }
};

export const InAppNotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [notification, setNotification] = useState<NotificationData | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const hide = useCallback(() => {
    Animated.timing(translateY, {
      toValue: -150,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      setNotification(null);
    });
  }, [translateY]);

  const show = useCallback((data: NotificationData) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    setNotification(data);
    setVisible(true);

    Animated.spring(translateY, {
      toValue: 0,
      tension: 40,
      friction: 8,
      useNativeDriver: true,
    }).start();

    timeoutRef.current = setTimeout(() => {
      hide();
    }, 4500);
  }, [translateY, hide]);

  useEffect(() => {
    showNotificationGlobal = show;
  }, [show]);

  const getIcon = () => {
    if (notification?.icon) return notification.icon;
    switch (notification?.type) {
      case 'success': return 'check-circle';
      case 'warning': return 'warning';
      case 'danger': return 'error';
      default: return 'notifications';
    }
  };

  const getColor = () => {
    switch (notification?.type) {
      case 'success': return COLORS.success;
      case 'warning': return COLORS.warning;
      case 'danger': return COLORS.danger;
      default: return COLORS.primary;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {children}
      {visible && (
        <Animated.View
          style={[
            styles.container,
            { transform: [{ translateY }] }
          ]}
        >
          <SafeAreaView>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                notification?.onPress?.();
                hide();
              }}
              style={styles.banner}
            >
              {notification?.imageUrl ? (
                <Image 
                  source={{ uri: notification.imageUrl }} 
                  style={styles.image} 
                />
              ) : (
                <View style={[styles.iconContainer, { backgroundColor: `${getColor()}15` }]}>
                  <MaterialIcons name={getIcon()} size={24} color={getColor()} />
                </View>
              )}
              <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>{notification?.title}</Text>
                <Text style={styles.body} numberOfLines={2}>{notification?.body}</Text>
              </View>
              <TouchableOpacity onPress={hide} style={styles.closeButton}>
                <MaterialIcons name="close" size={20} color={COLORS.slate[400]} />
              </TouchableOpacity>
            </TouchableOpacity>
          </SafeAreaView>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    paddingHorizontal: SPACING.md,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 10 : 0,
  },
  banner: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    // Premium Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  image: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: SPACING.md,
    backgroundColor: COLORS.slate[100],
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  body: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  closeButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  }
});
