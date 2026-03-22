import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';

type FilterType = 'All' | 'Marketing' | 'Chat' | 'Analytics';

export default function IntegrationsScreen() {
    const navigation = useNavigation<any>();
    const [selectedFilter, setSelectedFilter] = useState<FilterType>('All');

    const filters: FilterType[] = ['All', 'Marketing', 'Chat', 'Analytics'];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Integrations</Text>
                <TouchableOpacity>
                    <MaterialIcons name="more-horiz" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <MaterialIcons name="search" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search integrations..."
                        placeholderTextColor="#94A3B8"
                    />
                </View>

                {/* Filter Chips */}
                <View style={styles.filtersContainer}>
                    {filters.map((filter) => (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                styles.filterChip,
                                selectedFilter === filter && styles.filterChipActive,
                            ]}
                            onPress={() => setSelectedFilter(filter)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    selectedFilter === filter && styles.filterTextActive,
                                ]}
                            >
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Active Platforms Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Active Platforms</Text>
                    <Text style={styles.sectionSubtitle}>Manage your connected accounts</Text>

                    {/* Facebook Ads */}
                    <View style={styles.platformCard}>
                        <View style={styles.platformHeader}>
                            <View style={[styles.iconBox, { backgroundColor: '#1877F2' }]}>
                                <MaterialIcons name="facebook" size={28} color="white" />
                            </View>
                            <View style={styles.statusBadge}>
                                <Text style={styles.statusText}>SYNCING</Text>
                            </View>
                        </View>
                        <Text style={styles.platformName}>Facebook Ads</Text>
                        <Text style={styles.platformDescription}>
                            Automated lead synchronization and tracking for targeted ad campaigns.
                        </Text>
                        <View style={styles.platformActions}>
                            <TouchableOpacity style={styles.settingsButton}>
                                <Text style={styles.settingsButtonText}>Settings</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.refreshButton}>
                                <MaterialIcons name="refresh" size={20} color="#3B82F6" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* WhatsApp Business */}
                    <View style={styles.platformCard}>
                        <View style={styles.platformHeader}>
                            <View style={[styles.iconBox, { backgroundColor: '#25D366' }]}>
                                <MaterialIcons name="chat" size={28} color="white" />
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: '#D1FAE5' }]}>
                                <Text style={[styles.statusText, { color: '#059669' }]}>CONNECTED</Text>
                            </View>
                        </View>
                        <Text style={styles.platformName}>WhatsApp Business</Text>
                        <Text style={styles.platformDescription}>
                            Direct message integration for customer support and lead nurturing.
                        </Text>
                        <TouchableOpacity
                            style={styles.configureButton}
                            onPress={() => navigation.navigate('ChatBotBuilder')}
                        >
                            <Text style={styles.configureButtonText}>Configure Chatbot</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Other Tools Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Other Tools</Text>

                    <View style={styles.toolsGrid}>
                        {/* Google Analytics */}
                        <View style={styles.toolCard}>
                            <View style={[styles.toolIcon, { backgroundColor: '#FEF3C7' }]}>
                                <MaterialIcons name="analytics" size={24} color="#F59E0B" />
                            </View>
                            <Text style={styles.toolName}>Google Analytics</Text>
                            <Text style={styles.toolStatus}>Active</Text>
                        </View>

                        {/* Mailchimp */}
                        <View style={styles.toolCard}>
                            <View style={[styles.toolIcon, { backgroundColor: '#E0E7FF' }]}>
                                <MaterialIcons name="email" size={24} color="#6366F1" />
                            </View>
                            <Text style={styles.toolName}>Mailchimp</Text>
                            <Text style={[styles.toolStatus, { color: '#94A3B8' }]}>Not Linked</Text>
                        </View>

                        {/* YouTube Ads */}
                        <View style={styles.toolCard}>
                            <View style={[styles.toolIcon, { backgroundColor: '#FEE2E2' }]}>
                                <MaterialIcons name="play-circle-filled" size={24} color="#EF4444" />
                            </View>
                            <Text style={styles.toolName}>YouTube Ads</Text>
                            <Text style={[styles.toolStatus, { color: '#94A3B8' }]}>Configure</Text>
                        </View>

                        {/* Browse More */}
                        <TouchableOpacity style={[styles.toolCard, styles.browseCard]}>
                            <View style={styles.addIcon}>
                                <MaterialIcons name="add" size={24} color="#64748B" />
                            </View>
                            <Text style={styles.browseText}>BROWSE MORE</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* API & Webhooks Section */}
                <View style={styles.section}>
                    <View style={styles.apiCard}>
                        <View style={styles.apiHeader}>
                            <View style={styles.apiIcon}>
                                <MaterialIcons name="code" size={20} color="white" />
                            </View>
                            <Text style={styles.apiTitle}>API & Webhooks</Text>
                        </View>
                        <Text style={styles.apiLabel}>API ENDPOINT</Text>
                        <View style={styles.endpointContainer}>
                            <Text style={styles.endpointText}>api.leadbajaar.com/hooks/v1/user</Text>
                            <TouchableOpacity>
                                <MaterialIcons name="content-copy" size={18} color="#94A3B8" />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.developerButton}>
                            <Text style={styles.developerButtonText}>Developer Dashboard</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Bottom spacing */}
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
    },
    filtersContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 24,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    filterChipActive: {
        backgroundColor: '#1E293B',
        borderColor: '#1E293B',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    filterTextActive: {
        color: 'white',
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 13,
        color: '#94A3B8',
        marginBottom: 16,
    },
    platformCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    platformHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    platformName: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 8,
    },
    platformDescription: {
        fontSize: 13,
        color: '#64748B',
        lineHeight: 20,
        marginBottom: 16,
    },
    platformActions: {
        flexDirection: 'row',
        gap: 12,
    },
    settingsButton: {
        flex: 1,
        backgroundColor: '#3B82F6',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    settingsButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: 'white',
    },
    refreshButton: {
        width: 48,
        height: 48,
        backgroundColor: '#EFF6FF',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    configureButton: {
        backgroundColor: '#F8FAFC',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    configureButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    toolsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    toolCard: {
        width: '48%',
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    toolIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    toolName: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
        textAlign: 'center',
    },
    toolStatus: {
        fontSize: 11,
        fontWeight: '600',
        color: '#10B981',
    },
    browseCard: {
        borderWidth: 2,
        borderColor: '#E2E8F0',
        borderStyle: 'dashed',
        backgroundColor: '#FAFBFC',
    },
    addIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    browseText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    apiCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    apiHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    apiIcon: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#1E293B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    apiTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    apiLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    endpointContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    endpointText: {
        fontSize: 13,
        color: '#64748B',
    },
    developerButton: {
        backgroundColor: '#1E293B',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    developerButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: 'white',
    },
});
