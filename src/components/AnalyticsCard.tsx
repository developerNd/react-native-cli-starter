import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../constants/theme';

interface AnalyticsCardProps {
    label: string;
    value: string;
    trend: string;
    icon?: string;
}

export const AnalyticsCard = ({ label, value, trend, icon }: AnalyticsCardProps) => (
    <View style={styles.card}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        <View style={styles.trendRow}>
            <MaterialIcons name={icon || "trending-up"} size={16} color={COLORS.success} />
            <Text style={styles.trendText}>{trend} from last month</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.xl,
        marginBottom: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    label: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontWeight: '700',
        marginBottom: SPACING.sm,
    },
    value: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    trendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    trendText: {
        fontSize: 12,
        color: COLORS.success,
        fontWeight: '600',
    },
});
