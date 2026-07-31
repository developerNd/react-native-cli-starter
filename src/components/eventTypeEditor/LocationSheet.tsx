import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventType } from '../../lib/api';

const LOCATIONS: { key: NonNullable<EventType['location']>; label: string; icon: string }[] = [
    { key: 'video', label: 'Video Call', icon: 'video-outline' },
    { key: 'phone', label: 'Phone Call', icon: 'phone-outline' },
    { key: 'in-person', label: 'In-Person', icon: 'map-marker-outline' },
];

interface LocationSheetProps {
    visible: boolean;
    draft: Partial<EventType>;
    onChange: (updates: Partial<EventType>) => void;
    onClose: () => void;
}

export const LocationSheet = ({ visible, draft, onChange, onClose }: LocationSheetProps) => {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />
                    <Text style={styles.title}>Location</Text>

                    {LOCATIONS.map(loc => {
                        const selected = draft.location === loc.key;
                        return (
                            <TouchableOpacity
                                key={loc.key}
                                style={styles.row}
                                onPress={() => onChange({ location: loc.key })}
                            >
                                <MaterialCommunityIcons name={loc.icon} size={20} color={COLORS.slate[600]} style={{ width: 30 }} />
                                <Text style={styles.rowLabel}>{loc.label}</Text>
                                {selected && <MaterialCommunityIcons name="check" size={20} color={COLORS.primary} />}
                            </TouchableOpacity>
                        );
                    })}

                    {draft.location === 'video' && (
                        <TextInput
                            style={styles.input}
                            value={draft.video_platform || ''}
                            onChangeText={video_platform => onChange({ video_platform })}
                            placeholder="Video platform (e.g. Google Meet, Zoom)"
                            placeholderTextColor={COLORS.slate[400]}
                        />
                    )}

                    {draft.location === 'in-person' && (
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={draft.location_details || ''}
                            onChangeText={location_details => onChange({ location_details })}
                            placeholder="Address"
                            placeholderTextColor={COLORS.slate[400]}
                            multiline
                        />
                    )}

                    <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                        <Text style={styles.doneText}>Done</Text>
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
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    rowLabel: {
        flex: 1,
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
    },
    input: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[800],
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        marginTop: SPACING.md,
    },
    textArea: {
        minHeight: 70,
        textAlignVertical: 'top',
    },
    doneBtn: {
        marginTop: SPACING.lg,
        height: 48,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    doneText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
