import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';
import { AlertType } from './CustomAlert';

interface ImportExportModalProps {
    visible: boolean;
    onClose: () => void;
    mode: 'import' | 'export';
    onAlert: (type: AlertType, title: string, message: string) => void;
}

export const ImportExportModal = ({ visible, onClose, mode, onAlert }: ImportExportModalProps) => {
    const [selectedFormat, setSelectedFormat] = useState<'csv' | 'excel' | null>(null);

    const isImport = mode === 'import';

    const handleAction = () => {
        if (!selectedFormat) {
            onAlert('error', 'Select Format', 'Please select a file format');
            return;
        }

        if (isImport) {
            onAlert('info', 'Import', `Importing leads from ${selectedFormat.toUpperCase()} file...`);
        } else {
            onAlert('info', 'Export', `Exporting leads to ${selectedFormat.toUpperCase()} file...`);
        }

        setSelectedFormat(null);
        onClose();
    };

    const renderFormatOption = (
        format: 'csv' | 'excel',
        icon: string,
        title: string,
        description: string
    ) => (
        <TouchableOpacity
            style={[
                styles.formatOption,
                selectedFormat === format && styles.formatOptionSelected
            ]}
            onPress={() => setSelectedFormat(format)}
            activeOpacity={0.7}
        >
            <View style={[
                styles.formatIcon,
                { backgroundColor: selectedFormat === format ? `${COLORS.primary}15` : COLORS.background }
            ]}>
                <MaterialIcons
                    name={icon}
                    size={32}
                    color={selectedFormat === format ? COLORS.primary : COLORS.slate[400]}
                />
            </View>
            <View style={styles.formatContent}>
                <Text style={styles.formatTitle}>{title}</Text>
                <Text style={styles.formatDescription}>{description}</Text>
            </View>
            {selectedFormat === format && (
                <MaterialIcons name="check-circle" size={24} color={COLORS.primary} />
            )}
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <View style={[
                                styles.headerIcon,
                                { backgroundColor: isImport ? `${COLORS.success}15` : `${COLORS.coral}15` }
                            ]}>
                                <MaterialIcons
                                    name={isImport ? 'upload-file' : 'download'}
                                    size={24}
                                    color={isImport ? COLORS.success : COLORS.coral}
                                />
                            </View>
                            <Text style={styles.headerTitle}>
                                {isImport ? 'Import Leads' : 'Export Leads'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <MaterialIcons name="close" size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        <Text style={styles.sectionTitle}>Select File Format</Text>
                        <Text style={styles.sectionDescription}>
                            {isImport
                                ? 'Choose the format of the file you want to import'
                                : 'Choose the format for your exported leads file'}
                        </Text>

                        <View style={styles.formatOptions}>
                            {renderFormatOption(
                                'csv',
                                'description',
                                'CSV File',
                                'Comma-separated values format'
                            )}
                            {renderFormatOption(
                                'excel',
                                'table-chart',
                                'Excel File',
                                'Microsoft Excel spreadsheet format'
                            )}
                        </View>

                        {isImport && (
                            <View style={styles.infoBox}>
                                <MaterialIcons name="info" size={20} color={COLORS.primary} />
                                <Text style={styles.infoText}>
                                    Make sure your file includes columns: Name, Email, Phone, Company, Source
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, !selectedFormat && styles.actionButtonDisabled]}
                            onPress={handleAction}
                            disabled={!selectedFormat}
                        >
                            <MaterialIcons
                                name={isImport ? 'upload' : 'download'}
                                size={20}
                                color={COLORS.white}
                            />
                            <Text style={styles.actionText}>
                                {isImport ? 'Import' : 'Export'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: BORDER_RADIUS.xxl,
        borderTopRightRadius: BORDER_RADIUS.xxl,
        maxHeight: '75%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.xl,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: SPACING.xl,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    sectionDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xl,
    },
    formatOptions: {
        gap: SPACING.md,
    },
    formatOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.lg,
        backgroundColor: COLORS.background,
        borderRadius: BORDER_RADIUS.xl,
        borderWidth: 2,
        borderColor: 'transparent',
        gap: SPACING.md,
    },
    formatOptionSelected: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    formatIcon: {
        width: 64,
        height: 64,
        borderRadius: BORDER_RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    formatContent: {
        flex: 1,
    },
    formatTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: 4,
    },
    formatDescription: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: SPACING.md,
        backgroundColor: `${COLORS.primary}10`,
        borderRadius: BORDER_RADIUS.lg,
        marginTop: SPACING.lg,
        gap: SPACING.sm,
    },
    infoText: {
        flex: 1,
        fontSize: FONT_SIZES.sm,
        color: COLORS.primary,
        lineHeight: 20,
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.xl,
        gap: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    cancelButton: {
        flex: 1,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    cancelText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    actionButton: {
        flex: 2,
        height: 52,
        borderRadius: BORDER_RADIUS.xl,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: SPACING.sm,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    actionButtonDisabled: {
        backgroundColor: COLORS.slate[300],
        shadowOpacity: 0,
    },
    actionText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
});
