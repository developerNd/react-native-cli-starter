import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    Modal,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import AuthHeader from '../../components/AuthHeader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SavedLogin {
    email: string;
    password: string;
    lastUsed: number;
}

const sanitizeError = (raw: string): { title: string; message: string } => {
    const r = raw.toLowerCase();

    if (r.includes('credentials') || r.includes('incorrect') || r.includes('unauthorized') || r.includes('401')) {
        return {
            title: 'Invalid Credentials',
            message: 'The email or password you entered is incorrect. Please check and try again.',
        };
    }
    if (r.includes('network') || r.includes('timeout') || r.includes('econnrefused')) {
        return {
            title: 'Connection Error',
            message: 'Unable to reach the server. Please check your internet connection and try again.',
        };
    }
    return {
        title: 'Sign In Failed',
        message: 'Something went wrong. Please try again.',
    };
};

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
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
            <View style={modal.overlay}>
                <View style={modal.card}>
                    <View style={modal.iconCircle}>
                        <MaterialIcons name="error-outline" size={32} color={COLORS.coral} />
                    </View>
                    <Text style={modal.title}>{title}</Text>
                    <Text style={modal.message}>{message}</Text>
                    <TouchableOpacity style={modal.button} onPress={onDismiss} activeOpacity={0.85}>
                        <Text style={modal.buttonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

export default function LoginScreen() {
    const navigation = useNavigation<any>();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [signing, setSigning] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
    const [errorModal, setErrorModal] = useState({ visible: false, title: '', message: '' });

    const showError = (raw: string) => {
        const { title, message } = sanitizeError(raw);
        setErrorModal({ visible: true, title, message });
    };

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
            console.error(e);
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
            console.error(err);
        }
    };

    const handleLogin = async () => {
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
        } catch (error: any) {
            showError(error?.message || 'Unknown error');
        } finally {
            setSigning(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
            <ErrorModal
                visible={errorModal.visible}
                title={errorModal.title}
                message={errorModal.message}
                onDismiss={() => setErrorModal(p => ({ ...p, visible: false }))}
            />

            <KeyboardAwareScrollView 
                style={{ flex: 1 }} 
                contentContainerStyle={styles.scrollContent} 
                showsVerticalScrollIndicator={false} 
                keyboardShouldPersistTaps="handled"
                enableOnAndroid={true}
                extraScrollHeight={20}
            >
                    <View style={styles.content}>
                        <AuthHeader 
                            title="Welcome Back" 
                            subtitle="Manage your sales pipeline with LeadBajaar" 
                        />

                        <View style={styles.formContainer}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Email Address</Text>
                                <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused, !!fieldErrors.email && styles.inputWrapperError]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter your email"
                                        placeholderTextColor={COLORS.slate[400]}
                                        value={email}
                                        onChangeText={t => {
                                            setEmail(t);
                                            if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: undefined }));
                                        }}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        onFocus={() => setEmailFocused(true)}
                                        onBlur={() => setEmailFocused(false)}
                                    />
                                </View>
                                {!!fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Password</Text>
                                <View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused, !!fieldErrors.password && styles.inputWrapperError]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="••••••••"
                                        placeholderTextColor={COLORS.slate[400]}
                                        value={password}
                                        onChangeText={t => {
                                            setPassword(t);
                                            if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: undefined }));
                                        }}
                                        secureTextEntry={!showPassword}
                                        onFocus={() => setPasswordFocused(true)}
                                        onBlur={() => setPasswordFocused(false)}
                                    />
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                                        <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={20} color={COLORS.slate[400]} />
                                    </TouchableOpacity>
                                </View>
                                {!!fieldErrors.password && <Text style={styles.errorText}>{fieldErrors.password}</Text>}
                            </View>

                            <View style={styles.forgotRow}>
                                <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword' as never)}>
                                    <Text style={styles.forgotText}>Forgot password?</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, signing && styles.primaryButtonDisabled]}
                                onPress={handleLogin}
                                disabled={signing}
                                activeOpacity={0.8}
                            >
                                {signing ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.primaryButtonText}>Sign In</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Signup' as never)}>
                                <Text style={styles.footerLink}>Sign up</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    scrollContent: { flexGrow: 1, justifyContent: 'center' },
    content: {
        paddingHorizontal: 24,
        paddingVertical: 32,
    },
    
    formContainer: {
        gap: 20,
    },
    inputGroup: { gap: 8 },
    inputLabel: { fontSize: 14, fontWeight: '500', color: COLORS.text },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.background,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
    },
    inputWrapperFocused: { borderColor: COLORS.primary, backgroundColor: COLORS.white },
    inputWrapperError: { borderColor: COLORS.danger, backgroundColor: COLORS.white },
    input: { flex: 1, fontSize: 16, color: COLORS.text, height: '100%' },
    errorText: { fontSize: 13, color: COLORS.danger, marginTop: -4 },

    forgotRow: { alignItems: 'flex-end', marginTop: -8 },
    forgotText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },

    primaryButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    primaryButtonDisabled: { opacity: 0.7 },
    primaryButtonText: { fontSize: 16, fontWeight: '600', color: COLORS.white },

    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
    footerText: { fontSize: 15, color: COLORS.textSecondary },
    footerLink: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
});

const modal = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'center', padding: 24 },
    card: { backgroundColor: COLORS.white, borderRadius: 20, padding: 24, alignItems: 'center' },
    iconCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.danger + '15', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
    message: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
    button: { width: '100%', height: 48, backgroundColor: COLORS.primary, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    buttonText: { fontSize: 16, fontWeight: '600', color: COLORS.white },
});
