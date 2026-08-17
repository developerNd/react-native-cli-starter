import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';

export default function ProfileScreen(props: any) {
    const navigation = useNavigation();
    const { user, updateProfile } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [loading, setLoading] = useState(false);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);

    const handleUpdateProfile = async () => {
        if (!name || !email || !phone) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            await updateProfile(name, email, phone);
            Alert.alert('Success', 'Profile updated successfully');
            navigation.goBack();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Edit Profile</Text>
                    <View style={{ width: 40 }} />
                </View>

                <KeyboardAwareScrollView 
                    contentContainerStyle={styles.scrollContent} 
                    showsVerticalScrollIndicator={false}
                    enableOnAndroid={true}
                    extraScrollHeight={20}
                >
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=e84c3a&color=fff` }}
                                style={styles.avatar}
                            />
                            <TouchableOpacity style={styles.cameraButton}>
                                <MaterialIcons name="camera-alt" size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>{user?.role || 'Member'}</Text>
                        </View>
                    </View>

                    <View style={styles.formGroup}>
                        <View style={[styles.inputContainer, focusedInput === 'name' && styles.inputContainerActive]}>
                            <MaterialIcons name="person-outline" size={20} color={focusedInput === 'name' ? COLORS.brand : "#9ca3af"} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Enter your full name"
                                placeholderTextColor="#9ca3af"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                                onFocus={() => setFocusedInput('name')}
                                onBlur={() => setFocusedInput(null)}
                            />
                        </View>
                    </View>

                    <View style={styles.formGroup}>
                        <View style={[styles.inputContainer, { backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }]}>
                            <MaterialIcons name="mail-outline" size={20} color="#94a3b8" style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: '#94a3b8' }]}
                                value={email}
                                placeholder="Enter your email"
                                placeholderTextColor="#94a3b8"
                                keyboardType="email-address"
                                editable={false}
                            />
                        </View>
                    </View>

                    <View style={styles.formGroup}>
                        <View style={[styles.inputContainer, focusedInput === 'phone' && styles.inputContainerActive]}>
                            <MaterialIcons name="phone" size={20} color={focusedInput === 'phone' ? COLORS.brand : "#9ca3af"} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                value={phone}
                                onChangeText={setPhone}
                                placeholder="Enter your phone number"
                                placeholderTextColor="#9ca3af"
                                keyboardType="phone-pad"
                                caretHidden={false}
                                cursorColor={COLORS.brand}
                                selectionColor={COLORS.brand}
                                onFocus={() => setFocusedInput('phone')}
                                onBlur={() => setFocusedInput(null)}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.updateButton}
                        onPress={handleUpdateProfile}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.updateButtonText}>Save Changes</Text>
                        )}
                    </TouchableOpacity>
                </KeyboardAwareScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: Platform.OS === 'ios' ? 0 : 20,
        paddingBottom: 16,
        backgroundColor: 'transparent',
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: -8,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0f172a',
    },
    scrollContent: {
        padding: 24,
    },
    avatarSection: {
        alignItems: 'center',
        marginVertical: 32,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#f8fafc',
    },
    cameraButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.brand,
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 4,
        borderColor: '#ffffff',
    },
    roleBadge: {
        backgroundColor: COLORS.brandLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 100,
    },
    roleText: {
        fontSize: 12,
        color: COLORS.brand,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    formGroup: {
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FDFDFD',
        borderRadius: 100,
        height: 60,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    inputContainerActive: {
        borderColor: COLORS.brand,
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
    updateButton: {
        backgroundColor: COLORS.brand,
        borderRadius: 100,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        marginBottom: 40,
    },
    updateButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '700',
    },
});
