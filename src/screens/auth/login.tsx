import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SavedLogin {
    email: string;
    password: string;
    lastUsed: number;
}

/** Maps raw/technical error messages to user-friendly ones */
const sanitizeError = (raw: string): { title: string; message: string } => {
    const r = raw.toLowerCase();

    if (r.includes('credentials') || r.includes('incorrect') || r.includes('unauthorized') || r.includes('401')) {
        return {
            title: 'Invalid Credentials',
            message: 'The email or password you entered is incorrect. Please check and try again.',
        };
    }
    if (r.includes('sqlstate') || r.includes('sql') || r.includes('column') || r.includes('database') || r.includes('500')) {
        return {
            title: 'Server Error',
            message: 'Something went wrong on our end. Please try again in a moment.',
        };
    }
    if (r.includes('network') || r.includes('timeout') || r.includes('econnrefused') || r.includes('connection')) {
        return {
            title: 'Connection Error',
            message: 'Unable to reach the server. Please check your internet connection and try again.',
        };
    }
    if (r.includes('cannot connect') || r.includes('http 404') || r.includes('not found')) {
        return {
            title: 'Service Unavailable',
            message: 'The service is currently unreachable. Please try again later.',
        };
    }
    if (r.includes('email') && r.includes('required')) {
        return { title: 'Missing Email', message: 'Please enter your email address.' };
    }
    if (r.includes('password') && r.includes('required')) {
        return { title: 'Missing Password', message: 'Please enter your password.' };
    }
    if (r.includes('validation')) {
        return { title: 'Invalid Input', message: raw };
    }
    // Generic fallback — never show raw SQL or stack traces
    return {
        title: 'Sign In Failed',
        message: 'Something went wrong. Please try again.',
    };
};

