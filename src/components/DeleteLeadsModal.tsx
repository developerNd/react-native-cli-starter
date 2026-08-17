import React, { useRef, useEffect, useState } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
    Platform,
    ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DeleteLeadsModalProps {
    visible: boolean;
    onClose: () => void;
    onDelete: () => Promise<void>;
    count: number;
}

export const DeleteLeadsModal = ({
    visible,
    onClose,
    onDelete,
    count,
}: DeleteLeadsModalProps) => {
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (visible) {
            setIsDeleting(false);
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

    const handleClose = () => {
        if (isDeleting) return;
        onClose();
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onDelete();
        } finally {
            setIsDeleting(false);
            onClose();
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
                <TouchableOpacity style={{ flex: 1 }} onPress={handleClose} activeOpacity={1} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <View style={styles.headerTitleWrap}>
                            <View style={styles.headerTitleIcon}>
                                <MaterialIcons name="delete-forever" size={20} color="#DC2626" />
                            </View>
                            <Text style={styles.headerTitle}>Delete Leads</Text>
                        </View>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.content}>
                    <Text style={styles.message}>
                        Are you sure you want to delete <Text style={styles.highlight}>{count} {count === 1 ? 'lead' : 'leads'}</Text>? This action cannot be undone and will permanently remove them from your LeadBajar account.
                    </Text>

                    <View style={styles.warningBox}>
                        <MaterialIcons name="warning" size={20} color="#B06000" />
                        <Text style={styles.warningText}>All associated data (notes, details, status) will also be deleted.</Text>
                    </View>
                </View>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelButton} onPress={handleClose} activeOpacity={0.7}>
                        <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleDelete}
                        activeOpacity={0.85}
                        disabled={isDeleting}
                    >
                        {isDeleting ? (
                            <ActivityIndicator color="#ffffff" size="small" />
                        ) : (
                            <>
                                <MaterialIcons name="delete" size={20} color="#ffffff" />
                                <Text style={styles.actionText}>Delete {count === 1 ? 'Lead' : 'Leads'}</Text>
                            </>
                        )}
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
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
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
    headerTitleWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerTitleIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FEF2F2', // Light red background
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
        backgroundColor: 'transparent',
    },
    content: {
        padding: 24,
    },
    message: {
        fontSize: 15,
        color: '#44464f',
        lineHeight: 22,
        marginBottom: 20,
    },
    highlight: {
        fontWeight: '700',
        color: '#1b1b1f',
    },
    warningBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FEF7E0',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEEFC3',
        gap: 12,
    },
    warningText: {
        flex: 1,
        fontSize: 13,
        color: '#B06000',
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 16,
        gap: 16,
        borderTopWidth: 1,
        borderTopColor: '#e3e2e6',
    },
    cancelButton: {
        flex: 1,
        height: 48,
        borderRadius: 100,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#c5c6d0',
    },
    cancelText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#44464f',
    },
    actionButton: {
        flex: 1,
        height: 48,
        borderRadius: 100,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#DC2626', // Red color for delete
        gap: 8,
    },
    actionText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#ffffff',
    },
});
