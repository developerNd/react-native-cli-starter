import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventTypeQuestion, QuestionType } from '../../lib/api';
import { AnswerTypeSheet, ANSWER_TYPES } from './AnswerTypeSheet';
import { ToggleSwitch } from '../ToggleSwitch';

const CHOICE_TYPES: QuestionType[] = ['radio', 'checkbox', 'dropdown'];
const QUESTION_MAX_LENGTH = 255;

interface QuestionEditSheetProps {
    visible: boolean;
    question: EventTypeQuestion | null;
    index: number;
    onSave: (question: EventTypeQuestion) => void;
    onDelete: () => void;
    onClose: () => void;
}

export const QuestionEditSheet = ({ visible, question, index, onSave, onDelete, onClose }: QuestionEditSheetProps) => {
    const [draft, setDraft] = useState<EventTypeQuestion | null>(question);
    const [answerTypeVisible, setAnswerTypeVisible] = useState(false);
    const [optionDraft, setOptionDraft] = useState('');

    useEffect(() => {
        if (visible) setDraft(question);
    }, [visible, question]);

    if (!draft) return null;

    const locked = !!draft.isLocked;
    const typeLabel = ANSWER_TYPES.find(t => t.value === draft.type)?.label || 'One-line';

    const addOption = () => {
        if (!optionDraft.trim()) return;
        setDraft({ ...draft, options: [...(draft.options || []), optionDraft.trim()] });
        setOptionDraft('');
    };

    const removeOption = (i: number) => {
        setDraft({ ...draft, options: (draft.options || []).filter((_, idx) => idx !== i) });
    };

    const handleConfirm = () => {
        if (!draft.question.trim()) return;
        onSave(draft);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>{draft.isLocked ? draft.question : `Question ${index + 1}`}</Text>
                        <TouchableOpacity onPress={handleConfirm}>
                            <Text style={styles.confirmLink}>Confirm</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.body}>
                        <Text style={styles.sectionLabel}>Question</Text>
                        <TextInput
                            style={styles.questionInput}
                            value={draft.question}
                            onChangeText={q => setDraft({ ...draft, question: q })}
                            placeholder="Type your question"
                            placeholderTextColor={COLORS.slate[400]}
                            multiline
                            maxLength={QUESTION_MAX_LENGTH}
                            editable={!locked}
                        />
                        <Text style={styles.charCount}>{draft.question.length}/{QUESTION_MAX_LENGTH}</Text>

                        <View style={styles.row}>
                            <Text style={styles.rowLabel}>Required</Text>
                            <ToggleSwitch
                                value={draft.required}
                                onValueChange={required => setDraft({ ...draft, required })}
                            />
                        </View>

                        {!locked && (
                            <>
                                <Text style={styles.sectionLabel}>Answer type</Text>
                                <TouchableOpacity style={styles.row} onPress={() => setAnswerTypeVisible(true)}>
                                    <View style={styles.typeValueRow}>
                                        <MaterialCommunityIcons
                                            name={ANSWER_TYPES.find(t => t.value === draft.type)?.icon || 'form-textbox'}
                                            size={20}
                                            color={COLORS.primary}
                                        />
                                        <Text style={styles.typeValueText}>{typeLabel}</Text>
                                    </View>
                                    <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.slate[300]} />
                                </TouchableOpacity>
                            </>
                        )}

                        {CHOICE_TYPES.includes(draft.type) && (
                            <>
                                <Text style={styles.sectionLabel}>Options</Text>
                                <View style={styles.optionsBox}>
                                    {(draft.options || []).map((opt, i) => (
                                        <View key={i} style={styles.optionRow}>
                                            <Text style={styles.optionText}>{opt}</Text>
                                            <TouchableOpacity onPress={() => removeOption(i)}>
                                                <MaterialCommunityIcons name="close" size={16} color={COLORS.slate[400]} />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                    <View style={styles.addOptionRow}>
                                        <TextInput
                                            style={styles.addOptionInput}
                                            value={optionDraft}
                                            onChangeText={setOptionDraft}
                                            placeholder="Add option..."
                                            placeholderTextColor={COLORS.slate[400]}
                                            onSubmitEditing={addOption}
                                        />
                                        <TouchableOpacity onPress={addOption} style={styles.addOptionBtn}>
                                            <MaterialCommunityIcons name="plus" size={18} color={COLORS.primary} />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </>
                        )}
                    </ScrollView>

                    <View style={styles.footer}>
                        {!locked && (
                            <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
                                <Text style={styles.deleteText}>Delete</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
                            <Text style={styles.confirmText}>Confirm</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <AnswerTypeSheet
                visible={answerTypeVisible}
                selected={draft.type}
                onSelect={type => setDraft({ ...draft, type })}
                onClose={() => setAnswerTypeVisible(false)}
            />
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    sheet: {
        flex: 1,
        paddingTop: SPACING.xl,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    topTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    confirmLink: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    body: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    sectionLabel: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: SPACING.lg,
        marginBottom: SPACING.sm,
    },
    questionInput: {
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
        minHeight: 60,
        textAlignVertical: 'top',
    },
    charCount: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[400],
        marginTop: SPACING.xs,
        marginBottom: SPACING.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    rowLabel: {
        fontSize: FONT_SIZES.lg,
        color: COLORS.slate[900],
    },
    typeValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    typeValueText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    optionsBox: {
        gap: 6,
        paddingBottom: SPACING.md,
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.xs,
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    optionText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[700],
    },
    addOptionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    addOptionInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.xs,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.sm,
    },
    addOptionBtn: {
        padding: 6,
    },
    footer: {
        flexDirection: 'row',
        gap: SPACING.sm,
        padding: SPACING.lg,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[100],
    },
    deleteBtn: {
        flex: 1,
        height: 48,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    confirmBtn: {
        flex: 1,
        height: 48,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.white,
    },
});
