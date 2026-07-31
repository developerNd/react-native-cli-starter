import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

interface EditableTextCardProps {
    label: string;
    value?: string | null;
    placeholder: string;
    onSave: (value: string) => Promise<void>;
}

export const EditableTextCard = ({ label, value, placeholder, onSave }: EditableTextCardProps) => {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(value || '');
    const [saving, setSaving] = useState(false);

    const startEditing = () => {
        setDraft(value || '');
        setEditing(true);
    };

    const handleConfirm = async () => {
        try {
            setSaving(true);
            await onSave(draft.trim());
            setEditing(false);
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.label}>{label}</Text>
                {!editing && (
                    <TouchableOpacity onPress={startEditing} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <MaterialIcons name="edit" size={16} color={COLORS.primary} />
                    </TouchableOpacity>
                )}
            </View>

            {editing ? (
                <>
                    <TextInput
                        style={styles.input}
                        value={draft}
                        onChangeText={setDraft}
                        placeholder={placeholder}
                        placeholderTextColor={COLORS.slate[400]}
                        multiline
                        editable={!saving}
                        autoFocus
                    />
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditing(false)} disabled={saving}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={styles.confirmText}>Confirm</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            ) : (
                <Text style={styles.value}>{value || placeholder}</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    label: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    value: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[600],
        lineHeight: 20,
    },
    input: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[800],
        minHeight: 80,
        textAlignVertical: 'top',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: SPACING.sm,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: SPACING.sm,
        marginTop: SPACING.sm,
    },
    cancelBtn: {
        paddingHorizontal: SPACING.md,
        height: 36,
        borderRadius: BORDER_RADIUS.sm,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
    },
    confirmBtn: {
        paddingHorizontal: SPACING.md,
        height: 36,
        borderRadius: BORDER_RADIUS.sm,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 80,
    },
    confirmText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.white,
    },
});
