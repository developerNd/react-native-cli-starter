import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';
import { getVisibleMeetingActions } from '../lib/meetingActions';

interface ActionItem {
    key: string;
    label: string;
    icon: string;
    iconSet?: 'material' | 'fontawesome';
    color?: string;
    onPress: () => void;
}

interface MeetingActionSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    isCancelled: boolean;
    /** Meeting's end time has already passed — hides actions that only make sense for a meeting that hasn't happened yet. */
    isPast?: boolean;
    hasPhone: boolean;
    hasMeetingLink: boolean;
    onViewDetails: () => void;
    onCall: () => void;
    onWhatsApp: () => void;
    onJoin: () => void;
    onReschedule: () => void;
    onCancel: () => void;
    onReassignHost: () => void;
}

export const MeetingActionSheet = ({
    visible,
    onClose,
    title,
    isCancelled,
    isPast = false,
    hasPhone,
    hasMeetingLink,
    onViewDetails,
    onCall,
    onWhatsApp,
    onJoin,
    onReschedule,
    onCancel,
    onReassignHost,
}: MeetingActionSheetProps) => {
    const run = (fn: () => void) => {
        onClose();
        setTimeout(fn, 200);
    };

    const visibleKeys = getVisibleMeetingActions({ isCancelled, isPast, hasPhone, hasMeetingLink });

    const allItems: Record<string, ActionItem> = {
        details: { key: 'details', label: 'View Details', icon: 'info-outline', onPress: () => run(onViewDetails) },
        join: { key: 'join', label: 'Join Meeting', icon: 'videocam', color: COLORS.primary, onPress: () => run(onJoin) },
        call: { key: 'call', label: 'Call', icon: 'call', onPress: () => run(onCall) },
        whatsapp: { key: 'whatsapp', label: 'WhatsApp', icon: 'whatsapp', iconSet: 'fontawesome', color: '#16a34a', onPress: () => run(onWhatsApp) },
        reassign: { key: 'reassign', label: 'Assign Host', icon: 'swap-horiz', color: COLORS.primary, onPress: () => run(onReassignHost) },
        reschedule: { key: 'reschedule', label: 'Reschedule', icon: 'event-repeat', color: COLORS.primary, onPress: () => run(onReschedule) },
        cancel: { key: 'cancel', label: 'Cancel Meeting', icon: 'event-busy', color: COLORS.danger, onPress: () => run(onCancel) },
    };

    const items: ActionItem[] = visibleKeys.map(key => allItems[key]);

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />
                    {!!title && <Text style={styles.title} numberOfLines={1}>{title}</Text>}

                    {items.map(item => (
                        <TouchableOpacity key={item.key} style={styles.row} onPress={item.onPress}>
                            {item.iconSet === 'fontawesome' ? (
                                <FontAwesome name={item.icon} size={18} color={item.color || COLORS.slate[600]} style={styles.rowIcon} />
                            ) : (
                                <MaterialIcons name={item.icon} size={20} color={item.color || COLORS.slate[600]} style={styles.rowIcon} />
                            )}
                            <Text style={[styles.rowText, item.color === COLORS.danger && { color: COLORS.danger }]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                        <Text style={styles.closeText}>Close</Text>
                    </TouchableOpacity>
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
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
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
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: SPACING.sm,
        paddingHorizontal: SPACING.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.sm,
    },
    rowIcon: {
        width: 28,
    },
    rowText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[800],
    },
    closeBtn: {
        marginTop: SPACING.sm,
        height: 46,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100],
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[600],
    },
});
