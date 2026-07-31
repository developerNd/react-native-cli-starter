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
        activeOpacity={0.7}
    >
        <View style={styles.dateColumn}>
            <Text style={styles.dateDay}>{day}</Text>
            <Text style={styles.dateMonth}>{month.toUpperCase()}</Text>
        </View>
        <View style={styles.verticalDivider} />
        <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            <View style={styles.timeRow}>
                <MaterialIcons name="access-time" size={12} color={COLORS.muted} />
                <Text style={styles.timeText}>{timeRange}</Text>
            </View>
        </View>
        <View style={styles.actionIcon}>
            <MaterialIcons name="arrow-forward-ios" size={12} color={COLORS.muted} />
        </View>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    dateColumn: {
        width: 45,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dateMonth: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
        marginTop: -2,
    },
    dateDay: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.slate[800],
    },
    verticalDivider: {
        width: 1,
        height: '60%',
        backgroundColor: '#F1F5F9',
        marginHorizontal: 12,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.slate[800],
        marginBottom: 4,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    timeText: {
        fontSize: 11,
        color: COLORS.muted,
        fontWeight: '600',
    },
    actionIcon: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
});
