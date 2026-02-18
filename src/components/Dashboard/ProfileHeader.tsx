import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

interface ProfileHeaderProps {
    name: string;
    role: string;
    imageUrl: string;
    notificationCount?: number;
}

export const ProfileHeader = ({ name, role, imageUrl, notificationCount = 0 }: ProfileHeaderProps) => {
    const navigation = useNavigation<any>();

    return (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.profileInfo}
                onPress={() => navigation.navigate('Profile')}
            >
                <View style={styles.imageOverlay}>
                    <Image
                        source={{ uri: imageUrl }}
                        style={styles.profileImage}
                    />
                </View>
                <View>
                    <Text style={styles.roleText}>{role.toUpperCase()}</Text>
                    <Text style={styles.nameText}>{name}</Text>
                </View>
            </TouchableOpacity>
            <View style={styles.headerActions}>
                <TouchableOpacity
                    style={styles.headerBtn}
                    onPress={() => navigation.navigate('Search')}
                >
                    <MaterialIcons name="search" size={22} color={COLORS.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.headerBtn}
                    onPress={() => navigation.navigate('Notifications')}
                >
                    <MaterialIcons name="notifications-none" size={22} color={COLORS.textSecondary} />
                    {notificationCount > 0 && <View style={styles.notifDot} />}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    imageOverlay: {
        width: 46,
        height: 46,
        borderRadius: 23,
        padding: 2,
        backgroundColor: COLORS.primary,
        marginRight: SPACING.md,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    profileImage: {
        width: '100%',
        height: '100%',
        borderRadius: 21,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    roleText: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontWeight: '700',
        letterSpacing: 1,
    },
    nameText: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
    },
    headerActions: {
        flexDirection: 'row',
        gap: SPACING.md,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    notifDot: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.coral,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
});