// ─── Error Popup Modal ──────────────────────────────────────────────────────
function ErrorModal({
    visible,
    title,
    message,
    onDismiss,
}: {
    visible: boolean;
    title: string;
    message: string;
    onDismiss: () => void;
}) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onDismiss}
        >
            <View style={modal.overlay}>
                <View style={modal.card}>
                    {/* Icon */}
                    <View style={modal.iconCircle}>
                        <MaterialIcons name="error-outline" size={32} color={COLORS.coral} />
                    </View>

                    {/* Title */}
                    <Text style={modal.title}>{title}</Text>

                    {/* Message */}
                    <Text style={modal.message}>{message}</Text>

                    {/* Dismiss */}
                    <TouchableOpacity style={modal.button} onPress={onDismiss} activeOpacity={0.85}>
                        <Text style={modal.buttonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

// ─── Login Screen ───────────────────────────────────────────────────────────
export default function LoginScreen() {
    const navigation = useNavigation<any>();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    // Local button loading — independent of global AuthContext isLoading
    const [signing, setSigning] = useState(false);

    // Field-level errors
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

    // Error popup
    const [errorModal, setErrorModal] = useState<{ visible: boolean; title: string; message: string }>({
        visible: false,
        title: '',
        message: '',
    });

    const showError = (raw: string) => {
        const { title, message } = sanitizeError(raw);
        setErrorModal({ visible: true, title, message });
    };

    const dismissError = () => setErrorModal(p => ({ ...p, visible: false }));

    // ── Saved Logins ──
    const loadSavedLogins = async () => {
        try {
            const data = await AsyncStorage.getItem('saved_logins');
            if (data) {
                const logins: SavedLogin[] = JSON.parse(data);
                if (logins.length > 0) {
                    const last = logins[0];
                    if (!email) setEmail(last.email);
                    if (!password) setPassword(last.password);
                }
            }
        } catch (e) {
            console.error('loadSavedLogins error:', e);
        }
    };

    useFocusEffect(useCallback(() => { loadSavedLogins(); }, []));

    const saveLogin = async (e: string, p: string) => {
        try {
            const data = await AsyncStorage.getItem('saved_logins');
            let list: SavedLogin[] = data ? JSON.parse(data) : [];
            const idx = list.findIndex(l => l.email === e);
            if (idx > -1) {
                list[idx] = { email: e, password: p, lastUsed: Date.now() };
            } else {
                list.push({ email: e, password: p, lastUsed: Date.now() });
            }
            list.sort((a, b) => b.lastUsed - a.lastUsed);
            await AsyncStorage.setItem('saved_logins', JSON.stringify(list));
        } catch (err) {
            console.error('saveLogin error:', err);
        }
    };

    // ── Handle Login ──
    const handleLogin = async () => {
        // Field validation
        const errs: { email?: string; password?: string } = {};
        if (!email.trim()) errs.email = 'Email is required';
        if (!password) errs.password = 'Password is required';
        if (Object.keys(errs).length > 0) {
            setFieldErrors(errs);
            return;
        }
        setFieldErrors({});

        setSigning(true);
        try {
            await login(email, password);
            await saveLogin(email, password);
            // AppNavigator switches to Main automatically on user state change
        } catch (error: any) {
            console.error('[LoginScreen] error:', error?.message);
            showError(error?.message || 'Unknown error');
        } finally {
            setSigning(false);
        }
    };

    // ── Render ──
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Error Modal */}
            <ErrorModal
                visible={errorModal.visible}
                title={errorModal.title}
                message={errorModal.message}
                onDismiss={dismissError}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.content}>

                        {/* ── Icon Header ── */}
                        <View style={styles.illustrationContainer}>
                            <View style={styles.illustrationGradient} />
                            <View style={styles.iconGroup}>
                                <View style={[styles.iconCard, styles.iconCardLeft]}>
                                    <MaterialIcons name="insights" size={24} color={COLORS.coral} />
                                </View>
                                <View style={[styles.iconCard, styles.iconCardCenter]}>
                                    <MaterialIcons name="hub" size={32} color={COLORS.white} />
                                </View>
                                <View style={[styles.iconCard, styles.iconCardRight]}>
                                    <MaterialIcons name="chat" size={24} color={COLORS.coral} />
                                </View>
                            </View>
                        </View>

                        {/* ── Title ── */}
                        <View style={styles.titleSection}>
                            <Text style={styles.brandName}>LeadBajaar</Text>
                            <Text style={styles.subtitle}>
                                Unified platform for sales, leads & analytics
                            </Text>
                        </View>

                        {/* ── Form ── */}
                        <View style={styles.formContainer}>

                            {/* Email */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, !!fieldErrors.email && styles.inputLabelError]}>
                                    CORPORATE EMAIL
                                </Text>
                                <View style={[
                                    styles.inputWrapper,
                                    emailFocused && styles.inputWrapperFocused,
                                    !!fieldErrors.email && styles.inputWrapperError,
                                ]}>
                                    <MaterialIcons
                                        name="alternate-email"
                                        size={18}
                                        color={fieldErrors.email ? COLORS.coral : emailFocused ? COLORS.primary : COLORS.slate[400]}
                                    />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="jane@company.com"
                                        placeholderTextColor={COLORS.slate[300]}
                                        value={email}
                                        onChangeText={t => {
                                            setEmail(t);
                                            if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: undefined }));
                                        }}
                                        keyboardType="default"
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        textContentType="emailAddress"
                                        onFocus={() => setEmailFocused(true)}
                                        onBlur={() => setEmailFocused(false)}
                                        cursorColor={COLORS.primary}
                                        selectionColor={COLORS.primary}
                                        editable={!signing}
                                    />
                                </View>
                                {!!fieldErrors.email && (
                                    <Text style={styles.fieldErrorText}>
                                        ⚠ {fieldErrors.email}
                                    </Text>
                                )}
                            </View>

                            {/* Password */}
                            <View style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, !!fieldErrors.password && styles.inputLabelError]}>
                                    SECURE PASSWORD
                                </Text>
                                <View style={[
                                    styles.inputWrapper,
                                    passwordFocused && styles.inputWrapperFocused,
                                    !!fieldErrors.password && styles.inputWrapperError,
                                ]}>
                                    <MaterialIcons
                                        name="lock"
                                        size={18}
                                        color={fieldErrors.password ? COLORS.coral : passwordFocused ? COLORS.primary : COLORS.slate[400]}
                                    />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="••••••••"
                                        placeholderTextColor={COLORS.slate[300]}
                                        value={password}
                                        onChangeText={t => {
                                            setPassword(t);
                                            if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: undefined }));
                                        }}
                                        secureTextEntry={!showPassword}
                                        onFocus={() => setPasswordFocused(true)}
                                        onBlur={() => setPasswordFocused(false)}
                                        cursorColor={COLORS.primary}
                                        selectionColor={COLORS.primary}
                                        editable={!signing}
                                    />
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                        <MaterialIcons
                                            name={showPassword ? 'visibility' : 'visibility-off'}
                                            size={18}
                                            color={COLORS.slate[300]}
                                        />
                                    </TouchableOpacity>
                                </View>
                                {!!fieldErrors.password && (
                                    <Text style={styles.fieldErrorText}>
                                        ⚠ {fieldErrors.password}
                                    </Text>
                                )}
                            </View>

                            {/* Forgot Password */}
                            <TouchableOpacity style={styles.forgotPassword}>
                                <Text style={styles.forgotPasswordText}>Recovery password?</Text>
                            </TouchableOpacity>

                            {/* Sign In Button — with inline spinner */}
                            <TouchableOpacity
                                style={[styles.loginButton, signing && styles.loginButtonLoading]}
                                onPress={handleLogin}
                                disabled={signing}
                                activeOpacity={0.8}
                            >
                                {signing ? (
                                    <View style={styles.signingRow}>
                                        <ActivityIndicator size="small" color="#fff" />
                                        <Text style={styles.loginButtonText}>Signing in…</Text>
                                    </View>
                                ) : (
                                    <View style={styles.signingRow}>
                                        <Text style={styles.loginButtonText}>Sign In</Text>
                                        <MaterialIcons name="arrow-forward-ios" size={16} color="white" />
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* ── Divider ── */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>EXTERNAL ACCESS</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* ── Google ── */}
                        <TouchableOpacity style={styles.googleButton} activeOpacity={0.7}>
                            <View style={styles.googleIconContainer}>
                                <Text style={styles.googleIcon}>G</Text>
                            </View>
                            <Text style={styles.googleButtonText}>Continue with Google</Text>
                        </TouchableOpacity>

                        {/* ── Sign Up ── */}
                        <View style={styles.signupContainer}>
                            <Text style={styles.signupText}>New to LeadBajaar? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Signup' as never)}>
                                <Text style={styles.signupLink}>Join Now</Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// ─── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.primary },
    keyboardView: { flex: 1, backgroundColor: COLORS.background },
    scrollContent: { flexGrow: 1 },
    content: {
        flex: 1,
        paddingHorizontal: 28,
        paddingTop: 16,
        paddingBottom: 20,
        justifyContent: 'space-between',
    },

    // Header
    illustrationContainer: {
        position: 'relative',
        width: '100%',
        alignItems: 'center',
        paddingVertical: 12,
    },
    illustrationGradient: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: 'rgba(255, 82, 82, 0.05)',
        top: 0,
    },
    iconGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: -10,
    },
    iconCard: {
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    iconCardLeft: {
        width: 52, height: 52,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '-6deg' }],
        zIndex: 20,
    },
    iconCardCenter: {
        width: 64, height: 64,
        backgroundColor: COLORS.primary,
        transform: [{ scale: 1.1 }],
        zIndex: 30,
        borderRadius: 22,
    },
    iconCardRight: {
        width: 52, height: 52,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '6deg' }],
        zIndex: 20,
    },

    // Title
    titleSection: { alignItems: 'center', marginTop: 8 },
    brandName: {
        fontSize: 28, fontWeight: '800',
        color: COLORS.primary,
        marginBottom: 6, letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14, fontWeight: '500',
        color: COLORS.slate[500],
        textAlign: 'center', lineHeight: 20,
    },

    // Form
    formContainer: { marginTop: 8 },
    inputGroup: { marginBottom: 16 },
    inputLabel: {
        fontSize: 9, fontWeight: '700',
        color: `${COLORS.primary}99`,
        letterSpacing: 1.2, marginBottom: 5, marginLeft: 14,
    },
    inputLabelError: { color: COLORS.coral },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 52,
        gap: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    inputWrapperError: {
        borderColor: COLORS.coral,
        shadowColor: COLORS.coral,
        shadowOpacity: 0.10,
    },
    input: {
        flex: 1, fontSize: 15,
        color: COLORS.primary,
        height: 52, lineHeight: 20, paddingVertical: 0,
    },
    fieldErrorText: {
        fontSize: 11, fontWeight: '600',
        color: COLORS.coral,
        marginTop: 5, marginLeft: 14,
    },

    // Forgot
    forgotPassword: { alignSelf: 'flex-end', marginBottom: 16, paddingRight: 6 },
    forgotPasswordText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },

    // Button
    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.coral,
        borderRadius: 20,
        height: 52,
        shadowColor: COLORS.coral,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    loginButtonLoading: { opacity: 0.8 },
    signingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    loginButtonText: { fontSize: 17, fontWeight: '700', color: COLORS.white },

    // Divider
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 14 },
    dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.slate[200] },
    dividerText: {
        fontSize: 9, fontWeight: '700',
        color: COLORS.slate[400], letterSpacing: 1.8,
    },

    // Google
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 20,
        height: 52,
        gap: 10,
        borderWidth: 1,
        borderColor: COLORS.slate[100],
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
    },
    googleIconContainer: {
        width: 22, height: 22, borderRadius: 11,
        backgroundColor: '#4285F4',
        alignItems: 'center', justifyContent: 'center',
    },
    googleIcon: { fontSize: 14, fontWeight: '700', color: COLORS.white },
    googleButtonText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },

    // Sign up
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    signupText: { fontSize: 13, fontWeight: '500', color: COLORS.slate[500] },
    signupLink: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
});

// ─── Modal Styles ────────────────────────────────────────────────────────────
const modal = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(26, 35, 126, 0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    card: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 28,
        paddingHorizontal: 28,
        paddingTop: 36,
        paddingBottom: 28,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.18,
        shadowRadius: 40,
        elevation: 20,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.coralLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.primary,
        marginBottom: 10,
        textAlign: 'center',
        letterSpacing: -0.3,
    },
    message: {
        fontSize: 14,
        fontWeight: '400',
        color: COLORS.slate[500],
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 28,
    },
    button: {
        width: '100%',
        height: 50,
        backgroundColor: COLORS.coral,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: COLORS.coral,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
});
