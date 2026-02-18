import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

interface QuickActionProps {
    name: string;
    icon: string;
    onPress: () => void;
    isPrimary?: boolean;
}

export const QuickAction = ({ name, icon, onPress, isPrimary }: QuickActionProps) => (
    <View style={styles.container}>
        <TouchableOpacity
            style={[styles.btn, isPrimary && styles.btnPrimary]}
            onPress={onPress}
        >
            <MaterialIcons
                name={icon as any}
                size={24}
                color={isPrimary ? COLORS.white : COLORS.primary}
            />
        </TouchableOpacity>
        <Text style={styles.text}>{name}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginRight: 20,
        minWidth: 70,
    },
    btn: {
        width: 56,
        height: 56,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,

    },
    btnPrimary: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOpacity: 0.3,
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
        color: '#475569',
    },
});
