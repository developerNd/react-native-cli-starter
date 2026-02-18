import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING } from '../constants/theme';

interface LeadCardProps {
    name: string;
    source: string;
    value: string;
    status: 'Hot' | 'Warm' | 'Cold' | string;
}

export const LeadCard = ({ name, source, value, status }: LeadCardProps) => {
    const getStatusColors = (status: string) => {
        switch (status) {
            case 'Hot': return { bg: '#FEE2E2', text: COLORS.danger };
            case 'Warm': return { bg: '#FEF3C7', text: COLORS.warning };
            case 'Cold': return { bg: '#E5E7EB', text: COLORS.textSecondary };
            default: return { bg: '#E5E7EB', text: COLORS.textSecondary };
        }
    };

    const colors = getStatusColors(status);

    return (
        <View style={styles.card}>
            <View style={styles.info}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.source}>{source}</Text>
            </View>
            <View style={styles.stats}>
                <Text style={styles.value}>{value}</Text>
                <View style={[styles.badge, { backgroundColor: colors.bg }]}>
                    <Text style={[styles.statusText, { color: colors.text }]}>
                        {status.toUpperCase()}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.lg,
        marginBottom: SPACING.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    source: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    stats: {
        alignItems: 'flex-end',
    },
    value: {
        fontSize: 14,
        fontWeight: '800',
        color: COLORS.success,
        marginBottom: 4,
    },
    badge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: BORDER_RADIUS.sm,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
    },
});
