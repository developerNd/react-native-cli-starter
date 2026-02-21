import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet, Text } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/theme';

interface BrandLoaderProps {
    size?: number;
    color?: string;
    text?: string;
}

export const BrandLoader: React.FC<BrandLoaderProps> = ({
    size = 40,
    color = COLORS.primary,
    text = 'Loading...'
}) => {
    const scale = useRef(new Animated.Value(1)).current;
    const rotate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(scale, {
                    toValue: 1.2,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(scale, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Rotation animation
        Animated.loop(
            Animated.timing(rotate, {
                toValue: 1,
                duration: 2000,
                useNativeDriver: true,
            })
        ).start();
    }, [scale, rotate]);

    const spin = rotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View style={styles.container}>
            <View style={styles.iconWrapper}>
                <Animated.View style={{ transform: [{ scale }] }}>
                    <MaterialIcons name="hub" size={size} color={color} />
                </Animated.View>
                <Animated.View style={[styles.spinner, {
                    width: size + 20,
                    height: size + 20,
                    borderRadius: (size + 20) / 2,
                    borderTopColor: color,
                    transform: [{ rotate: spin }]
                }]} />
            </View>
            {text && <Text style={[styles.loaderText, { color }]}>{text}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    spinner: {
        position: 'absolute',
        borderWidth: 2,
        borderColor: 'transparent',
        borderTopColor: COLORS.primary,
    },
    loaderText: {
        marginTop: 15,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
});
