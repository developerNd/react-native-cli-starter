import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface ScreenHeaderProps {
    title: string;
    showBack?: boolean;
    onBackPress?: () => void;
    rightElement?: React.ReactNode;
    transparent?: boolean;
}

export const ScreenHeader = ({ title, showBack, onBackPress, rightElement, transparent }: ScreenHeaderProps) => {
    const navigation = useNavigation();

    return (
        <View style={[styles.header, transparent && { backgroundColor: 'transparent' }]}>
            <View style={styles.leftContainer}>
                {showBack && (
                    <TouchableOpacity
                        onPress={() => {
                            if (onBackPress) {
                                onBackPress();
                            } else {
                                navigation.goBack();
                            }
                        }}
                        style={styles.backBtn}
                    >
                        <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                )}
            </View>
            <View style={styles.centerContainer}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
            </View>
            <View style={styles.rightContainer}>
                {rightElement}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: SPACING.xl,
        backgroundColor: COLORS.white,
    },
    leftContainer: {
        width: 40,
        alignItems: 'flex-start',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.md,
    },
    title: {
        fontSize: 24,
        fontWeight: '600',
        color: COLORS.text,
    },
    rightContainer: {
        minWidth: 40,
        alignItems: 'flex-end',
    },
});
