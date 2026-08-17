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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';

export default function ContactSupportScreen() {
    const navigation = useNavigation<any>();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; subject?: string; message?: string }>({});

    const handleSubmit = () => {
        const errs: any = {};
        if (!name.trim()) errs.name = 'Full Name is required';
        if (!email.trim()) errs.email = 'Email Address is required';
        if (!subject.trim()) errs.subject = 'Subject is required';
        if (!message.trim()) errs.message = 'Message is required';

        if (Object.keys(errs).length > 0) {
            setFieldErrors(errs);
            return;
        }
        setFieldErrors({});

        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            Alert.alert('Success', 'Your message has been sent. Our support team will get back to you shortly.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        }, 1500);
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
                        <Text style={{ color: COLORS.brand }}>Contact</Text> Support
                    </Text>
                    <Text style={styles.formSubtitle}>
                        Have a question or need help? Send us a message and we'll respond as soon as possible.
                    </Text>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.name && styles.inputContainerError]}>
                            <MaterialIcons name="person-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Full Name"
                                placeholderTextColor="#9ca3af"
                                value={name}
                                onChangeText={t => {
                                    setName(t);
                                    if (fieldErrors.name) setFieldErrors(p => ({ ...p, name: undefined }));
                                }}
                            />
                        </View>
                        {!!fieldErrors.name && <Text style={styles.errorText}>{fieldErrors.name}</Text>}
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
                            />
                        </View>
                        {!!fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, !!fieldErrors.subject && styles.inputContainerError]}>
                            <MaterialIcons name="subject" size={20} color="#9ca3af" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Subject"
                                placeholderTextColor="#9ca3af"
                                value={subject}
                                onChangeText={t => {
                                    setSubject(t);
                                    if (fieldErrors.subject) setFieldErrors(p => ({ ...p, subject: undefined }));
                                }}
                            />
                        </View>
                        {!!fieldErrors.subject && <Text style={styles.errorText}>{fieldErrors.subject}</Text>}
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={[styles.inputContainer, styles.textAreaContainer, !!fieldErrors.message && styles.inputContainerError]}>
                            <MaterialIcons name="message" size={20} color="#9ca3af" style={styles.textAreaIcon} />
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="How can we help you?"
                                placeholderTextColor="#9ca3af"
                                value={message}
                                onChangeText={t => {
                                    setMessage(t);
                                    if (fieldErrors.message) setFieldErrors(p => ({ ...p, message: undefined }));
                                }}
                                multiline
                                numberOfLines={5}
                                textAlignVertical="top"
                            />
                        </View>
                        {!!fieldErrors.message && <Text style={styles.errorText}>{fieldErrors.message}</Text>}
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
                        disabled={isSubmitting}
                        onPress={handleSubmit}
                        activeOpacity={0.9}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <View style={styles.primaryButtonContent}>
                                <Text style={styles.primaryButtonText}>Send Message</Text>
                                <MaterialIcons name="send" size={18} color="#ffffff" style={{ marginLeft: 8 }} />
                            </View>
                        )}
                    </TouchableOpacity>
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
        paddingBottom: 20,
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
        marginBottom: 24,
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
    errorText: {
        position: 'absolute',
        bottom: -18,
        left: 20,
        fontSize: 12,
        color: COLORS.error,
        fontWeight: '500',
    },
    textAreaContainer: {
        height: 120,
        borderRadius: 24, // Slightly less rounded for multiline
        alignItems: 'flex-start',
        paddingVertical: 16,
    },
    inputIcon: {
        marginRight: 12,
    },
    textAreaIcon: {
        marginRight: 12,
        marginTop: 2,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#171C24',
        height: '100%',
        fontWeight: '500',
    },
    textArea: {
        height: '100%',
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
    primaryButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#ffffff',
    },
});
