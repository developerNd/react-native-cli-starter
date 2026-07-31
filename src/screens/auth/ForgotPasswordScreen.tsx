import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import AuthHeader from '../../components/AuthHeader';

export default function ForgotPasswordScreen() {
    const navigation = useNavigation<any>();
    const { forgotPassword } = useAuth();

    const [email, setEmail] = useState('');
    const [emailFocused, setEmailFocused] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const handleReset = async () => {
        if (!email.trim()) {
            setApiError('Please enter your email address');
            return;
        }

        setIsSubmitting(true);
        setApiError(null);
        try {
            await forgotPassword(email);
            setIsSuccess(true);
        } catch (error: any) {
            setApiError(error.message || 'Failed to send reset link.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>
            <KeyboardAwareScrollView 
                style={{ flex: 1 }} 
                contentContainerStyle={styles.scrollContent} 
                showsVerticalScrollIndicator={false} 
                keyboardShouldPersistTaps="handled"
                enableOnAndroid={true}
                extraScrollHeight={20}
            >
                    <View style={styles.content}>
                        {!isSuccess ? (
                            <>
                                <AuthHeader
                                    title="Reset Password"
                                    subtitle="Enter your email address and we'll send you a link to reset your password."
                                />

                                <View style={styles.formContainer}>
                                    {apiError && (
                                        <View style={styles.errorBox}>
                                            <MaterialIcons name="error-outline" size={20} color="#ef4444" />
                                            <Text style={styles.errorText}>{apiError}</Text>
                                        </View>
                                    )}

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.inputLabel}>Email Address</Text>
                                        <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused]}>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="jane@company.com"
                                                placeholderTextColor={COLORS.slate[400]}
                                                value={email}
                                                onChangeText={setEmail}
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                onFocus={() => setEmailFocused(true)}
                                                onBlur={() => setEmailFocused(false)}
                                            />
                                        </View>
                                    </View>

                                    <TouchableOpacity
                                        style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
                                        disabled={isSubmitting}
                                        onPress={handleReset}
                                        activeOpacity={0.8}
                                    >
                                        {isSubmitting ? (
                                            <ActivityIndicator color="white" />
                                        ) : (
                                            <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </>
                        ) : (
                            <View style={styles.successContainer}>
                                <View style={styles.successIconBox}>
                                    <MaterialIcons name="mark-email-read" size={48} color={COLORS.primary} />
                                </View>
                                <Text style={styles.successTitle}>Check your email</Text>
                                <Text style={styles.successSubtitle}>
                                    We've sent a password reset link to <Text style={styles.boldText}>{email}</Text>.
                                </Text>
                                <Text style={styles.successInstructions}>
                                    Please click the link in that email to choose a new password. If you don't see it, check your spam folder.
                                </Text>

                                <TouchableOpacity
                                    style={[styles.primaryButton, { width: '100%', marginTop: 24 }]}
                                    onPress={() => navigation.navigate('Login')}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.primaryButtonText}>Back to Login</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    scrollContent: { flexGrow: 1, justifyContent: 'center' },
    
    header: { paddingHorizontal: 16, paddingTop: 16, position: 'absolute', top: 0, left: 0, zIndex: 10 },
    backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 20, backgroundColor: COLORS.background },

    content: { paddingHorizontal: 24, paddingVertical: 24 },

    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fecaca',
        borderRadius: 12,
        padding: 12,
        gap: 8,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
    },

    formContainer: { gap: 20 },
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
    input: { flex: 1, fontSize: 16, color: COLORS.text, height: '100%' },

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

    // Success State Styles
    successContainer: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    successIconBox: {
        width: 96,
        height: 96,
        backgroundColor: COLORS.background,
        borderRadius: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    successTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 12,
        textAlign: 'center',
        letterSpacing: -0.5,
    },
    successSubtitle: {
        fontSize: 16,
        color: COLORS.text,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 16,
    },
    successInstructions: {
        fontSize: 14,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 16,
    },
    boldText: {
        fontWeight: '700',
        color: COLORS.primary,
    },
});
