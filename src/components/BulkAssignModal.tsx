import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';
import { AlertType } from './CustomAlert';

interface TeamMember {
    id: string;
    name: string;
    role: string;
    avatar: string;
    leadsCount: number;
}

interface BulkAssignModalProps {
    visible: boolean;
    onClose: () => void;
    onAssign: (memberId: string) => void;
    onAlert: (type: AlertType, title: string, message: string) => void;
}

const TEAM_MEMBERS: TeamMember[] = [
    { id: '1', name: 'Alex Rodriguez', role: 'Senior Sales Rep', avatar: 'AR', leadsCount: 24 },
    { id: '2', name: 'Sarah Thompson', role: 'Sales Manager', avatar: 'ST', leadsCount: 18 },
    { id: '3', name: 'Mike Wilson', role: 'Sales Rep', avatar: 'MW', leadsCount: 31 },
    { id: '4', name: 'Emily Chen', role: 'Sales Rep', avatar: 'EC', leadsCount: 15 },
    { id: '5', name: 'David Park', role: 'Junior Sales Rep', avatar: 'DP', leadsCount: 8 },
];

export const BulkAssignModal = ({ visible, onClose, onAssign, onAlert }: BulkAssignModalProps) => {
    const [selectedMember, setSelectedMember] = useState<string | null>(null);
    const [selectedLeadsCount] = useState(5); // This would come from props in real implementation

    const handleAssign = () => {
        if (!selectedMember) {
            onAlert('error', 'Select Team Member', 'Please select a team member to assign leads');
            return;
        }

        onAssign(selectedMember);
        setSelectedMember(null);
        onClose();
    };

    const getAvatarColor = (index: number) => {
        const colors = [COLORS.primary, COLORS.coral, '#8B5CF6', COLORS.success, '#F59E0B'];
        return colors[index % colors.length];
    };

    const renderTeamMember = (member: TeamMember, index: number) => (
        <TouchableOpacity
            key={member.id}
            style={[
                styles.memberCard,
                selectedMember === member.id && styles.memberCardSelected
            ]}
            onPress={() => setSelectedMember(member.id)}
            activeOpacity={0.7}
        >
            <View style={[styles.avatar, { backgroundColor: getAvatarColor(index) }]}>
                <Text style={styles.avatarText}>{member.avatar}</Text>
            </View>
            <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberRole}>{member.role}</Text>
                <View style={styles.leadsCount}>
                    <MaterialIcons name="people" size={14} color={COLORS.slate[400]} />
                    <Text style={styles.leadsCountText}>{member.leadsCount} active leads</Text>
                </View>
            </View>
            {selectedMember === member.id && (
                <MaterialIcons name="check-circle" size={24} color={COLORS.primary} />
            )}
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <View style={styles.headerIcon}>
                                <MaterialIcons name="group-add" size={24} color="#8B5CF6" />
                            </View>
                            <View>
                                <Text style={styles.headerTitle}>Bulk Assign Leads</Text>
                                <Text style={styles.headerSubtitle}>
                                    {selectedLeadsCount} leads selected
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        <Text style={styles.sectionTitle}>Select Team Member</Text>
                        <Text style={styles.sectionDescription}>
                            Choose a team member to assign the selected leads
                        </Text>

                        <ScrollView
                            style={styles.memberList}
                            showsVerticalScrollIndicator={false}
                        >
                            {TEAM_MEMBERS.map(renderTeamMember)}
                        </ScrollView>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.assignButton, !selectedMember && styles.assignButtonDisabled]}
                            onPress={handleAssign}
                            disabled={!selectedMember}
                        >
                            <MaterialIcons name="person-add" size={20} color={COLORS.white} />
                            <Text style={styles.assignText}>
                                Assign {selectedLeadsCount} Leads
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        maxHeight: '85%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.xl,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: '#8B5CF615',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    headerSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: SPACING.xl,
        flex: 1,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    sectionDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: SPACING.lg,
    },
    memberList: {
        flex: 1,
    },
    memberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.lg,
        backgroundColor: COLORS.background,
        borderRadius: BORDER_RADIUS.xl,
        borderWidth: 2,
        borderColor: 'transparent',
        marginBottom: SPACING.md,
        gap: SPACING.md,
    },
    memberCardSelected: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: BORDER_RADIUS.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: 2,
    },
    memberRole: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    leadsCount: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    leadsCountText: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        fontWeight: FONT_WEIGHTS.medium,
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.xl,
        gap: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    cancelButton: {
        flex: 1,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    cancelText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    assignButton: {
        flex: 2,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: '#8B5CF6',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: SPACING.sm,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    assignButtonDisabled: {
        backgroundColor: COLORS.slate[300],
        shadowOpacity: 0,
    },
    assignText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
});
