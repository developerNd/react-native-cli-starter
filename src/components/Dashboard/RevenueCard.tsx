import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../../constants/theme';

interface RevenueCardProps {
    amount: string;
    target: string;
    percentage: number;
    trend: string;
}

export const RevenueCard = ({ amount, target, percentage, trend }: RevenueCardProps) => {
    const navigation = useNavigation<any>();

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={() => navigation.navigate('Analytics')}
        >
            <View style={styles.header}>
                <View>
                    <Text style={styles.label}>MONTHLY REVENUE</Text>
                    <View style={styles.row}>
                        <Text style={styles.value}>{amount}</Text>
                        <View style={styles.trendBadge}>
                            <MaterialIcons name="arrow-upward" size={12} color={COLORS.white} />
                            <Text style={styles.trendText}>{trend}</Text>
                        </View>
                    </View>
                </View>
                <View style={styles.iconBox}>
                    <MaterialIcons name="payments" size={20} color={COLORS.white} />
                </View>
            </View>

            <View style={styles.progressContainer}>
                <View style={styles.progressTextRow}>
                    <Text style={styles.progressLabel}>Target: {target}</Text>
                    <Text style={styles.progressLabel}>{percentage}% Completed</Text>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
                </View>
            </View>

            {/* Decorative Circle */}
            <View style={styles.decorativeCircle} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.primary,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.xl,
        overflow: 'hidden',
        marginBottom: SPACING.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.xl,
    },
    label: {
        fontSize: 10,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.7)',
        letterSpacing: 1,
        marginBottom: SPACING.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: SPACING.sm,
    },
    value: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.white,
    },
    trendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: BORDER_RADIUS.md,
        gap: 2,
    },
    trendText: {
        fontSize: 11,
        fontWeight: '900',
        color: COLORS.white,
    },
    iconBox: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        padding: SPACING.sm,
        borderRadius: BORDER_RADIUS.sm,
    },
    progressContainer: {
        marginTop: SPACING.sm,
    },
    progressTextRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.sm,
    },
    progressLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: 'rgba(255, 255, 255, 0.7)',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: 'rgba(15, 23, 42, 0.2)',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: COLORS.white,
        borderRadius: 4,
        shadowColor: COLORS.white,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
    },
    decorativeCircle: {
        position: 'absolute',
        right: -40,
        bottom: -40,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
});
