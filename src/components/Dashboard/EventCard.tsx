import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../../constants/theme';

interface EventCardProps {
    title: string;
    month: string;
    day: string;
    timeRange: string;
    onPress: () => void;
}

export const EventCard = ({ title, month, day, timeRange, onPress }: EventCardProps) => (
    <TouchableOpacity
        style={styles.container}
        onPress={onPress}
    >
        <View style={styles.dateBox}>
            <Text style={styles.dateMonth}>{month.toUpperCase()}</Text>
            <Text style={styles.dateDay}>{day}</Text>
        </View>
        <View style={styles.info}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.timeRow}>
                <MaterialIcons name="schedule" size={12} color={COLORS.primary} />
                <Text style={styles.timeText}>{timeRange}</Text>
            </View>
        </View>
        <MaterialIcons name="chevron-right" size={24} color="#94A3B8" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        gap: SPACING.lg,
    },
    dateBox: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(79, 70, 229, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateMonth: {
        fontSize: 9,
        fontWeight: '900',
        color: COLORS.primary,
    },
    dateDay: {
        fontSize: 18,
        fontWeight: '900',
        color: COLORS.text,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    timeText: {
        fontSize: 11,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
});
