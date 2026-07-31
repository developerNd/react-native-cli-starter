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
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import AuthHeader from '../../components/AuthHeader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function SignupScreen() {
    const navigation = useNavigation<any>();
    const { signup, isLoading } = useAuth();
    
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    const [nameFocused, setNameFocused] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [phoneFocused, setPhoneFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    const handleSignup = async () => {
        if (!fullName || !email || !password || !phone) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        try {
            await signup(fullName, email, password, phone);
        } catch (error) {
            Alert.alert('Error', 'Signup failed. Please try again.');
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
                        <AuthHeader 
                            title="Create Account" 
                            subtitle="Start managing your leads efficiently with LeadBajaar" 
                        />

                        <View style={styles.formContainer}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Full Name</Text>
                                <View style={[styles.inputWrapper, nameFocused && styles.inputWrapperFocused]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="John Doe"
                                        placeholderTextColor={COLORS.slate[400]}
                                        value={fullName}
                                        onChangeText={setFullName}
                                        onFocus={() => setNameFocused(true)}
                                        onBlur={() => setNameFocused(false)}
                                    />
                                </View>
                            </View>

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

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Phone Number</Text>
                                <View style={[styles.inputWrapper, phoneFocused && styles.inputWrapperFocused]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="+1 234 567 8900"
                                        placeholderTextColor={COLORS.slate[400]}
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                        onFocus={() => setPhoneFocused(true)}
                                        onBlur={() => setPhoneFocused(false)}
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Password</Text>
                                <View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="••••••••"
                                        placeholderTextColor={COLORS.slate[400]}
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!showPassword}
                                        onFocus={() => setPasswordFocused(true)}
                                        onBlur={() => setPasswordFocused(false)}
                                    />
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                                        <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={20} color={COLORS.slate[400]} />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, isLoading && styles.primaryButtonDisabled]}
                                disabled={isLoading}
                                onPress={handleSignup}
                                activeOpacity={0.8}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={styles.primaryButtonText}>Sign Up</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
                                <Text style={styles.footerLink}>Sign in</Text>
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
    
    header: { paddingHorizontal: 16, paddingTop: 16, position: 'absolute', top: 0, left: 0, zIndex: 10 },
    backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 20, backgroundColor: COLORS.background },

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

    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40, marginBottom: 20 },
    footerText: { fontSize: 15, color: COLORS.textSecondary },
    footerLink: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
});
