import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

interface ToggleSwitchProps {
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
}

const TRACK_WIDTH = 46;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 16;
const THUMB_MARGIN = 4;

export const ToggleSwitch = ({ value, onValueChange, disabled }: ToggleSwitchProps) => {
    const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(anim, {
            toValue: value ? 1 : 0,
            duration: 150,
            useNativeDriver: false,
        }).start();
    }, [value]);

    const trackColor = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [COLORS.white, COLORS.info],
    });
    const borderColor = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [COLORS.slate[300], COLORS.info],
    });
    const thumbColor = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [COLORS.slate[400], COLORS.white],
    });
    const thumbTranslate = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, TRACK_WIDTH - THUMB_SIZE - THUMB_MARGIN * 2],
    });

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            disabled={disabled}
            onPress={() => onValueChange(!value)}
            style={disabled && styles.disabled}
        >
            <Animated.View style={[styles.track, { backgroundColor: trackColor, borderColor }]}>
                <Animated.View
                    style={[
                        styles.thumb,
                        { backgroundColor: thumbColor, transform: [{ translateX: thumbTranslate }] },
                    ]}
                />
            </Animated.View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    track: {
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        borderRadius: TRACK_HEIGHT / 2,
        borderWidth: 2,
        justifyContent: 'center',
        padding: THUMB_MARGIN,
    },
    thumb: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: THUMB_SIZE / 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.25,
        shadowRadius: 2,
        elevation: 2,
    },
    disabled: {
        opacity: 0.5,
    },
});
