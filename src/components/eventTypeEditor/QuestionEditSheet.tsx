import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated, Dimensions, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { EventTypeQuestion, QuestionType } from '../../lib/api';
import { AnswerTypeSheet, ANSWER_TYPES } from './AnswerTypeSheet';
import { ToggleSwitch } from '../ToggleSwitch';

const CHOICE_TYPES: QuestionType[] = ['radio', 'checkbox', 'dropdown'];
const QUESTION_MAX_LENGTH = 255;
const SCREEN_WIDTH = Dimensions.get('window').width;

interface QuestionEditSheetProps {
    visible: boolean;
    question: EventTypeQuestion | null;
    index: number;
    isNew?: boolean;
    onSave: (question: EventTypeQuestion) => void;
    onDelete: () => void;
    onClose: () => void;
}

export const QuestionEditSheet = ({ visible, question, index, isNew = false, onSave, onDelete, onClose }: QuestionEditSheetProps) => {
    const [draft, setDraft] = useState<EventTypeQuestion | null>(question);
    const [answerTypeVisible, setAnswerTypeVisible] = useState(false);
    const [optionDraft, setOptionDraft] = useState('');

    const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
    const [internalVisible, setInternalVisible] = useState(false);

    useEffect(() => {
        if (visible) {
            setDraft(question);
            slideAnim.setValue(SCREEN_WIDTH);
            setInternalVisible(true);
        } else {
            slideAnim.setValue(SCREEN_WIDTH);
            setInternalVisible(false);
        }
    }, [visible, question]);

    if (!draft) return null;

    const locked = !!draft.isLocked;
    const typeLabel = ANSWER_TYPES.find(t => t.value === draft.type)?.label || 'One-line';

    const onModalShow = () => {
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start();
    };

    const handleClose = () => {
        Animated.timing(slideAnim, {
            toValue: SCREEN_WIDTH,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setInternalVisible(false);
            onClose();
        });
    };

    const addOption = () => {
        if (!optionDraft.trim()) return;
        setDraft({ ...draft, options: [...(draft.options || []), optionDraft.trim()] });
        setOptionDraft('');
    };

    const removeOption = (i: number) => {
        setDraft({ ...draft, options: (draft.options || []).filter((_, idx) => idx !== i) });
    };

    const updateOption = (i: number, val: string) => {
        const newOptions = [...(draft.options || [])];
        newOptions[i] = val;
        setDraft({ ...draft, options: newOptions });
    };

    const handleConfirm = () => {
        if (!draft.question.trim()) return;
        
        Animated.timing(slideAnim, {
            toValue: SCREEN_WIDTH,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setInternalVisible(false);
            onSave(draft);
        });
    };
    
    const handleDelete = () => {
        Animated.timing(slideAnim, {
            toValue: SCREEN_WIDTH,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setInternalVisible(false);
            onDelete();
        });
    };

    const title = draft.isLocked ? draft.question : (isNew ? 'Add Question' : `Edit Question ${index + 1}`);

    return (
        <Modal visible={internalVisible} transparent animationType="none" onRequestClose={handleClose} statusBarTranslucent={true} onShow={onModalShow}>
            <Animated.View style={[styles.fullScreenContainer, { transform: [{ translateX: slideAnim }] }]}>
                <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={{ flex: 1 }}>
                <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                    <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
                    <View style={styles.header}>
                        <TouchableOpacity style={styles.headerBtn} onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.slate[700]} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>{title}</Text>
                        <View style={styles.headerBtn} />
                    </View>

                    <KeyboardAvoidingView 
                        style={{ flex: 1 }} 
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    >
                        <ScrollView style={styles.body} contentContainerStyle={styles.scrollContent}>
                            <View style={styles.card}>
                                <Text style={styles.sectionLabel}>QUESTION LABEL</Text>
                                <TextInput
                                    style={styles.questionInput}
                                    value={draft.question}
                                    onChangeText={q => setDraft({ ...draft, question: q })}
                                    placeholder="Type your question"
                                    placeholderTextColor={COLORS.slate[500]}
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
                                        <Text style={styles.sectionLabel}>QUESTION TYPE</Text>
                                        <TouchableOpacity style={styles.dropdownInput} onPress={() => setAnswerTypeVisible(true)}>
                                            <View style={styles.typeValueRow}>
                                                <MaterialCommunityIcons
                                                    name={ANSWER_TYPES.find(t => t.value === draft.type)?.icon || 'form-textbox'}
                                                    size={20}
                                                    color={COLORS.slate[700]}
                                                />
                                                <Text style={styles.typeValueText}>{typeLabel}</Text>
                                            </View>
                                            <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.slate[500]} />
                                        </TouchableOpacity>
                                    </>
                                )}

                                {CHOICE_TYPES.includes(draft.type) && (
                                    <>
                                        <Text style={styles.sectionLabel}>OPTIONS</Text>
                                        <View style={styles.optionsBox}>
                                            {(draft.options || []).map((opt, i) => (
                                                <View key={i} style={styles.optionRow}>
                                                    <TextInput
                                                        style={styles.optionTextInput}
                                                        value={opt}
                                                        onChangeText={(val) => updateOption(i, val)}
                                                    />
                                                    <TouchableOpacity style={styles.iconBtn} onPress={() => removeOption(i)}>
                                                        <MaterialCommunityIcons name="close" size={18} color={COLORS.slate[500]} />
                                                    </TouchableOpacity>
                                                </View>
                                            ))}
                                            <View style={styles.addOptionRow}>
                                                <TextInput
                                                    style={styles.addOptionInput}
                                                    value={optionDraft}
                                                    onChangeText={setOptionDraft}
                                                    placeholder="Add option..."
                                                    placeholderTextColor={COLORS.slate[500]}
                                                    onSubmitEditing={addOption}
                                                    returnKeyType="done"
                                                />
                                                <TouchableOpacity onPress={addOption} style={styles.addIconBtn}>
                                                    <MaterialCommunityIcons name={optionDraft.trim().length > 0 ? "check" : "plus"} size={20} color={COLORS.brand} />
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </>
                                )}
                            </View>
                            
                            {!locked && !isNew && (
                                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                                    <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.danger} />
                                    <Text style={styles.deleteText}>Delete Question</Text>
                                </TouchableOpacity>
                            )}
                        </ScrollView>
                        
                        <View style={styles.footer}>
                            <TouchableOpacity 
                                style={[styles.submitBtn, !draft.question.trim() && styles.submitBtnDisabled]} 
                                onPress={handleConfirm}
                                disabled={!draft.question.trim()}
                            >
                                <Text style={styles.submitBtnText}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </SafeAreaView>
                </LinearGradient>
            </Animated.View>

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
    fullScreenContainer: {
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.slate[200],
    },
    headerTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    headerBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    body: {
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xxxl,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: SPACING.lg,
    },
    sectionLabel: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.brand,
        letterSpacing: 0.5,
        marginTop: SPACING.lg,
        marginBottom: SPACING.sm,
    },
    questionInput: {
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100], // Increased contrast
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[900],
        minHeight: 60,
        textAlignVertical: 'top',
        fontWeight: '500', // Bolder font
    },
    charCount: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.slate[500],
        marginTop: SPACING.xs,
        marginBottom: SPACING.sm,
        textAlign: 'right',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.md,
        marginTop: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100], // Increased contrast
        paddingHorizontal: SPACING.md,
    },
    rowLabel: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold, // Bolder font
        color: COLORS.slate[900],
    },
    dropdownInput: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: COLORS.slate[100], // Increased contrast
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        height: 50,
    },
    typeValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    typeValueText: {
        fontSize: FONT_SIZES.md,
        fontWeight: '500', // Bolder font
        color: COLORS.slate[900],
    },
    optionsBox: {
        gap: SPACING.sm,
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    optionTextInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: '500', // Bolder font
        color: COLORS.slate[900],
        padding: 0,
    },
    addOptionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    addOptionInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        backgroundColor: COLORS.slate[100], // Increased contrast
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        fontWeight: '500',
    },
    iconBtn: {
        padding: 4,
    },
    addIconBtn: {
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.brandOverlay,
        borderRadius: 18, // Makes it a perfect circle
    },
    deleteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        paddingVertical: 14,
        marginTop: SPACING.xl,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fee2e2',
    },
    deleteText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.danger,
    },
    footer: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xl,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.slate[200],
    },
    submitBtn: {
        backgroundColor: COLORS.brand,
        borderRadius: BORDER_RADIUS.full,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnDisabled: {
        opacity: 0.5,
    },
    submitBtnText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        letterSpacing: 0.5,
    },
});
