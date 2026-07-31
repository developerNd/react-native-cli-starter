import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventTypeQuestion } from '../../lib/api';
import { ANSWER_TYPES } from './AnswerTypeSheet';
import { QuestionEditSheet } from './QuestionEditSheet';

const LOCKED_ICONS: Record<string, string> = {
    text: 'account-outline',
    email: 'email-outline',
    phone: 'phone-outline',
};

interface QuestionsSheetProps {
    visible: boolean;
    questions: EventTypeQuestion[];
    onChange: (questions: EventTypeQuestion[]) => void;
    onClose: () => void;
}

export const QuestionsSheet = ({ visible, questions, onChange, onClose }: QuestionsSheetProps) => {
    const [editIndex, setEditIndex] = useState<number | null>(null);

    const lockedQuestions = questions.filter(q => q.isLocked);
    const customQuestions = questions.filter(q => !q.isLocked);

    const openNewQuestion = () => {
        setEditIndex(questions.length);
    };

    const handleSave = (question: EventTypeQuestion) => {
        if (editIndex === null) return;
        const next = [...questions];
        next[editIndex] = question;
        onChange(next);
        setEditIndex(null);
    };

    const handleDelete = () => {
        if (editIndex === null) return;
        onChange(questions.filter((_, i) => i !== editIndex));
        setEditIndex(null);
    };

    const editingQuestion: EventTypeQuestion | null =
        editIndex === null
            ? null
            : questions[editIndex] || { id: `q_${Date.now()}`, question: '', type: 'text', required: false };

    const editingCustomIndex = editIndex === null ? 0 : questions.slice(0, editIndex).filter(q => !q.isLocked).length;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.topRow}>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="chevron-left" size={26} color={COLORS.primary} />
                        </TouchableOpacity>
                        <Text style={styles.topTitle}>Invitee questions</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.saveLink}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.list}>
                        <Text style={[styles.sectionHeader, styles.sectionHeaderFirst]}>INVITEE DETAILS</Text>
                        {lockedQuestions.map(q => (
                            <TouchableOpacity
                                key={q.id}
                                style={styles.lockedCard}
                                onPress={() => setEditIndex(questions.findIndex(x => x.id === q.id))}
                            >
                                <MaterialCommunityIcons
                                    name={LOCKED_ICONS[q.type] || 'form-textbox'}
                                    size={20}
                                    color={COLORS.slate[500]}
                                    style={styles.lockedCardIcon}
                                />
                                <Text style={styles.lockedCardLabel}>{q.question}</Text>
                                <Text style={styles.lockedCardMeta}>{q.required ? 'Required' : 'Optional'}</Text>
                            </TouchableOpacity>
                        ))}

                        <Text style={styles.sectionHeader}>INVITEE QUESTIONS</Text>
                        {customQuestions.map((q, i) => {
                            const typeInfo = ANSWER_TYPES.find(t => t.value === q.type);
                            return (
                                <TouchableOpacity
                                    key={q.id}
                                    style={styles.card}
                                    onPress={() => setEditIndex(questions.findIndex(x => x.id === q.id))}
                                >
                                    <Text style={styles.cardTitle}>Question {i + 1}</Text>
                                    <Text style={styles.cardQuestion} numberOfLines={2}>
                                        {q.question || 'Untitled question'}
                                    </Text>
                                    <Text style={styles.cardMeta}>
                                        {typeInfo?.label || 'One-line'}, {q.required ? 'Required' : 'Optional'}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}

                        {customQuestions.length === 0 && (
                            <Text style={styles.emptyText}>No custom questions yet. Add one to collect extra info from invitees.</Text>
                        )}

                        <TouchableOpacity style={styles.addBtn} onPress={openNewQuestion}>
                            <Text style={styles.addBtnText}>Add new question</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>

            <QuestionEditSheet
                visible={editIndex !== null}
                question={editingQuestion}
                index={editingCustomIndex}
                onSave={handleSave}
                onDelete={handleDelete}
                onClose={() => setEditIndex(null)}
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
    saveLink: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
    sectionHeader: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        letterSpacing: 0.5,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.sm,
    },
    sectionHeaderFirst: {
        paddingTop: 0,
    },
    list: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    lockedCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
        marginBottom: SPACING.sm,
        backgroundColor: COLORS.slate[50],
    },
    lockedCardIcon: {
        marginRight: SPACING.sm,
    },
    lockedCardLabel: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[900],
    },
    lockedCardMeta: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
    },
    card: {
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        padding: SPACING.md,
        marginBottom: SPACING.md,
    },
    cardTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: 4,
    },
    cardQuestion: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[700],
        marginBottom: 6,
        lineHeight: 20,
    },
    cardMeta: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
    },
    emptyText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.slate[400],
        textAlign: 'center',
        paddingVertical: SPACING.xl,
    },
    addBtn: {
        height: 50,
        borderRadius: BORDER_RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.sm,
        marginBottom: SPACING.xxl,
    },
    addBtnText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.primary,
    },
});
