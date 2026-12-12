import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    Platform,
    TextInput,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AddNoteModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (noteText: string) => void;
    initialNote?: string;
}

export const AddNoteModal = ({ visible, onClose, onSave, initialNote = '' }: AddNoteModalProps) => {
    const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = React.useRef(new Animated.Value(0)).current;
    const [note, setNote] = useState('');

    useEffect(() => {
        if (visible) {
            setNote(initialNote);
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 220,
                    useNativeDriver: true,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleSave = () => {
        onSave(note);
        setNote('');
        onClose();
    };

    const handleClose = () => {
        onClose();
        setNote('');
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={handleClose} activeOpacity={1} />
            </Animated.View>

            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>Add Note</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.content}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Note Details</Text>
                        <View style={[styles.inputWrapper, styles.textAreaWrapper]}>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Type your note here..."
                                placeholderTextColor="#9ca3af"
                                value={note}
                                onChangeText={setNote}
                                multiline
                                numberOfLines={6}
                                textAlignVertical="top"
                                autoFocus
                            />
                        </View>
                    </View>
                </View>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} activeOpacity={0.7}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.submitBtn, !note.trim() && styles.submitBtnDisabled]} 
                        onPress={handleSave} 
                        activeOpacity={0.85}
                        disabled={!note.trim()}
                    >
                        <Text style={styles.submitBtnText}>Save Note</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    headerContainer: {
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e3e2e6',
    },
    dragHandle: {
        width: 48,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#c5c6d0',
        marginBottom: 16,
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 32,
    },
    inputGroup: {
        gap: 8,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#44464f',
    },
    inputWrapper: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#c5c6d0',
    },
    textAreaWrapper: {
        height: 140,
        padding: 12,
    },
    input: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    textArea: {
        flex: 1,
        paddingTop: 0,
    },
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6',
        gap: 16,
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#c5c6d0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    submitBtn: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 100,
        backgroundColor: '#2e51c9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitBtnDisabled: {
        backgroundColor: '#8193ca',
    },
    submitBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff',
    },
});
