import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

interface SectionHeaderProps {
    title: string;
    rightElement?: React.ReactNode;
}

export const SectionHeader = ({ title, rightElement }: SectionHeaderProps) => (
    <View style={styles.container}>
        <View style={styles.left}>
            <Text style={styles.title}>{title}</Text>
            {!rightElement && <View style={styles.line} />}
        </View>
        {rightElement}
    </View>
);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
        gap: SPACING.md,
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: SPACING.md,
    },
    title: {
        fontSize: 12,
        fontWeight: '900',
        color: COLORS.muted,
        letterSpacing: 1.5,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
});
