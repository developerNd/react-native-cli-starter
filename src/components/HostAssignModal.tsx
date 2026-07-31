import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';
import { getTeamMembers, TeamMember } from '../lib/api';

interface HostAssignModalProps {
    visible: boolean;
    currentHostId?: number | null;
    onClose: () => void;
    onSelect: (member: TeamMember | null) => Promise<void>;
}

export const HostAssignModal = ({ visible, currentHostId, onClose, onSelect }: HostAssignModalProps) => {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!visible) return;
        setLoading(true);
        getTeamMembers()
            .then(setMembers)
            .finally(() => setLoading(false));
    }, [visible]);

    const handleSelect = async (member: TeamMember | null) => {
        try {
            setSaving(true);
            await onSelect(member);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Assign Host</Text>
                        <TouchableOpacity onPress={onClose} disabled={saving}>
                            <MaterialIcons name="close" size={22} color={COLORS.slate[500]} />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <View style={styles.loadingBox}>
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        </View>
                    ) : (
                        <ScrollView style={styles.list}>
                            <TouchableOpacity
                                style={styles.memberRow}
                                onPress={() => handleSelect(null)}
                                disabled={saving}
                            >
                                <View style={[styles.avatar, { backgroundColor: COLORS.slate[100] }]}>
                                    <MaterialIcons name="person-off" size={18} color={COLORS.slate[400]} />
                                </View>
                                <Text style={styles.memberName}>Unassigned</Text>
                                {!currentHostId && <MaterialIcons name="check" size={20} color={COLORS.primary} />}
                            </TouchableOpacity>

                            {members.map(member => {
                                const isSelected = currentHostId === member.id;
                                return (
                                    <TouchableOpacity
                                        key={member.id}
                                        style={styles.memberRow}
                                        onPress={() => handleSelect(member)}
                                        disabled={saving}
                                    >
                                        <View style={styles.avatar}>
                                            <Text style={styles.avatarText}>{member.name?.charAt(0)?.toUpperCase() || '?'}</Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.memberName}>{member.name}</Text>
                                            <Text style={styles.memberRole}>{member.role}</Text>
                                        </View>
                                        {isSelected && <MaterialIcons name="check" size={20} color={COLORS.primary} />}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    )}

                    {saving && (
                        <View style={styles.savingOverlay}>
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        padding: SPACING.lg,
        maxHeight: '70%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    loadingBox: {
        paddingVertical: SPACING.xxl,
        alignItems: 'center',
    },
    list: {
        maxHeight: 320,
    },
    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        paddingVertical: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[50],
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    memberName: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[800],
    },
    memberRole: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
    },
    savingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255,255,255,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
