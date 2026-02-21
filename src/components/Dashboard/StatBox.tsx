import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../../constants/theme';
import { Skeleton } from '../common/Skeleton';

interface StatBoxProps {
    label: string;
    value: string;
    icon: string;
    iconColor: string;
    bgColor: string;
    onPress: () => void;
    loading?: boolean;
}

export const StatBox = ({ label, value, icon, iconColor, bgColor, onPress, loading }: StatBoxProps) => (
    <TouchableOpacity style={styles.container} onPress={onPress}>
        <View style={[styles.iconBox, { backgroundColor: bgColor }]}>
            <MaterialIcons name={icon as any} size={18} color={iconColor} />
        </View>
        <Text style={styles.label}>{label.toUpperCase()}</Text>
        {loading ? (
            <Skeleton width={60} height={28} style={{ marginTop: 4 }} />
        ) : (
            <Text style={styles.value}>{value}</Text>
        )}
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
    },
    iconBox: {
        width: 32,
        height: 32,
        borderRadius: BORDER_RADIUS.sm,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    value: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 4,
    },
    label: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontWeight: '700',
        letterSpacing: 1,
    },
});
