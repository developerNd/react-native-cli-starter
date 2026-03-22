import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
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
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsScreen() {
    const navigation = useNavigation<any>();
    const { user, logout } = useAuth();
    const [autoExport, setAutoExport] = useState(true);
    const [search, setSearch] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        // AppNavigator will handle redirection
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Settings</Text>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Search Bar */}
                <View style={[styles.searchContainer, searchFocused && styles.searchContainerFocused]}>
                    <MaterialIcons
                        name="search"
                        size={20}
                        color={searchFocused ? COLORS.primary : "#94A3B8"}
                    />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search settings..."
                        placeholderTextColor="#94A3B8"
                        value={search}
                        onChangeText={setSearch}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                        selectionColor={COLORS.primary}
                        cursorColor={COLORS.primary}
                    />
                </View>

                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.profileLeft}>
                        <View style={styles.avatarContainer}>
                            <Image
                                source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=1A237E&color=fff` }}
                                style={styles.avatar}
                            />
                            <View style={styles.onlineDot} />
                        </View>
                        <View>
                            <Text style={styles.profileName}>{user?.name || 'User'}</Text>
                            <Text style={styles.profileRole}>{user?.role || 'Member'}</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('Profile')}>
                        <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                </View>

                {/* Features Section */}
                <Text style={styles.sectionLabel}>FEATURES</Text>
                <View style={styles.settingsCard}>
                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => navigation.navigate('Analytics')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#14B8A6' }]}>
                                <MaterialIcons name="bar-chart" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Analytics</Text>
                                <Text style={styles.settingSubtitle}>Deep dive into your performance</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => navigation.navigate('Bot')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#8B5CF6' }]}>
                                <MaterialIcons name="smart-toy" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>AI Assistant</Text>
                                <Text style={styles.settingSubtitle}>Your virtual lead generation bot</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => navigation.navigate('NotificationSettings')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#F43F5E' }]}>
                                <MaterialIcons name="notifications-active" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Notification Settings</Text>
                                <Text style={styles.settingSubtitle}>Custom alerts & delivery preferences</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>
                </View>

                {/* Account Security Section */}
                <Text style={styles.sectionLabel}>ACCOUNT SECURITY</Text>
                <View style={styles.settingsCard}>
                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#3B82F6' }]}>
                                <MaterialIcons name="lock" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Change Password</Text>
                                <Text style={styles.settingSubtitle}>Update your security credentials</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#F59E0B' }]}>
                                <MaterialIcons name="workspace-premium" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Account Tier</Text>
                                <Text style={styles.settingSubtitle}>Standard Access</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>
                </View>

                {/* Analytics Preferences Section */}
                <Text style={styles.sectionLabel}>ANALYTICS PREFERENCES</Text>
                <View style={styles.settingsCard}>
                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#A855F7' }]}>
                                <MaterialIcons name="show-chart" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Default Timeframe</Text>
                            </View>
                        </View>
                        <View style={styles.dropdownValue}>
                            <Text style={styles.dropdownText}>Monthly</Text>
                            <MaterialIcons name="arrow-drop-down" size={20} color="#64748B" />
                        </View>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <TouchableOpacity style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#10B981' }]}>
                                <MaterialIcons name="attach-money" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Currency Display</Text>
                            </View>
                        </View>
                        <View style={styles.dropdownValue}>
                            <Text style={styles.dropdownText}>USD ($)</Text>
                            <MaterialIcons name="arrow-drop-down" size={20} color="#64748B" />
                        </View>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    <View style={styles.settingItem}>
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#6366F1' }]}>
                                <MaterialIcons name="file-download" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Auto-Export Reports</Text>
                            </View>
                        </View>
                        <Switch
                            value={autoExport}
                            onValueChange={setAutoExport}
                            trackColor={{ false: '#E2E8F0', true: '#86EFAC' }}
                            thumbColor={autoExport ? '#10B981' : '#CBD5E1'}
                        />
                    </View>
                </View>

                {/* Integrations Section */}
                <Text style={styles.sectionLabel}>INTEGRATIONS</Text>
                <View style={styles.settingsCard}>
                    <TouchableOpacity
                        style={styles.settingItem}
                        onPress={() => navigation.navigate('Integrations')}
                    >
                        <View style={styles.settingLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#6366F1' }]}>
                                <MaterialIcons name="extension" size={20} color="white" />
                            </View>
                            <View>
                                <Text style={styles.settingTitle}>Integrations</Text>
                                <Text style={styles.settingSubtitle}>Manage connected apps & services</Text>
                            </View>
                        </View>
                        <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
                    </TouchableOpacity>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <MaterialIcons name="logout" size={20} color="#EF4444" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <Text style={styles.versionText}>APP VERSION 4.12.0 • BUILD 8821</Text>
                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
        paddingHorizontal: 20,
        marginBottom: 20,
        marginTop: 20,
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 24,
        gap: 8,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    searchContainerFocused: {
        borderColor: COLORS.primary,
        backgroundColor: 'white',
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
    },
    profileCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    profileLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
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
        borderColor: 'white',
    },
    profileName: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 2,
    },
    profileRole: {
        fontSize: 13,
        color: '#94A3B8',
    },
    editButton: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 8,
    },
    editButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3B82F6',
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 1,
        marginBottom: 12,
    },
    settingsCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 4,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    settingTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 2,
    },
    settingSubtitle: {
        fontSize: 12,
        color: '#94A3B8',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginHorizontal: 12,
    },
    dropdownValue: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    dropdownText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginTop: 8,
        marginBottom: 16,
        gap: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#EF4444',
    },
    versionText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#CBD5E1',
        textAlign: 'center',
    },
});
