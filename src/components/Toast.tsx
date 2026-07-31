import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../constants/theme';

interface ToastProps {
    visible: boolean;
    message: string;
    onHide: () => void;
}

export const Toast = ({ visible, message, onHide }: ToastProps) => {
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!visible) return;

        Animated.sequence([
            Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
            Animated.delay(1400),
            Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]).start(() => onHide());
    }, [visible]);

    if (!visible) return null;

    return (
        <Animated.View style={[styles.toast, { opacity }]} pointerEvents="none">
            <Text style={styles.text}>{message}</Text>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    toast: {
        position: 'absolute',
        bottom: 100,
        left: SPACING.xl,
        right: SPACING.xl,
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        borderRadius: BORDER_RADIUS.md,
        paddingVertical: SPACING.sm + 2,
        paddingHorizontal: SPACING.lg,
        alignItems: 'center',
        zIndex: 999,
    },
    text: {
        color: COLORS.white,
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
    },
});
