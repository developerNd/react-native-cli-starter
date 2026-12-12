import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect, useRef } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Animated,
    Dimensions,
    Platform,
    ActivityIndicator,
    PermissionsAndroid,
    Alert,
    ScrollView,
} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import DocumentPicker from 'react-native-document-picker';
import Papa from 'papaparse';
import { COLORS } from '../constants/theme';
import { AlertType } from './CustomAlert';
import { importLeads, Lead } from '../lib/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ImportExportModalProps {
    visible: boolean;
    onClose: () => void;
    mode: 'import' | 'export';
    onAlert: (type: AlertType, title: string, message: string) => void;
    dataToExport?: any[];
    onImportSuccess?: () => void;
}

const MAPPABLE_FIELDS = [
    { value: 'skip', label: 'Skip Column' },
    { value: 'name', label: 'Full Name' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'company', label: 'Company' },
    { value: 'city', label: 'City' },
    { value: 'profession', label: 'Profession' },
    { value: 'stage', label: 'Stage' },
    { value: 'status', label: 'Temperature' },
    { value: 'source', label: 'Source' },
    { value: 'deal_value', label: 'Deal Value' },
    { value: 'notes', label: 'Notes' },
];

export const ImportExportModal = ({ visible, onClose, mode, onAlert, dataToExport = [], onImportSuccess }: ImportExportModalProps) => {
    const [selectedFormat, setSelectedFormat] = useState<'csv' | 'excel' | null>(null);
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;
    
    type ImportStep = 'format' | 'mapping' | 'loading' | 'results';
    const [step, setStep] = useState<ImportStep>('format');
    
    // Import states
    const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
    const [csvDataRows, setCsvDataRows] = useState<any[][]>([]);
    const [columnMapping, setColumnMapping] = useState<{ csvHeader: string, leadField: string }[]>([]);
    const [importStats, setImportStats] = useState<{
        totalRows: number;
        successfulRows: number;
        skippedRows: number;
        errors: { row: number; reason: string; field?: string; value?: string }[];
    } | null>(null);

    const isImport = mode === 'import';

    useEffect(() => {
        if (visible) {
            setStep('format');
            setSelectedFormat(null);
            setCsvHeaders([]);
            setCsvDataRows([]);
            setColumnMapping([]);
            setImportStats(null);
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
        if (step === 'loading') return;
        onClose();
        if (step === 'results' && onImportSuccess) {
            onImportSuccess();
        }
    };

    const processExport = async () => {
        // Ask for storage permission on Android (Only needed for Android 12 and below, Android 13+ handles MediaStore natively)
        if (Platform.OS === 'android') {
            try {
                if (Platform.Version < 33) {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                        {
                            title: 'Storage Permission Required',
                            message: 'LeadBajar needs access to your storage to save exported leads.',
                            buttonNeutral: 'Ask Me Later',
                            buttonNegative: 'Cancel',
                            buttonPositive: 'OK',
                        }
                    );
                    
                    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                        onAlert('error', 'Permission Denied', 'Storage permission is required to save the file.');
                        return;
                    }
                }
            } catch (err) {
                console.warn(err);
            }
        }

        setStep('loading');

        setTimeout(async () => {
            try {
                let exportData = '';
                if (dataToExport && dataToExport.length > 0) {
                    const headers = ['Name', 'Email', 'Phone', 'Company', 'Profession', 'City', 'Stage', 'Status', 'Deal Value', 'Notes', 'Created Date'];
                    const rows = dataToExport.map(lead => [
                        `"${lead.name || ''}"`,
                        `"${lead.email || ''}"`,
                        `"${lead.phone || ''}"`,
                        `"${lead.company || ''}"`,
                        `"${lead.profession || ''}"`,
                        `"${lead.city || ''}"`,
                        `"${lead.stage || ''}"`,
                        `"${lead.status || ''}"`,
                        `"${lead.deal_value || ''}"`,
                        `"${(lead.notes || '').replace(/"/g, '""')}"`,
                        `"${lead.created_at ? new Date(lead.created_at).toLocaleDateString() : ''}"`
                    ].join(','));
                    exportData = [headers.join(','), ...rows].join('\n');
                } else {
                    exportData = 'No leads selected for export.';
                }

                const formatName = selectedFormat === 'excel' ? 'Excel (CSV)' : 'CSV';
                const dirs = ReactNativeBlobUtil.fs.dirs;
                const fileName = `LeadBajar_Export_${Date.now()}.csv`;
                
                // Write directly to public Downloads folder on Android
                const path = `${Platform.OS === 'android' ? dirs.DownloadDir : dirs.DocumentDir}/${fileName}`;

                // Write the CSV string to the file
                await ReactNativeBlobUtil.fs.writeFile(path, exportData, 'utf8');

                if (Platform.OS === 'android') {
                    // Force media scanner to index the file so it appears in File Manager immediately
                    try {
                        await ReactNativeBlobUtil.fs.scanFile([{ path, mime: 'text/csv' }]);
                    } catch (scanErr) {
                        console.log('Media scan failed', scanErr);
                    }
                    
                    setStep('results');
                    // Give user option to open
                    Alert.alert(
                        'Export Complete',
                        `File saved to your Downloads folder as ${fileName}.`,
                        [
                            { text: 'Close', style: 'cancel', onPress: handleClose },
                            { 
                                text: 'Open File', 
                                onPress: () => {
                                    ReactNativeBlobUtil.android.actionViewIntent(path, '*/*');
                                    handleClose();
                                } 
                            }
                        ]
                    );
                } else {
                    // iOS Flow
                    const path = `${dirs.DocumentDir}/${fileName}`;
                    await ReactNativeBlobUtil.fs.writeFile(path, exportData, 'utf8');
                    setStep('results');
                    ReactNativeBlobUtil.ios.presentOptionsMenu(path);
                    handleClose();
                }
            } catch (error) {
                console.error('Error saving or opening file:', error);
                onAlert('error', 'Export Failed', 'An error occurred while saving the file.');
                setStep('format');
            }
        }, 500);
    };

    const pickAndParseFile = async () => {
        // Ask for storage permission on Android (Only needed for Android 12 and below)
        if (Platform.OS === 'android') {
            try {
                if (Platform.Version < 33) {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                        {
                            title: 'Storage Permission Required',
                            message: 'LeadBajar needs access to your storage to read imported leads.',
                            buttonNeutral: 'Ask Me Later',
                            buttonNegative: 'Cancel',
                            buttonPositive: 'OK',
                        }
                    );
                    
                    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                        onAlert('error', 'Permission Denied', 'Storage permission is required to read the file.');
                        return;
                    }
                }
            } catch (err) {
                console.warn(err);
            }
        }

        try {
            const res = await DocumentPicker.pickSingle({
                type: [
                    DocumentPicker.types.csv, 
                    DocumentPicker.types.plainText, 
                    DocumentPicker.types.xlsx, 
                    DocumentPicker.types.xls, 
                    DocumentPicker.types.allFiles
                ],
                copyTo: 'cachesDirectory',
            });

            if (!res.fileCopyUri) {
                onAlert('error', 'File Error', 'Could not open the selected file.');
                return;
            }

            setStep('loading');

            // Read file content using the locally cached copy to avoid permission issues
            let fileUri = res.fileCopyUri;
            if (Platform.OS === 'ios') {
                fileUri = fileUri.replace('file://', '');
            } else if (Platform.OS === 'android' && fileUri.startsWith('file://')) {
                 fileUri = fileUri.replace('file://', '');
            }

            let fileContent = '';
            const fileName = res.name?.toLowerCase() || '';
            if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
                const XLSX = require('xlsx');
                const base64 = await ReactNativeBlobUtil.fs.readFile(fileUri, 'base64');
                const workbook = XLSX.read(base64, { type: 'base64' });
                fileContent = XLSX.utils.sheet_to_csv(workbook.Sheets[workbook.SheetNames[0]]);
            } else {
                fileContent = await ReactNativeBlobUtil.fs.readFile(fileUri, 'utf8');
            }

            Papa.parse(fileContent, {
                header: false,
                skipEmptyLines: true,
                complete: (results) => {
                    const rows = results.data as string[][];
                    if (rows.length < 2) {
                        onAlert('error', 'Invalid File', 'CSV file is empty or has no data rows.');
                        setStep('format');
                        return;
                    }

                    const headers = rows[0];
                    const dataRows = rows.slice(1);

                    setCsvHeaders(headers);
                    setCsvDataRows(dataRows);
                    
                    // Initialize mapping
                    const initialMapping = headers.map(header => {
                        const h = header.toLowerCase();
                        let leadField = 'skip';
                        if (h.includes('name')) leadField = 'name';
                        else if (h.includes('mail')) leadField = 'email';
                        else if (h.includes('phone') || h.includes('mobile')) leadField = 'phone';
                        else if (h.includes('company')) leadField = 'company';
                        else if (h.includes('city')) leadField = 'city';
                        else if (h.includes('stage')) leadField = 'stage';
                        else if (h.includes('status') || h.includes('temp')) leadField = 'status';
                        return { csvHeader: header, leadField };
                    });

                    setColumnMapping(initialMapping);
                    setStep('mapping');
                },
                error: (error: any) => {
                    console.error('PapaParse error:', error);
                    onAlert('error', 'Parsing Failed', 'Failed to read CSV file format.');
                    setStep('format');
                }
            });

        } catch (err) {
            if (DocumentPicker.isCancel(err)) {
                // User cancelled, do nothing
                setStep('format'); // Just to be safe
            } else {
                console.error(err);
                onAlert('error', 'Selection Failed', 'Failed to pick or read the file.');
                setStep('format');
            }
        }
    };

    const handleAction = async () => {
        if (!selectedFormat) {
            onAlert('error', 'Select Format', 'Please select a file format');
            return;
        }

        if (!isImport) {
            processExport();
        } else {
            pickAndParseFile();
        }
    };

    const submitImport = async () => {
        setStep('loading');

        try {
            const mappedLeads: Partial<Lead>[] = csvDataRows.map(row => {
                const lead: Partial<Lead> = {
                    stage: 'New',
                    status: 'Warm',
                };

                columnMapping.forEach(mapping => {
                    if (mapping.leadField !== 'skip') {
                        const index = csvHeaders.indexOf(mapping.csvHeader);
                        if (index !== -1) {
                            const value = row[index];
                            if (value) {
                                (lead as any)[mapping.leadField] = value;
                            }
                        }
                    }
                });

                return lead;
            });

            const response = await importLeads({ leads: mappedLeads });

            if (response) {
                setImportStats({
                    totalRows: mappedLeads.length,
                    successfulRows: response.successful || 0,
                    skippedRows: response.skipped || 0,
                    errors: response.errors || [],
                });
                setStep('results');
                if (onImportSuccess) {
                    onImportSuccess();
                }
            } else {
                throw new Error("No response from server");
            }
        } catch (error) {
            console.error('Import upload failed:', error);
            onAlert('error', 'Import Failed', 'Failed to upload leads to server.');
            setStep('mapping');
        }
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
                { backgroundColor: selectedFormat === format ? COLORS.brandOverlay : '#f0f0f0' }
            ]}>
                <MaterialIcons
                    name={icon}
                    size={32}
                    color={selectedFormat === format ? COLORS.brand : '#757680'}
                />
            </View>
            <View style={styles.formatContent}>
                <Text style={styles.formatTitle}>{title}</Text>
                <Text style={styles.formatDescription}>{description}</Text>
            </View>
            {selectedFormat === format && (
                <MaterialIcons name="check-circle" size={24} color={COLORS.brand} />
            )}
        </TouchableOpacity>
    );

    const setMappingField = (header: string, field: string) => {
        setColumnMapping(prev => prev.map(m => m.csvHeader === header ? { ...m, leadField: field } : m));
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
            <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }], height: step === 'mapping' || step === 'results' ? SCREEN_HEIGHT * 0.85 : 'auto' }]}>
                {/* Header (Sticky) */}
                <View style={styles.headerContainer}>
                    <View style={styles.dragHandle} />
                    <View style={styles.headerRow}>
                        <View style={styles.headerTitleWrap}>
                            <View style={[
                                styles.headerTitleIcon,
                                { backgroundColor: isImport ? '#E6F4EA' : '#FCE8E6' }
                            ]}>
                                <MaterialIcons
                                    name={isImport ? 'upload-file' : 'download'}
                                    size={20}
                                    color={isImport ? '#137333' : '#C5221F'}
                                />
                            </View>
                            <Text style={styles.headerTitle}>
                                {isImport ? 'Import Leads' : 'Export Leads'}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                            <MaterialIcons name="close" size={20} color="#44464f" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Content */}
                {step === 'mapping' || step === 'results' ? (
                    <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContentInner}>
                        {step === 'mapping' && (
                            <>
                                <Text style={styles.sectionTitle}>Map Columns</Text>
                                <Text style={styles.sectionDescription}>
                                    Match your CSV columns to LeadBajar fields.
                                </Text>
                                
                                {columnMapping.map((mapping, idx) => (
                                    <View key={idx} style={styles.mappingCard}>
                                        <View style={styles.mappingHeaderRow}>
                                            <Text style={styles.mappingCsvHeader}>CSV Column: {mapping.csvHeader}</Text>
                                            {mapping.leadField !== 'skip' && (
                                                <MaterialIcons name="check-circle" size={16} color="#137333" />
                                            )}
                                        </View>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsContainer}>
                                            {MAPPABLE_FIELDS.map(field => {
                                                const isActive = mapping.leadField === field.value;
                                                return (
                                                    <TouchableOpacity
                                                        key={field.value}
                                                        style={[
                                                            styles.pill,
                                                            isActive && styles.pillActive,
                                                            field.value === 'skip' && isActive && styles.pillSkip
                                                        ]}
                                                        onPress={() => setMappingField(mapping.csvHeader, field.value)}
                                                    >
                                                        <Text style={[
                                                            styles.pillText,
                                                            isActive && styles.pillTextActive
                                                        ]}>
                                                            {field.label}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </ScrollView>
                                    </View>
                                ))}
                            </>
                        )}

                        {step === 'results' && importStats && (
                            <View style={styles.resultsContainer}>
                                <View style={[styles.headerTitleIcon, { backgroundColor: '#E6F4EA', width: 64, height: 64, borderRadius: 32, marginBottom: 16 }]}>
                                    <MaterialIcons name="check" size={32} color="#137333" />
                                </View>
                                <Text style={styles.statusTitle}>Import Complete</Text>
                                
                                <View style={styles.statsRow}>
                                    <View style={styles.statBox}>
                                        <Text style={styles.statLabel}>Total</Text>
                                        <Text style={styles.statValue}>{importStats.totalRows}</Text>
                                    </View>
                                    <View style={[styles.statBox, { backgroundColor: '#E6F4EA', borderColor: '#CEEAD6' }]}>
                                        <Text style={[styles.statLabel, { color: '#137333' }]}>Success</Text>
                                        <Text style={[styles.statValue, { color: '#137333' }]}>{importStats.successfulRows}</Text>
                                    </View>
                                    <View style={[styles.statBox, { backgroundColor: '#FEF7E0', borderColor: '#FEEFC3' }]}>
                                        <Text style={[styles.statLabel, { color: '#B06000' }]}>Skipped</Text>
                                        <Text style={[styles.statValue, { color: '#B06000' }]}>{importStats.skippedRows}</Text>
                                    </View>
                                </View>

                                {importStats.errors.length > 0 && (
                                    <View style={styles.errorsCard}>
                                        <Text style={styles.errorsTitle}>Error Log ({importStats.errors.length})</Text>
                                        {importStats.errors.slice(0, 50).map((err, idx) => (
                                            <View key={idx} style={styles.errorRow}>
                                                <Text style={styles.errorRowText}>Row {err.row}: {err.reason} ({err.field})</Text>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        )}
                    </ScrollView>
                ) : (
                    <View style={styles.content}>
                        {step === 'format' ? (
                            <>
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
                                </View>

                                {isImport && (
                                    <View style={styles.infoBox}>
                                        <MaterialIcons name="info" size={20} color={COLORS.brand} />
                                        <Text style={styles.infoText}>
                                            Make sure your file includes columns like Name, Email, Phone, Company, or Source.
                                        </Text>
                                    </View>
                                )}
                            </>
                        ) : step === 'loading' ? (
                            <View style={styles.statusContainer}>
                                <ActivityIndicator size="large" color={COLORS.brand} style={{ marginBottom: 16 }} />
                                <Text style={styles.statusTitle}>
                                    {isImport ? 'Processing file...' : `Exporting ${selectedFormat?.toUpperCase()}...`}
                                </Text>
                                <Text style={styles.statusSub}>Please wait a moment</Text>
                            </View>
                        ) : (
                            <View style={styles.statusContainer}>
                                <View style={[styles.headerTitleIcon, { backgroundColor: '#E6F4EA', width: 64, height: 64, borderRadius: 32, marginBottom: 16 }]}>
                                    <MaterialIcons name="check" size={32} color="#137333" />
                                </View>
                                <Text style={styles.statusTitle}>
                                    {isImport ? 'Import Successful!' : 'Export Complete!'}
                                </Text>
                                <Text style={styles.statusSub}>
                                    {isImport ? 'Your leads have been added.' : 'Your file is ready to share.'}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Footer */}
                {step === 'format' && (
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={handleClose} activeOpacity={0.7}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, !selectedFormat && styles.actionButtonDisabled]}
                            onPress={handleAction}
                            disabled={!selectedFormat}
                            activeOpacity={0.85}
                        >
                            <MaterialIcons
                                name={isImport ? 'upload' : 'download'}
                                size={20}
                                color="#ffffff"
                            />
                            <Text style={styles.actionText}>
                                {isImport ? 'Select File' : 'Export'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
                {step === 'mapping' && (
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setStep('format')} activeOpacity={0.7}>
                            <Text style={styles.cancelText}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton]}
                            onPress={submitImport}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.actionText}>Import Leads</Text>
                        </TouchableOpacity>
                    </View>
                )}
                {step === 'results' && (
                    <View style={styles.footer}>
                        <TouchableOpacity
                            style={[styles.actionButton, { flex: 1, backgroundColor: COLORS.primary }]}
                            onPress={handleClose}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.actionText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                )}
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
    scrollContent: {
        flex: 1,
    },
    scrollContentInner: {
        padding: 24,
        paddingBottom: 40,
    },
    content: {
        padding: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1b1b1f',
        marginBottom: 4,
    },
    sectionDescription: {
        fontSize: 14,
        color: '#44464f',
        marginBottom: 20,
    },
    formatOptions: {
        gap: 12,
    },
    formatOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        gap: 16,
    },
    formatOptionSelected: {
        borderColor: COLORS.brand,
        backgroundColor: COLORS.brandOverlay,
    },
    formatIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    formatContent: {
        flex: 1,
    },
    formatTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1b1b1f',
        marginBottom: 4,
    },
    formatDescription: {
        fontSize: 13,
        color: '#44464f',
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.brandOverlay,
        borderRadius: 12,
        marginTop: 20,
        gap: 12,
    },
    infoText: {
        fontSize: 13,
        color: '#1b1b1f',
        lineHeight: 18,
        flex: 1,
    },
    statusContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 32,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1b1b1f',
        marginBottom: 8,
    },
    statusSub: {
        fontSize: 14,
        color: '#44464f',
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
        backgroundColor: COLORS.brand,
        gap: 8,
    },
    actionButtonDisabled: {
        backgroundColor: '#e3e2e6',
    },
    actionText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#ffffff',
    },
    
    // Mapping UI Styles
    mappingCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e3e2e6',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    mappingHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    mappingCsvHeader: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1b1b1f',
    },
    pillsContainer: {
        gap: 8,
        paddingRight: 16,
    },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#e3e2e6',
        backgroundColor: '#f8f9fa',
        marginRight: 8,
    },
    pillActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
    },
    pillSkip: {
        backgroundColor: '#757680',
        borderColor: '#757680',
    },
    pillText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#44464f',
    },
    pillTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
    
    // Results UI Styles
    resultsContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    statsRow: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        marginTop: 24,
        marginBottom: 24,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e3e2e6',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        marginHorizontal: 4,
    },
    statLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#757680',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    statValue: {
        fontSize: 24,
        fontWeight: '900',
        color: '#1b1b1f',
    },
    errorsCard: {
        width: '100%',
        backgroundColor: '#FEF5F4',
        borderWidth: 1,
        borderColor: '#F1E4E2',
        borderRadius: 16,
        padding: 16,
    },
    errorsTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#C5221F',
        marginBottom: 8,
    },
    errorRow: {
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#FCE8E5',
    },
    errorRowText: {
        fontSize: 12,
        color: '#ba1a1a',
    }
});
