import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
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
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function ForgotPasswordScreen() {
    const navigation = useNavigation<any>();
    const { forgotPassword } = useAuth();

    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ email?: string }>({});

    const handleReset = async () => {
        if (!email.trim()) {
            setFieldErrors({ email: 'Email or Phone number is required' });
            return;
        }
        setFieldErrors({});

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
        <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            
            <LinearGradient
                colors={['#FEF4F5', '#FFFFFF']}
                style={StyleSheet.absoluteFill}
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
                    <Text style={styles.formTitle}>
                        <Text style={{ color: COLORS.brand }}>Reset</Text> Password
                    </Text>
                    <Text style={styles.formSubtitle}>
                        No worries! Enter your email or phone number and we'll send you a link to <Text style={{ color: COLORS.brand }}>reset your password.</Text>
                    </Text>

                    <Image 
                        source={require('../../assets/images/reset_password_character.png')} 
                        style={styles.heroImage} 
                    />
                </View>

                <View style={styles.formSection}>
                    {!isSuccess ? (
                        <>
                            {apiError && (
                                <View style={styles.errorBox}>
                                    <MaterialIcons name="error-outline" size={20} color="#ef4444" />
                                    <Text style={styles.errorText}>{apiError}</Text>
                                </View>
                            )}

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Email or Phone number</Text>
                                <View style={[styles.inputContainer, !!fieldErrors.email && styles.inputContainerError]}>
                                    <MaterialIcons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter your email or phone number"
                                        placeholderTextColor="#9ca3af"
                                        value={email}
                                        onChangeText={t => {
                                            setEmail(t);
                                            setApiError(null);
                                            if (fieldErrors.email) setFieldErrors({});
                                        }}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>
                                {!!fieldErrors.email && <Text style={styles.fieldErrorText}>{fieldErrors.email}</Text>}
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
                                disabled={isSubmitting}
                                onPress={handleReset}
                                activeOpacity={0.9}
                            >
                                {isSubmitting ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <View style={styles.primaryButtonContent}>
                                        <Text style={styles.primaryButtonText}>Send Reset Link</Text>
                                        <MaterialIcons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
                                    </View>
                                )}
                            </TouchableOpacity>
                            
                            <View style={styles.dividerRow}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>or</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            <View style={styles.backButtonContainer}>
                                <TouchableOpacity 
                                    style={styles.backPillButton} 
                                    onPress={() => navigation.navigate('Login')}
                                    activeOpacity={0.7}
                                >
                                    <MaterialIcons name="arrow-back" size={20} color="#171C24" style={{ marginRight: 8 }} />
                                    <Text style={styles.backPillText}>Back to Login</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.supportContainer}>
                                <Text style={styles.supportText}>Need help? </Text>
                                <TouchableOpacity onPress={() => navigation.navigate('ContactSupport')}>
                                    <Text style={styles.supportLink}>Contact Support</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    ) : (
                        <View style={styles.successContainer}>
                            <View style={styles.successIconBox}>
                                <MaterialIcons name="mark-email-read" size={48} color={COLORS.brand} />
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
                                <View style={styles.primaryButtonContent}>
                                    <MaterialIcons name="arrow-back" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                                    <Text style={styles.primaryButtonText}>Back to Login</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    )}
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
        paddingTop: 40,
        paddingBottom: 20,
    },
    topSection: {
        width: '100%',
        paddingHorizontal: 28,
        alignItems: 'center',
        marginTop: 40,
    },
    formTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: '#2C3440',
        marginBottom: 8,
        alignSelf: 'flex-start',
    },
    formSubtitle: {
        fontSize: 15,
        color: '#4B5563',
        lineHeight: 22,
        fontWeight: '500',
        marginBottom: 4,
        alignSelf: 'flex-start',
    },
    heroImage: {
        width: width * 0.85,
        height: width * 0.75,
        resizeMode: 'contain',
        marginTop: 4,
        marginBottom: 8,
    },
    formSection: {
        width: '100%',
        paddingHorizontal: 28,
        paddingTop: 4,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fecaca',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        gap: 8,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#171C24',
        marginBottom: 12,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FDFDFD',
        borderRadius: 100,
        height: 56,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    inputContainerError: {
        borderWidth: 1,
        borderColor: COLORS.error,
    },
    fieldErrorText: {
        position: 'absolute',
        bottom: -18,
        left: 16,
        fontSize: 12,
        color: COLORS.error,
        fontWeight: '500',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#171C24',
        height: '100%',
    },
    primaryButton: {
        backgroundColor: COLORS.brand, // Deep red from mockup
        borderRadius: 100,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonDisabled: {
        opacity: 0.7,
    },
    primaryButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 16,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e5e7eb',
    },
    dividerText: {
        marginHorizontal: 16,
        fontSize: 13,
        color: '#6B6F76',
        fontWeight: '500',
    },
    backButtonContainer: {
        alignItems: 'center',
        marginBottom: 16,
    },
    backPillButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FDFDFD',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    backPillText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#171C24',
    },
    supportContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    supportText: {
        fontSize: 14,
        color: '#6B6F76',
        fontWeight: '500',
    },
    supportLink: {
        fontWeight: '700',
        color: COLORS.brand,
    },
    
    // Success State Styles
    successContainer: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    successIconBox: {
        width: 80,
        height: 80,
        backgroundColor: 'rgba(220, 38, 38, 0.1)',
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#171C24',
        marginBottom: 12,
        textAlign: 'center',
    },
    successSubtitle: {
        fontSize: 15,
        color: '#6B6F76',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 16,
    },
    successInstructions: {
        fontSize: 14,
        color: '#6B6F76',
        textAlign: 'center',
        lineHeight: 22,
    },
    boldText: {
        fontWeight: '700',
        color: COLORS.brand,
    },
});
