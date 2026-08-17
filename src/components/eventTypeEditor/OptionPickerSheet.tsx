import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS } from '../../constants/theme';

export interface PickerOption {
    key: string;
    label: string;
    dotColor?: string;
    icon?: string;
}

interface OptionPickerSheetProps {
    visible: boolean;
    title: string;
    options: PickerOption[];
    selectedKey?: string;
    onSelect: (key: string) => void;
    onClose: () => void;
}

export const OptionPickerSheet = ({ visible, title, options, selectedKey, onSelect, onClose }: OptionPickerSheetProps) => {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />
                    <Text style={styles.title}>{title}</Text>
                    <ScrollView style={styles.list}>
                        {options.map(opt => {
                            const selected = opt.key === selectedKey;
                            return (
                                <TouchableOpacity
                                    key={opt.key}
                                    style={styles.row}
                                    onPress={() => { onSelect(opt.key); onClose(); }}
                                >
                                    {opt.icon && <MaterialCommunityIcons name={opt.icon} size={20} color={COLORS.slate[500]} />}
                                    {opt.dotColor && <View style={[styles.dot, { backgroundColor: opt.dotColor }]} />}
                                    <Text style={styles.rowLabel}>{opt.label}</Text>
                                    {selected && <MaterialCommunityIcons name="check" size={20} color={COLORS.primary} />}
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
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
        maxHeight: '70%',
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
    list: {
        maxHeight: 360,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
    },
    rowLabel: {
        flex: 1,
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
    },
});
