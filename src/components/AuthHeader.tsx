import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

interface AuthHeaderProps {
    title: string;
    subtitle: string;
}

export default function AuthHeader({ title, subtitle }: AuthHeaderProps) {
    return (
        <View style={styles.headerSection}>
            <View style={styles.brandRow}>
                <Image source={require('../assets/images/logo-sm.png')} style={styles.logoImage} />
                <Text style={styles.brandName}>LeadBajaar</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    headerSection: {
        marginBottom: 32,
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    logoImage: {
        width: 42,
        height: 42,
        resizeMode: 'contain',
        marginRight: 12,
    },
    brandName: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: -0.5,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
        letterSpacing: -0.5,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
});
