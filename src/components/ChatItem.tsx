import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface ChatItemProps {
    name: string;
    preview: string;
    time: string;
    avatarText: string;
    avatarBg?: string;
}

export const ChatItem = ({ name, preview, time, avatarText, avatarBg }: ChatItemProps) => (
    <View style={styles.container}>
        <View style={[styles.avatar, avatarBg ? { backgroundColor: avatarBg } : {}]}>
            <Text style={[styles.avatarText, avatarBg ? { color: COLORS.success } : {}]}>
                {avatarText}
            </Text>
        </View>
        <View style={styles.info}>
            <View style={styles.topRow}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.time}>{time}</Text>
            </View>
            <Text style={styles.preview} numberOfLines={1}>
                {preview}
            </Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        paddingVertical: SPACING.lg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.lg,
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
    },
    info: {
        flex: 1,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    time: {
        fontSize: 12,
        color: COLORS.muted,
    },
    preview: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
});
