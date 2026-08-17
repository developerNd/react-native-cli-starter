import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
} from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';
import { AlertType } from './CustomAlert';
import { getTeamMembers, TeamMember } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface BulkAssignModalProps {
    visible: boolean;
    onClose: () => void;
    onAssign: (memberId: number) => void;
    onAlert: (type: AlertType, title: string, message: string) => void;
    selectedCount?: number;
    currentAssignees?: number[];
}

export const BulkAssignModal = ({ visible, onClose, onAssign, onAlert, selectedCount = 0, currentAssignees = [] }: BulkAssignModalProps) => {
    const [selectedMember, setSelectedMember] = useState<number | null>(null);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (visible) {
            setSelectedMember(null);
            fetchMembers();
        }
    }, [visible]);

    const fetchMembers = async () => {
        setLoading(true);
        let members: TeamMember[] = [];
        try {
            members = await getTeamMembers();
        } catch (error) {
            console.log('Failed to fetch team members, falling back to local user only');
            // We intentionally swallow the error here so that the current user is still added to the list
        }

        // Ensure the current user is always in the list
        if (user) {
            const isUserInList = members.some(m => m.id === user.id);
            if (!isUserInList) {
                members.unshift({
                    id: Number(user.id),
                    name: (user.name || 'User') + ' (You)',
                    email: user.email || '',
                    role: user.role || 'Agent',
                    status: 'Active'
                });
            } else {
                // Prepend "(You)" to their name if they were already in the list
                const userIndex = members.findIndex(m => m.id === user.id);
                if (userIndex > -1) {
                    members[userIndex].name += ' (You)';
                    // Move to top
                    const [me] = members.splice(userIndex, 1);
                    members.unshift(me);
                }
            }
        }
        
        setTeamMembers(members);
        setLoading(false);
    };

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
        const colors = [COLORS.brand, '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];
        return colors[index % colors.length];
    };

    const getInitials = (name: string) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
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
                <Text style={styles.avatarText}>{getInitials(member.name)}</Text>
            </View>
            <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <Text style={styles.memberRole}>{member.role || 'Sales Rep'}</Text>
                    {currentAssignees.includes(member.id) && (
                        <View style={styles.currentBadge}>
                            <Text style={styles.currentBadgeText}>Current</Text>
                        </View>
                    )}
                </View>
                <View style={styles.leadsCount}>
                    <MaterialIcons name="email" size={14} color={COLORS.slate[400]} />
                    <Text style={styles.leadsCountText} numberOfLines={1}>{member.email}</Text>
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
                                <MaterialIcons name="group-add" size={24} color={COLORS.brand} />
                            </View>
                            <View>
                                <Text style={styles.headerTitle}>Assign Leads</Text>
                                <Text style={styles.headerSubtitle}>Transfer {selectedCount} {selectedCount === 1 ? 'lead' : 'leads'}</Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color="#6b7280" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        <ScrollView
                            style={styles.memberList}
                            showsVerticalScrollIndicator={false}
                        >
                            {loading ? (
                            <View style={styles.emptyState}>
                                <ActivityIndicator size="large" color={COLORS.brand} />
                                <Text style={styles.emptyStateText}>Loading team members...</Text>
                            </View>
                        ) : teamMembers.length === 0 ? (
                            <View style={styles.emptyState}>
                                <MaterialIcons name="person-off" size={48} color="#cbd5e1" style={{ marginBottom: 12 }} />
                                <Text style={styles.emptyStateText}>No team members available.</Text>
                            </View>
                        ) : (
                            teamMembers.map((member, index) => renderTeamMember(member, index))
                        )}
                        </ScrollView>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.7}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.assignButton, !selectedMember && styles.assignButtonDisabled]}
                            onPress={handleAssign}
                            disabled={!selectedMember}
                            activeOpacity={0.8}
                        >
                            <MaterialIcons name="person-add" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
                            <Text style={styles.assignText}>
                                Assign {selectedCount} {selectedCount === 1 ? 'Lead' : 'Leads'}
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
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        maxHeight: '85%',
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    headerIcon: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: '#FEF5F4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0f172a',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 2,
    },
    closeButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 24,
        paddingTop: 16,
        flexShrink: 1,
    },
    memberList: {
        flexGrow: 0,
        maxHeight: 400,
    },
    memberCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: 'transparent',
        marginBottom: 12,
        gap: 16,
    },
    memberCardSelected: {
        borderColor: COLORS.brand,
        backgroundColor: '#FEF5F4',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#ffffff',
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 2,
    },
    memberRole: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '600',
    },
    currentBadge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    currentBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#64748b',
        textTransform: 'uppercase',
    },
    leadsCount: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    leadsCountText: {
        fontSize: 12,
        color: '#94a3b8',
        flex: 1,
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateText: {
        fontSize: 15,
        color: '#94a3b8',
        fontWeight: '500',
    },
    footer: {
        flexDirection: 'row',
        padding: 24,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        gap: 16,
    },
    cancelButton: {
        flex: 1,
        height: 56,
        borderRadius: 100,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748b',
    },
    assignButton: {
        flex: 2,
        height: 56,
        borderRadius: 100,
        backgroundColor: COLORS.brand,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    assignButtonDisabled: {
        backgroundColor: '#cbd5e1',
    },
    assignText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
    },
});
