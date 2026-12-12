import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { AppModal } from '../../components/AppModal';

export default function SettingsScreen() {
    const navigation = useNavigation<any>();
    const { user, logout, forgotPassword } = useAuth();
    const [autoExport, setAutoExport] = useState(true);
    const [search, setSearch] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);

    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        type: 'confirm' | 'success' | 'error' | 'info';
        title: string;
        message?: string;
        confirmText?: string;
        destructive?: boolean;
        onConfirm?: () => void;
    }>({
        visible: false,
        type: 'info',
        title: '',
    });

    const handleLogout = () => {
        setModalConfig({
            visible: true,
            type: 'confirm',
            title: 'Logout',
            message: 'Are you sure you want to logout?',
            confirmText: 'Logout',
            destructive: true,
            onConfirm: async () => {
                setModalConfig(prev => ({ ...prev, visible: false }));
                await logout();
            }
        });
    };

    const handleChangePassword = () => {
        setModalConfig({
            visible: true,
            type: 'confirm',
            title: 'Change Password',
            message: `Send a password reset link to ${user?.email}?`,
            confirmText: 'Send Link',
            destructive: false,
            onConfirm: async () => {
                setModalConfig(prev => ({ ...prev, visible: false }));
                try {
                    if (user?.email) {
                        await forgotPassword(user.email);
                        setTimeout(() => {
                            setModalConfig({
                                visible: true,
                                type: 'success',
                                title: 'Success',
                                message: 'A password reset link has been sent to your email.'
                            });
                        }, 500);
                    }
                } catch (error: any) {
                    setTimeout(() => {
                        setModalConfig({
                            visible: true,
                            type: 'error',
                            title: 'Error',
                            message: error.message || 'Failed to send reset link.'
                        });
                    }, 500);
                }
            }
        });
    };

    const renderSettingItem = (
        icon: string,
        title: string,
        subtitle?: string,
        onPress?: () => void,
        rightElement?: React.ReactNode,
        isDestructive?: boolean,
        isLast?: boolean
    ) => {
        const iconColor = isDestructive ? '#ba1a1a' : COLORS.brand;
        const iconBg = isDestructive ? 'rgba(186, 26, 26, 0.08)' : COLORS.brandOverlay;

        return (
            <React.Fragment>
                <TouchableOpacity
                    style={styles.settingItem}
                    onPress={onPress}
                    disabled={!onPress}
                    activeOpacity={0.7}
                >
                    <View style={styles.settingLeft}>
                        <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
                            <MaterialCommunityIcons name={icon} size={20} color={iconColor} />
                        </View>
                        <View style={styles.settingTextContainer}>
                            <Text style={[styles.settingTitle, isDestructive && { color: '#ba1a1a' }]}>{title}</Text>
                            {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
                        </View>
                    </View>
                    {rightElement ? (
                        rightElement
                    ) : (
                        onPress && <MaterialCommunityIcons name="chevron-right" size={24} color="#c5c6d0" />
                    )}
                </TouchableOpacity>
                {!isLast && <View style={styles.divider} />}
            </React.Fragment>
        );
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.title}>Settings</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Search Bar */}
                <View style={[styles.searchContainer, searchFocused && styles.searchContainerFocused]}>
                    <MaterialCommunityIcons
                        name="magnify"
                        size={20}
                        color={searchFocused ? COLORS.brand : '#74777f'}
                    />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search settings..."
                        placeholderTextColor="#74777f"
                        value={search}
                        onChangeText={setSearch}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                        selectionColor={COLORS.brand}
                        cursorColor={COLORS.brand}
                    />
                </View>

                {/* Profile Card */}
                <TouchableOpacity 
                    style={styles.profileCard} 
                    onPress={() => navigation.navigate('Profile')}
                    activeOpacity={0.8}
                >
                    <View style={styles.profileLeft}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=f93822&color=fff` }}
                                style={styles.avatar}
                            />
                            <View style={styles.onlineDot} />
                        </View>
                        <View>
                            <Text style={styles.profileName}>{user?.name || 'User'}</Text>
                            <Text style={styles.profileRole}>{user?.role || 'Member'}</Text>
                        </View>
                    </View>
                    <View style={styles.editButton}>
                        <Text style={styles.editButtonText}>Edit</Text>
                    </View>
                </TouchableOpacity>

                {/* Features Section */}
                <Text style={styles.sectionLabel}>FEATURES</Text>
                <View style={styles.settingsGroup}>
                    {renderSettingItem(
                        'chart-bar',
                        'Analytics',
                        'Deep dive into your performance',
                        () => navigation.navigate('Analytics')
                    )}
                    {renderSettingItem(
                        'robot-outline',
                        'AI Assistant',
                        'Your virtual lead generation bot',
                        () => navigation.navigate('Bot')
                    )}
                    {renderSettingItem(
                        'bell-outline',
                        'Notification Settings',
                        'Custom alerts & delivery preferences',
                        () => navigation.navigate('NotificationSettings'),
                        undefined,
                        false,
                        true
                    )}
                </View>

                {/* Account Security Section */}
                <Text style={styles.sectionLabel}>ACCOUNT SECURITY</Text>
                <View style={styles.settingsGroup}>
                    {renderSettingItem(
                        'lock-outline',
                        'Change Password',
                        'Update your security credentials',
                        handleChangePassword
                    )}
                    {renderSettingItem(
                        'credit-card-outline',
                        'Billing & Usage',
                        'View current plan, limits, and usage',
                        () => navigation.navigate('BillingUsage'),
                        undefined,
                        false,
                        true
                    )}
                </View>

                {/* Analytics Preferences Section */}
                <Text style={styles.sectionLabel}>PREFERENCES</Text>
                <View style={styles.settingsGroup}>
                    {renderSettingItem(
                        'calendar-month-outline',
                        'Default Timeframe',
                        undefined,
                        () => {},
                        <View style={styles.dropdownValue}>
                            <Text style={styles.dropdownText}>Monthly</Text>
                            <MaterialCommunityIcons name="chevron-down" size={20} color="#74777f" />
                        </View>
                    )}
                    {renderSettingItem(
                        'currency-usd',
                        'Currency Display',
                        undefined,
                        () => {},
                        <View style={styles.dropdownValue}>
                            <Text style={styles.dropdownText}>USD ($)</Text>
                            <MaterialCommunityIcons name="chevron-down" size={20} color="#74777f" />
                        </View>
                    )}
                    {renderSettingItem(
                        'file-download-outline',
                        'Auto-Export Reports',
                        undefined,
                        () => setAutoExport(!autoExport),
                        <Switch
                            value={autoExport}
                            onValueChange={setAutoExport}
                            trackColor={{ false: '#e1e2e4', true: COLORS.brandOverlay }}
                            thumbColor={autoExport ? COLORS.brand : '#74777f'}
                        />,
                        false,
                        true
                    )}
                </View>

                {/* Integrations Section */}
                <Text style={styles.sectionLabel}>INTEGRATIONS</Text>
                <View style={styles.settingsGroup}>
                    {renderSettingItem(
                        'puzzle-outline',
                        'Integrations',
                        'Manage connected apps & services',
                        () => navigation.navigate('Integrations'),
                        undefined,
                        false,
                        true
                    )}
                </View>

                {/* Logout Button */}
                <View style={styles.settingsGroup}>
                    {renderSettingItem(
                        'logout',
                        'Logout',
                        undefined,
                        handleLogout,
                        undefined,
                        true,
                        true
                    )}
                </View>

                <Text style={styles.versionText}>APP VERSION 4.12.0 • BUILD 8821</Text>
                <View style={{ height: 40 }} />
            </ScrollView>
            </SafeAreaView>

            <AppModal
                visible={modalConfig.visible}
                type={modalConfig.type}
                title={modalConfig.title}
                message={modalConfig.message}
                confirmText={modalConfig.confirmText}
                destructive={modalConfig.destructive}
                onConfirm={modalConfig.onConfirm}
                onDismiss={() => setModalConfig(prev => ({ ...prev, visible: false }))}
            />
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 8,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#191c1e',
        letterSpacing: -0.5,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 12, // slightly smaller radius for smaller height
        paddingHorizontal: 16,
        paddingVertical: 8, // reduced from 12
        marginBottom: 24,
        gap: 12,
        borderWidth: 1,
        borderColor: '#e1e2e4',
    },
    searchContainerFocused: {
        borderColor: COLORS.brand,
        backgroundColor: '#ffffff',
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#191c1e',
        padding: 0,
    },
    profileCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e1e2e4',
    },
    profileLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
    },
    onlineDot: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#10B981',
        borderWidth: 2,
        borderColor: '#ffffff',
    },
    profileName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#191c1e',
        marginBottom: 2,
    },
    profileRole: {
        fontSize: 14,
        color: '#44464f',
    },
    editButton: {
        backgroundColor: COLORS.brandOverlay,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 100,
    },
    editButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.brand,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#44464f',
        letterSpacing: 1,
        marginBottom: 8,
        marginLeft: 8,
        textTransform: 'uppercase',
    },
    settingsGroup: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e1e2e4',
        overflow: 'hidden',
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        flex: 1,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    settingTextContainer: {
        flex: 1,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#191c1e',
    },
    settingSubtitle: {
        fontSize: 13,
        color: '#44464f',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#e7e8ea', // surface-container-high
        marginLeft: 72, // Aligns with the text, skipping the icon
    },
    dropdownValue: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dropdownText: {
        fontSize: 15,
        color: '#44464f',
        fontWeight: '500',
    },
    versionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#74777f',
        textAlign: 'center',
        marginTop: 16,
    },
});
