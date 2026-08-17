import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    Modal,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface SavedLogin {
    email: string;
    password: string;
    lastUsed: number;
}

const sanitizeError = (raw: string): { title: string; message: string } => {
    const r = raw.toLowerCase();
    if (r.includes('credentials') || r.includes('incorrect') || r.includes('unauthorized') || r.includes('401')) {
        return { title: 'Invalid Credentials', message: 'The email or password you entered is incorrect. Please check and try again.' };
    }
    if (r.includes('network') || r.includes('timeout') || r.includes('econnrefused')) {
        return { title: 'Connection Error', message: 'Unable to reach the server. Please check your internet connection.' };
    }
    return { title: 'Sign In Failed', message: 'Something went wrong. Please try again.' };
};

function ErrorModal({ visible, title, message, onDismiss }: { visible: boolean; title: string; message: string; onDismiss: () => void; }) {
    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
            <View style={modal.overlay}>
                <View style={modal.card}>
                    <View style={modal.iconCircle}>
                        <MaterialIcons name="error-outline" size={32} color={COLORS.error} />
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

    const handleSocialLogin = () => {
        console.log("Social login pressed");
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            <LinearGradient
                colors={['#FEF4F5', '#FFFFFF']}
                style={StyleSheet.absoluteFill}
            />
            
            <TouchableOpacity 
                style={styles.topRightSupport}
                onPress={() => navigation.navigate('ContactSupport' as never)}
                activeOpacity={0.7}
            >
                <MaterialIcons name="help-outline" size={20} color="#6B6F76" />
                <Text style={styles.topRightSupportText}>Support</Text>
            </TouchableOpacity>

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
                bounces={false}
            >
                <View style={styles.topSection}>
                    <View style={styles.headerContainer}>
                        <Text style={styles.topTitle}>
                            <Text style={{ color: COLORS.brand }}>Welcome</Text> Back!
                        </Text>
                        <Text style={styles.topSubtitle}>
                            Login to continue and grow{'\n'}your business with <Text style={{ color: COLORS.brand }}>LeadBajaar</Text>
                        </Text>
                    </View>
                    <Image 
                        source={require('../../assets/images/login_character.png')} 
                        style={styles.heroImage} 
                    />
                </View>

                <View style={styles.formSection}>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.email && styles.inputContainerError]}>
                            <MaterialIcons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email or Phone number"
                                placeholderTextColor="#9ca3af"
                                value={email}
                                onChangeText={t => {
                                    setEmail(t);
                                    if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: undefined }));
                                }}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                textContentType="username"
                                importantForAutofill="yes"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                        </View>
                        {!!fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.password && styles.inputContainerError]}>
                            <MaterialIcons name="lock-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor="#9ca3af"
                                value={password}
                                onChangeText={t => {
                                    setPassword(t);
                                    if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: undefined }));
                                }}
                                secureTextEntry={!showPassword}
                                autoComplete="password"
                                textContentType="password"
                                importantForAutofill="yes"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                        {!!fieldErrors.password && <Text style={styles.errorText}>{fieldErrors.password}</Text>}
                    </View>

                    <View style={styles.forgotPasswordContainer}>
                        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword' as never)}>
                            <Text style={styles.forgotPasswordText}>Forgot Password ?</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, signing && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={signing}
                        activeOpacity={0.9}
                    >
                        {signing ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <View style={styles.loginButtonContent}>
                                <Text style={styles.loginButtonText}>Login</Text>
                                <MaterialIcons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.registerRow}>
                        <Text style={styles.registerText}>Do you have an account ? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Signup' as never)} activeOpacity={0.7}>
                            <Text style={styles.registerLink}>Register</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: 20,
        paddingBottom: 0,
    },
    topSection: {
        width: '100%',
        marginBottom: 4,
    },
    topRightSupport: {
        position: 'absolute',
        top: 16,
        right: 24,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
    },
    topRightSupportText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B6F76',
        marginLeft: 6,
    },
    headerContainer: {
        paddingHorizontal: 28,
        marginTop: 64, 
    },
    topTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: '#2C3440',
        marginBottom: 8,
    },
    topSubtitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#171C24',
        lineHeight: 24,
        marginBottom: 4,
    },
    heroImage: {
        width: width * 0.85,
        height: width * 0.75,
        resizeMode: 'contain',
        alignSelf: 'center',
    },
    formSection: {
        width: '100%',
        paddingHorizontal: 28,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FDFDFD',
        borderRadius: 100, // Pill shape
        height: 60,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    inputContainerError: {
        borderWidth: 1,
        borderColor: COLORS.error,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#171C24',
        paddingVertical: 10,
        fontWeight: '500',
    },
    eyeIcon: {
        padding: 8,
    },
    errorText: {
        position: 'absolute',
        bottom: -18,
        left: 20,
        fontSize: 12,
        color: COLORS.error,
        fontWeight: '500',
    },
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginTop: -4,
        marginBottom: 16,
    },
    forgotPasswordText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.brand,
    },
    loginButton: {
        backgroundColor: COLORS.brand,
        borderRadius: 100,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    registerText: {
        fontSize: 14,
        color: '#6B6F76',
        fontWeight: '500',
    },
    registerLink: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.brand,
    },
});

const modal = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', padding: 24 },
    card: { backgroundColor: '#FDFDFD', borderRadius: 28, padding: 32, alignItems: 'center' },
    iconCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(232, 76, 58, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    title: { fontSize: 20, fontWeight: '800', color: '#171C24', marginBottom: 12, textAlign: 'center' },
    message: { fontSize: 15, color: '#6B6F76', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
    button: { width: '100%', height: 56, backgroundColor: COLORS.brand, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
    buttonText: { fontSize: 16, fontWeight: '700', color: '#ffffff' },
});
