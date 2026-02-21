import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function SignupScreen() {
    const navigation = useNavigation<any>();
    const { signup, isLoading } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [nameFocused, setNameFocused] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);

    const handleSignup = async () => {
        if (!fullName || !email || !password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (!agreeToTerms) {
            Alert.alert('Error', 'Please agree to the terms and conditions');
            return;
        }

        try {
            await signup(fullName, email, password);
            // AuthContext will trigger AppNavigator to switch to Main stack
        } catch (error) {
            Alert.alert('Error', 'Signup failed. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header with Back Button */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <MaterialIcons name="arrow-back" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>

                    {/* Illustrated Icon Header */}
                    <View style={styles.illustrationContainer}>
                        <View style={styles.illustrationGradient} />
                        <View style={styles.iconGroup}>
                            {/* Left Icon */}
                            <View style={[styles.iconCard, styles.iconCardLeft]}>
                                <MaterialIcons name="person-add" size={20} color={COLORS.coral} />
                            </View>
                            {/* Center Icon */}
                            <View style={[styles.iconCard, styles.iconCardCenter]}>
                                <MaterialIcons name="rocket-launch" size={28} color={COLORS.white} />
                            </View>
                            {/* Right Icon */}
                            <View style={[styles.iconCard, styles.iconCardRight]}>
                                <MaterialIcons name="verified" size={20} color={COLORS.coral} />
                            </View>
                        </View>
                    </View>

                    {/* Title Section */}
                    <View style={styles.titleSection}>
                        <Text style={styles.brandName}>Join LeadBajaar</Text>
                        <Text style={styles.subtitle}>
                            Start managing your leads effectively
                        </Text>
                    </View>

                    {/* Signup Form */}
                    <View style={styles.formContainer}>
                        {/* Full Name Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>FULL NAME</Text>
                            <View style={[styles.inputWrapper, nameFocused && styles.inputWrapperFocused]}>
                                <MaterialIcons name="person" size={18} color={nameFocused ? COLORS.primary : COLORS.slate[400]} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="John Doe"
                                    placeholderTextColor={COLORS.slate[300]}
                                    value={fullName}
                                    onChangeText={setFullName}
                                    onFocus={() => setNameFocused(true)}
                                    onBlur={() => setNameFocused(false)}
                                    cursorColor={COLORS.primary}
                                    selectionColor={COLORS.primary}
                                />
                            </View>
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                            <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused]}>
                                <MaterialIcons name="alternate-email" size={18} color={emailFocused ? COLORS.primary : COLORS.slate[400]} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="john@company.com"
                                    placeholderTextColor={COLORS.slate[300]}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="default"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    textContentType="emailAddress"
                                    onFocus={() => setEmailFocused(true)}
                                    onBlur={() => setEmailFocused(false)}
                                    cursorColor={COLORS.primary}
                                    selectionColor={COLORS.primary}
                                />
                            </View>
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>PASSWORD</Text>
                            <View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused]}>
                                <MaterialIcons name="lock" size={18} color={passwordFocused ? COLORS.primary : COLORS.slate[400]} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={COLORS.slate[300]}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    onFocus={() => setPasswordFocused(true)}
                                    onBlur={() => setPasswordFocused(false)}
                                    cursorColor={COLORS.primary}
                                    selectionColor={COLORS.primary}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <MaterialIcons
                                        name={showPassword ? 'visibility' : 'visibility-off'}
                                        size={18}
                                        color={COLORS.slate[300]}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Confirm Password Input */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
                            <View style={[styles.inputWrapper, confirmPasswordFocused && styles.inputWrapperFocused]}>
                                <MaterialIcons name="lock" size={18} color={confirmPasswordFocused ? COLORS.primary : COLORS.slate[400]} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={COLORS.slate[300]}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    onFocus={() => setConfirmPasswordFocused(true)}
                                    onBlur={() => setConfirmPasswordFocused(false)}
                                    cursorColor={COLORS.primary}
                                    selectionColor={COLORS.primary}
                                />
                                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                    <MaterialIcons
                                        name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                                        size={18}
                                        color={COLORS.slate[300]}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Terms and Conditions */}
                        <TouchableOpacity
                            style={styles.checkboxContainer}
                            onPress={() => setAgreeToTerms(!agreeToTerms)}
                        >
                            <View style={[styles.checkbox, agreeToTerms && styles.checkboxChecked]}>
                                {agreeToTerms && <MaterialIcons name="check" size={14} color="white" />}
                            </View>
                            <Text style={styles.checkboxText}>
                                I agree to the{' '}
                                <Text style={styles.linkText}>Terms & Conditions</Text>
                            </Text>
                        </TouchableOpacity>

                        {/* Sign Up Button */}
                        <TouchableOpacity
                            style={[styles.signupButton, (!agreeToTerms || isLoading) && styles.signupButtonDisabled]}
                            disabled={!agreeToTerms || isLoading}
                            onPress={handleSignup}
                            activeOpacity={0.8}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Text style={styles.signupButtonText}>Create Account</Text>
                                    <MaterialIcons name="arrow-forward-ios" size={16} color="white" />
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR SIGN UP WITH</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Google Sign-Up */}
                    <TouchableOpacity style={styles.googleButton} activeOpacity={0.7}>
                        <View style={styles.googleIconContainer}>
                            <Text style={styles.googleIcon}>G</Text>
                        </View>
                        <Text style={styles.googleButtonText}>Continue with Google</Text>
                    </TouchableOpacity>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
                            <Text style={styles.loginLink}>Sign In</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Bottom spacing */}
                    <View style={{ height: 20 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary,
    },
    keyboardView: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 28,
    },
    header: {
        paddingTop: 8,
        paddingBottom: 8,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    illustrationContainer: {
        position: 'relative',
        width: '100%',
        alignItems: 'center',
        paddingVertical: 8,
    },
    illustrationGradient: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255, 82, 82, 0.05)',
        top: 0,
    },
    iconGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: -8,
    },
    iconCard: {
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,

        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    iconCardLeft: {
        width: 44,
        height: 44,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '-6deg' }],
        zIndex: 20,
    },
    iconCardCenter: {
        width: 56,
        height: 56,
        backgroundColor: COLORS.primary,
        transform: [{ scale: 1.1 }],
        zIndex: 30,
        borderRadius: 20,
    },
    iconCardRight: {
        width: 44,
        height: 44,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '6deg' }],
        zIndex: 20,
    },
    titleSection: {
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    brandName: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.primary,
        marginBottom: 4,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.slate[500],
        textAlign: 'center',
        lineHeight: 18,
    },
    formContainer: {
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 12,
    },
    inputLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: `${COLORS.primary}99`,
        letterSpacing: 1.2,
        marginBottom: 5,
        marginLeft: 14,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 18,
        paddingHorizontal: 16,
        height: 48,
        gap: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,

        borderWidth: 1,
        borderColor: '#E2E8F0',

    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        shadowOpacity: 0.1,
        shadowRadius: 6,

    },
    input: {
        flex: 1,
        fontSize: 14,
        color: COLORS.primary,
        height: 48,
        lineHeight: 18,
        paddingVertical: 0,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 6,
        marginBottom: 16,
        gap: 10,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: COLORS.slate[200],
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
    },
    checkboxChecked: {
        backgroundColor: COLORS.coral,
        borderColor: COLORS.coral,
    },
    checkboxText: {
        flex: 1,
        fontSize: 12,
        color: COLORS.slate[500],
        lineHeight: 18,
    },
    linkText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    signupButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.coral,
        borderRadius: 18,
        height: 48,
        gap: 6,
        shadowColor: COLORS.coral,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 8,

    },
    signupButtonDisabled: {
        backgroundColor: COLORS.slate[400],
        shadowOpacity: 0,
    },
    signupButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.white,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 16,
        gap: 12,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.slate[200],
    },
    dividerText: {
        fontSize: 9,
        fontWeight: '700',
        color: COLORS.slate[400],
        letterSpacing: 1.6,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 18,
        height: 48,
        gap: 10,
        borderWidth: 1,
        borderColor: COLORS.slate[100],
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,

        marginBottom: 16,
    },
    googleIconContainer: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#4285F4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleIcon: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.white,
    },
    googleButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.primary,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.slate[500],
    },
    loginLink: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.primary,
    },
});
