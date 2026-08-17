import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS, BORDER_RADIUS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../constants/theme';

interface EditableTextCardProps {
    label: string;
    value?: string | null;
    placeholder: string;
    onSave: (value: string) => Promise<void>;
    readonly?: boolean;
}

export const EditableTextCard = ({ label, value, placeholder, onSave, readonly = false }: EditableTextCardProps) => {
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
                {!editing && !readonly && (
                    <TouchableOpacity
                        onPress={startEditing}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        style={styles.editBtn}
                    >
                        <MaterialIcons name="edit" size={15} color={COLORS.brand} />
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
                        placeholderTextColor={COLORS.slate[300]}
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
                                <Text style={styles.confirmText}>Save</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            ) : (
                <Text style={value ? styles.value : styles.placeholder}>
                    {value || placeholder}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md + 4,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    label: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.brand,
        textTransform: 'uppercase',
        letterSpacing: 0.8,
    },
    editBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.brandOverlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
    value: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text,
        lineHeight: 22,
        fontWeight: FONT_WEIGHTS.medium,
    },
    placeholder: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[400],
        lineHeight: 22,
        fontStyle: 'italic',
    },
    input: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text,
        minHeight: 90,
        textAlignVertical: 'top',
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1.5,
        borderColor: COLORS.brand,
        padding: SPACING.md,
        lineHeight: 22,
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
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cancelText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
    },
    confirmBtn: {
        paddingHorizontal: SPACING.lg,
        height: 36,
        borderRadius: BORDER_RADIUS.sm,
        backgroundColor: COLORS.brand,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 80,
    },
    confirmText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.white,
    },
});
