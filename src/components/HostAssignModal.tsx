import React, { useEffect, useState, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Animated,
    Dimensions,
    Platform
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';
import { getTeamMembers, TeamMember } from '../lib/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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

    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!visible) return;
        setLoading(true);
        getTeamMembers()
            .then(setMembers)
            .finally(() => setLoading(false));
    }, [visible]);

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 220,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleSelect = async (member: TeamMember | null) => {
        try {
            setSaving(true);
            await onSelect(member);
            onClose();
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} disabled={saving} />
            </Animated.View>

            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <View style={styles.headerTitleWrap}>
                            <View style={styles.headerTitleIcon}>
                                <MaterialIcons name="person-add" size={20} color={COLORS.brand} />
                            </View>
                            <Text style={styles.headerTitle}>Assign Host</Text>
                        </View>
                        <TouchableOpacity style={styles.closeBtn} onPress={onClose} disabled={saving}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                {loading ? (
                    <View style={styles.loadingBox}>
                        <ActivityIndicator size="small" color={COLORS.brand} />
                    </View>
                ) : (
                    <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
                        <TouchableOpacity
                            style={styles.memberRow}
                            onPress={() => handleSelect(null)}
                            disabled={saving}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.avatar, { backgroundColor: '#f0f0f0' }]}>
                                <MaterialIcons name="person-off" size={18} color="#757680" />
                            </View>
                            <Text style={styles.memberName}>Unassigned</Text>
                            {!currentHostId && <MaterialIcons name="check" size={20} color={COLORS.brand} />}
                        </TouchableOpacity>

                        {members.map(member => {
                            const isSelected = currentHostId === member.id;
                            return (
                                <TouchableOpacity
                                    key={member.id}
                                    style={styles.memberRow}
                                    onPress={() => handleSelect(member)}
                                    disabled={saving}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.avatar}>
                                        <Text style={styles.avatarText}>{member.name?.charAt(0)?.toUpperCase() || '?'}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.memberName}>{member.name}</Text>
                                        <Text style={styles.memberRole}>{member.role}</Text>
                                    </View>
                                    {isSelected && <MaterialIcons name="check" size={20} color={COLORS.brand} />}
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}

                {saving && (
                    <View style={styles.savingOverlay}>
                        <ActivityIndicator size="large" color={COLORS.brand} />
                    </View>
                )}
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    headerContainer: {
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
    },
    dragHandle: {
        width: 48,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0',
        marginBottom: 16,
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitleWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerTitleIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: COLORS.brandOverlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    loadingBox: {
        paddingVertical: 40,
        alignItems: 'center',
    },
    list: {
        maxHeight: 400,
    },
    listContent: {
        padding: 20,
    },
    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.brandOverlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.brand,
    },
    memberName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    memberRole: {
        fontSize: 13,
        color: '#44464f',
    },
    savingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
});
