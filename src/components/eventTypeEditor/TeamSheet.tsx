import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { getTeamMembers, TeamMember } from '../../lib/api';

interface TeamSheetProps {
    visible: boolean;
    selected: TeamMember[];
    onChange: (members: TeamMember[]) => void;
    onClose: () => void;
}

const initials = (name: string) => name.trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();

export const TeamSheet = ({ visible, selected, onChange, onClose }: TeamSheetProps) => {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!visible) return;
        (async () => {
            setLoading(true);
            setMembers(await getTeamMembers());
            setLoading(false);
        })();
    }, [visible]);

    const toggle = (member: TeamMember) => {
        const isSelected = selected.some(m => m.id === member.id);
        onChange(isSelected ? selected.filter(m => m.id !== member.id) : [...selected, member]);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.overlay}>
                <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.brand} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>Team</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.saveLink}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.helperText}>Anyone selected can be assigned as the host for bookings on this event.</Text>

                    {loading ? (
                        <View style={styles.loader}>
                            <ActivityIndicator size="large" color={COLORS.brand} />
                        </View>
                    ) : (
                        <ScrollView style={styles.list}>
                            {members.map(member => {
                                const isSelected = selected.some(m => m.id === member.id);
                                return (
                                    <TouchableOpacity key={member.id} style={styles.row} onPress={() => toggle(member)}>
                                        <View style={styles.avatar}>
                                            <Text style={styles.avatarText}>{initials(member.name)}</Text>
                                        </View>
                                        <View style={styles.rowInfo}>
                                            <Text style={styles.rowName} numberOfLines={1}>{member.name}</Text>
                                            <Text style={styles.rowMeta} numberOfLines={1}>{member.email} · {member.role}</Text>
                                        </View>
                                        <MaterialCommunityIcons
                                            name={isSelected ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
                                            size={22}
                                            color={isSelected ? COLORS.brand : COLORS.slate[300]}
                                        />
                                    </TouchableOpacity>
                                );
                            })}

                            {members.length === 0 && (
                                <Text style={styles.emptyText}>No team members found. Invite teammates from Settings → Team to assign them here.</Text>
                            )}
                        </ScrollView>
                    )}
                </SafeAreaView>
            </LinearGradient>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
    },
    sheet: {
        flex: 1,
        paddingTop: SPACING.xl,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    topTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    saveLink: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.brand,
    },
    helperText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[600],
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.md,
        lineHeight: 18,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.brandOverlay,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.brand,
    },
    rowInfo: {
        flex: 1,
    },
    rowName: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    rowMeta: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[600],
        marginTop: 2,
    },
    emptyText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[600],
        textAlign: 'center',
        paddingVertical: SPACING.xxxl,
        lineHeight: 20,
    },
});
