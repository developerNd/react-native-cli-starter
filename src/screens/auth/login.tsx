import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ScrollView,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BrandLoader } from '../../components/common/BrandLoader';

interface SavedLogin {
    email: string;
    password: string;
    lastUsed: number;
}

export default function LoginScreen() {
    const navigation = useNavigation<any>();
    const { login, isLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    const loadSavedLogins = async () => {
        try {
            const data = await AsyncStorage.getItem('saved_logins');
            if (data) {
                const logins: SavedLogin[] = JSON.parse(data);
                if (logins.length > 0) {
                    // Populate with the most recently used (already sorted by lastUsed)
                    const lastLogin = logins[0];
                    if (!email) setEmail(lastLogin.email);
                    if (!password) setPassword(lastLogin.password);
                }
            }
        } catch (error) {
            console.error('Error loading saved logins:', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadSavedLogins();
        }, [])
    );

    const saveLogin = async (emailToSave: string, passwordToSave: string) => {
        try {
            const data = await AsyncStorage.getItem('saved_logins');
            let existing: SavedLogin[] = data ? JSON.parse(data) : [];
            const foundIndex = existing.findIndex(l => l.email === emailToSave);

            if (foundIndex > -1) {
                existing[foundIndex] = { email: emailToSave, password: passwordToSave, lastUsed: Date.now() };
            } else {
                existing.push({ email: emailToSave, password: passwordToSave, lastUsed: Date.now() });
            }

            // Sort by most recently used
            existing.sort((a, b) => b.lastUsed - a.lastUsed);

            await AsyncStorage.setItem('saved_logins', JSON.stringify(existing));
        } catch (error) {
            console.error('Error saving login:', error);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter email and password');
            return;
        }

        try {
            await login(email, password);
            await saveLogin(email, password);
            // AuthContext will trigger AppNavigator to switch to Main stack
        } catch (error) {
            Alert.alert('Error', 'Login failed. Please try again.');
        }
    };


    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.content}>
                        {/* Illustrated Icon Header */}
                        <View style={styles.illustrationContainer}>
                            <View style={styles.illustrationGradient} />
                            <View style={styles.iconGroup}>
                                {/* Left Icon */}
                                <View style={[styles.iconCard, styles.iconCardLeft]}>
                                    <MaterialIcons name="insights" size={24} color={COLORS.coral} />
                                </View>
                                {/* Center Icon */}
                                <View style={[styles.iconCard, styles.iconCardCenter]}>
                                    <MaterialIcons name="hub" size={32} color={COLORS.white} />
                                </View>
                                {/* Right Icon */}
                                <View style={[styles.iconCard, styles.iconCardRight]}>
                                    <MaterialIcons name="chat" size={24} color={COLORS.coral} />
                                </View>
                            </View>
                        </View>

                        {/* Title Section */}
                        <View style={styles.titleSection}>
                            <Text style={styles.brandName}>LeadBajaar</Text>
                            <Text style={styles.subtitle}>
                                Unified platform for sales, leads & analytics
                            </Text>
                        </View>


                        {/* Login Form */}
                        <View style={styles.formContainer}>
                            {/* Email Input */}
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>CORPORATE EMAIL</Text>
                                <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused]}>
                                    <MaterialIcons name="alternate-email" size={18} color={emailFocused ? COLORS.primary : COLORS.slate[400]} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="jane@company.com"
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
                                <Text style={styles.inputLabel}>SECURE PASSWORD</Text>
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

                            {/* Forgot Password */}
                            <TouchableOpacity style={styles.forgotPassword}>
                                <Text style={styles.forgotPasswordText}>Recovery password?</Text>
                            </TouchableOpacity>

                            {/* Login Button */}
                            <TouchableOpacity
                                style={styles.loginButton}
                                onPress={handleLogin}
                                disabled={isLoading}
                                activeOpacity={0.8}
                            >
                                {isLoading ? (
                                    <BrandLoader size={20} color="white" text="" />
                                ) : (
                                    <>
                                        <Text style={styles.loginButtonText}>Sign In</Text>
                                        <MaterialIcons name="arrow-forward-ios" size={16} color="white" />
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Divider */}
                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>EXTERNAL ACCESS</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Google Sign-In */}
                        <TouchableOpacity style={styles.googleButton} activeOpacity={0.7}>
                            <View style={styles.googleIconContainer}>
                                <Text style={styles.googleIcon}>G</Text>
                            </View>
                            <Text style={styles.googleButtonText}>Continue with Google</Text>
                        </TouchableOpacity>

                        {/* Sign Up Link */}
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.primary,
    },
    keyboardView: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 28,
        paddingTop: 16,
        paddingBottom: 20,
        justifyContent: 'space-between',
    },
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
        width: 52,
        height: 52,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '-6deg' }],
        zIndex: 20,
    },
    iconCardCenter: {
        width: 64,
        height: 64,
        backgroundColor: COLORS.primary,
        transform: [{ scale: 1.1 }],
        zIndex: 30,
        borderRadius: 22,
    },
    iconCardRight: {
        width: 52,
        height: 52,
        backgroundColor: COLORS.white,
        transform: [{ rotate: '6deg' }],
        zIndex: 20,
    },
    titleSection: {
        alignItems: 'center',
        marginTop: 8,
    },
    brandName: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.primary,
        marginBottom: 6,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.slate[500],
        textAlign: 'center',
        lineHeight: 20,
    },
    formContainer: {
        marginTop: 8,
    },
    inputGroup: {
        marginBottom: 16,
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
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 52,
        gap: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,

    },
    inputWrapperFocused: {
        borderColor: COLORS.primary,
        shadowOpacity: 0.12,
        shadowRadius: 8,

    },
    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.primary,
        height: 52,
        lineHeight: 20,
        paddingVertical: 0,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 16,
        paddingRight: 6,
    },
    forgotPasswordText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.primary,
    },
    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.coral,
        borderRadius: 20,
        height: 52,
        gap: 6,
        shadowColor: COLORS.coral,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 10,

    },
    loginButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.white,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
        gap: 14,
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
        letterSpacing: 1.8,
    },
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
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#4285F4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleIcon: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.white,
    },
    googleButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.primary,
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    signupText: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.slate[500],
    },
    signupLink: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.primary,
    },
    scrollContent: {
        flexGrow: 1,
    },
});
