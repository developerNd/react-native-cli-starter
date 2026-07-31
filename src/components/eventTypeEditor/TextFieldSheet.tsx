import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';

interface TextFieldSheetProps {
    visible: boolean;
    title: string;
    value: string;
    placeholder: string;
    onChangeValue: (value: string) => void;
    onClose: () => void;
}

export const TextFieldSheet = ({ visible, title, value, placeholder, onChangeValue, onClose }: TextFieldSheetProps) => {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.handle} />
                    <Text style={styles.title}>{title}</Text>
                    <TextInput
                        style={styles.input}
                        value={value}
                        onChangeText={onChangeValue}
                        placeholder={placeholder}
                        placeholderTextColor={COLORS.slate[400]}
                        multiline
                        autoFocus
                    />
                    <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
                        <Text style={styles.doneText}>Done</Text>
                    </TouchableOpacity>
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
    input: {
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        minHeight: 100,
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
