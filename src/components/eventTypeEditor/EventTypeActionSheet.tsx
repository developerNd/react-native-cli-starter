import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';
import { EventType } from '../../lib/api';
import { formatEventTypeSubtitle } from '../../lib/eventTypeFormat';
import { useAuth } from '../../contexts/AuthContext';

interface ActionRow {
    key: string;
    label: string;
    icon: string;
    danger?: boolean;
    onPress: () => void;
}

interface EventTypeActionSheetProps {
    visible: boolean;
    eventType: EventType | null;
    onClose: () => void;
    onCopyLink: () => void;
    onViewBookingPage: () => void;
    onEdit: () => void;
    onToggleActive: () => void;
    onDelete: () => void;
}

export const EventTypeActionSheet = ({
    visible,
    eventType,
    onClose,
    onCopyLink,
    onViewBookingPage,
    onEdit,
    onToggleActive,
    onDelete,
}: EventTypeActionSheetProps) => {
    const { user } = useAuth();
    if (!eventType) return null;

    const run = (fn: () => void) => {
        onClose();
        setTimeout(fn, 200);
    };

    const initials = (user?.name || '?').trim().slice(0, 2).toUpperCase();

    const schedulingRows: ActionRow[] = [
        { key: 'copy', label: 'Copy link', icon: 'content-copy', onPress: () => run(onCopyLink) },
        { key: 'view', label: 'View booking page', icon: 'eye-outline', onPress: () => run(onViewBookingPage) },
    ];

    const configureRows: ActionRow[] = [
        { key: 'edit', label: 'Edit event', icon: 'pencil-outline', onPress: () => run(onEdit) },
        {
            key: 'toggle',
            label: eventType.active ? 'Turn off' : 'Turn on',
            icon: eventType.active ? 'toggle-switch-off-outline' : 'toggle-switch-outline',
            onPress: () => run(onToggleActive),
        },
        { key: 'delete', label: 'Delete event', icon: 'trash-can-outline', danger: true, onPress: () => run(onDelete) },
    ];

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />

                    <Text style={styles.title} numberOfLines={1}>{eventType.title}</Text>
                    <Text style={styles.subtitle}>{formatEventTypeSubtitle(eventType)}</Text>

                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>

                    <Text style={styles.sectionLabel}>SCHEDULING</Text>
                    {schedulingRows.map(row => (
                        <TouchableOpacity key={row.key} style={styles.row} onPress={row.onPress}>
                            <MaterialCommunityIcons name={row.icon} size={20} color={COLORS.primary} style={styles.rowIcon} />
                            <Text style={[styles.rowText, { color: COLORS.primary }]}>{row.label}</Text>
                        </TouchableOpacity>
                    ))}

                    <Text style={styles.sectionLabel}>CONFIGURE</Text>
                    {configureRows.map(row => (
                        <TouchableOpacity key={row.key} style={styles.row} onPress={row.onPress}>
                            <MaterialCommunityIcons
                                name={row.icon}
                                size={20}
                                color={row.danger ? COLORS.danger : COLORS.slate[700]}
                                style={styles.rowIcon}
                            />
                            <Text style={[styles.rowText, row.danger && { color: COLORS.danger }]}>{row.label}</Text>
                        </TouchableOpacity>
                    ))}
                </TouchableOpacity>
            </TouchableOpacity>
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
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xl,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.slate[200],
        alignSelf: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[900],
    },
    subtitle: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[500],
        marginTop: 2,
        marginBottom: SPACING.md,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.slate[100],
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    avatarText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
    },
    sectionLabel: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
        letterSpacing: 0.5,
        marginTop: SPACING.md,
        marginBottom: SPACING.xs,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm + 4,
    },
    rowIcon: {
        width: 32,
    },
    rowText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[800],
    },
});
