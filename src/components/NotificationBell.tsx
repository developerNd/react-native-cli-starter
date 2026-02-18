import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS } from '../constants/theme';

interface NotificationBellProps {
    count?: number;
    onPress?: () => void;
}

export const NotificationBell = ({ count = 0, onPress }: NotificationBellProps) => {
    const hasNotifications = count > 0;
    const displayCount = count > 99 ? '99+' : count.toString();

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <MaterialIcons
                name="notifications"
                size={24}
                color={COLORS.primary}
            />
            {hasNotifications && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{displayCount}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: 6,
        right: 6,
        backgroundColor: COLORS.coral,
        borderRadius: BORDER_RADIUS.full,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 4,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    badgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '700',
        lineHeight: 12,
    },
});
