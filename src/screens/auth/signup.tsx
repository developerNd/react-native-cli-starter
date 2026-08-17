import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants/theme';

export default function SignupScreen() {
    const navigation = useNavigation<any>();
    const { signup, isLoading } = useAuth();
    
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string; phone?: string; password?: string; confirmPassword?: string }>({});

    const handleSignup = async () => {
        const errs: any = {};
        if (!fullName.trim()) errs.fullName = 'Full Name is required';
        if (!email.trim()) errs.email = 'Email Address is required';
        if (!phone.trim()) errs.phone = 'Phone Number is required';
        if (!password) errs.password = 'Password is required';
        if (!confirmPassword) errs.confirmPassword = 'Confirm Password is required';
        else if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';

        if (Object.keys(errs).length > 0) {
            setFieldErrors(errs);
            return;
        }
        setFieldErrors({});

        if (!acceptTerms) {
            Alert.alert('Error', 'Please accept the Terms of Service and Privacy Policy to continue');
            return;
        }

        try {
            await signup(fullName, email, password, phone);
        } catch (error) {
            Alert.alert('Error', 'Signup failed. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            
            <LinearGradient
                colors={['#FEF4F5', '#FFFFFF']}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="#171C24" />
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
                <View style={styles.formSection}>
                    <Text style={styles.formTitle}>
                        <Text style={{ color: COLORS.brand }}>Create</Text> Account
                    </Text>
                    <Text style={styles.formSubtitle}>Start managing your leads efficiently with LeadBajaar</Text>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.fullName && styles.inputContainerError]}>
                            <MaterialIcons name="person-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Full Name"
                                placeholderTextColor="#9ca3af"
                                value={fullName}
                                onChangeText={t => {
                                    setFullName(t);
                                    if (fieldErrors.fullName) setFieldErrors(p => ({ ...p, fullName: undefined }));
                                }}
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                        </View>
                        {!!fieldErrors.fullName && <Text style={styles.errorText}>{fieldErrors.fullName}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.email && styles.inputContainerError]}>
                            <MaterialIcons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email Address"
                                placeholderTextColor="#9ca3af"
                                value={email}
                                onChangeText={t => {
                                    setEmail(t);
                                    if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: undefined }));
                                }}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                textContentType="emailAddress"
                                importantForAutofill="yes"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                        </View>
                        {!!fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.phone && styles.inputContainerError]}>
                            <MaterialIcons name="phone" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Phone Number"
                                placeholderTextColor="#9ca3af"
                                value={phone}
                                onChangeText={t => {
                                    setPhone(t);
                                    if (fieldErrors.phone) setFieldErrors(p => ({ ...p, phone: undefined }));
                                }}
                                keyboardType="phone-pad"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                        </View>
                        {!!fieldErrors.phone && <Text style={styles.errorText}>{fieldErrors.phone}</Text>}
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
                                autoComplete="password-new"
                                textContentType="newPassword"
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

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.confirmPassword && styles.inputContainerError]}>
                            <MaterialIcons name="lock-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Confirm Password"
                                placeholderTextColor="#9ca3af"
                                value={confirmPassword}
                                onChangeText={t => {
                                    setConfirmPassword(t);
                                    if (fieldErrors.confirmPassword) setFieldErrors(p => ({ ...p, confirmPassword: undefined }));
                                }}
                                secureTextEntry={!showConfirmPassword}
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                                <MaterialIcons name={showConfirmPassword ? 'visibility' : 'visibility-off'} size={20} color="#9ca3af" />
                            </TouchableOpacity>
                        </View>
                        {!!fieldErrors.confirmPassword && <Text style={styles.errorText}>{fieldErrors.confirmPassword}</Text>}
                    </View>

                    <View style={styles.termsContainer}>
                        <TouchableOpacity
                            style={styles.checkbox}
                            onPress={() => setAcceptTerms(!acceptTerms)}
                            activeOpacity={0.7}
                        >
                            {acceptTerms ? (
                                <MaterialIcons name="check-box" size={24} color={COLORS.brand} />
                            ) : (
                                <MaterialIcons name="check-box-outline-blank" size={24} color="#9ca3af" />
                            )}
                        </TouchableOpacity>
                        <Text style={styles.termsText}>
                            I agree to the{' '}
                            <Text 
                                style={styles.termsLink}
                                onPress={() => Linking.openURL('https://www.leadbajaar.com/terms')}
                            >
                                Terms of Service
                            </Text> 
                            {' '}and{' '}
                            <Text 
                                style={styles.termsLink}
                                onPress={() => Linking.openURL('https://www.leadbajaar.com/privacy-policy')}
                            >
                                Privacy Policy
                            </Text>
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, isLoading && styles.primaryButtonDisabled]}
                        disabled={isLoading}
                        onPress={handleSignup}
                        activeOpacity={0.9}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <View style={styles.primaryButtonContent}>
                                <Text style={styles.primaryButtonText}>Sign Up</Text>
                                <MaterialIcons name="arrow-forward" size={20} color="#ffffff" style={{ marginLeft: 8 }} />
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
                            <Text style={styles.loginLink}>Login</Text>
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
    header: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#FDFDFD',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 0,
    },
    formSection: {
        width: '100%',
        paddingHorizontal: 28,
        paddingTop: 12,
    },
    formTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: '#171C24',
        marginBottom: 8,
    },
    formSubtitle: {
        fontSize: 15,
        color: '#6B6F76',
        lineHeight: 22,
        fontWeight: '500',
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 14,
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
    errorText: {
        position: 'absolute',
        bottom: -16,
        left: 20,
        fontSize: 11, // smaller to fit tighter gap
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
        paddingVertical: 10,
        fontWeight: '500',
    },
    eyeIcon: {
        padding: 4,
    },
    primaryButton: {
        backgroundColor: COLORS.brand, // Red accent
        borderRadius: 100,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    primaryButtonDisabled: {
        opacity: 0.7,
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    checkbox: {
        marginRight: 12,
    },
    termsText: {
        flex: 1,
        fontSize: 13,
        color: '#6B6F76',
        lineHeight: 18,
    },
    termsLink: {
        color: COLORS.brand,
        fontWeight: '600',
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
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    loginText: {
        fontSize: 14,
        color: '#6B6F76',
        fontWeight: '500',
    },
    loginLink: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.brand,
    },
});
