import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';

export default function AIChatbotScreen() {
    const navigation = useNavigation<any>();

    const chatbots = [
        {
            id: '1',
            name: 'Lead Qualification Bot',
            description: 'Automatically qualifies leads based on team size and budget',
            status: 'active',
            statusColor: '#10B981',
            conversations: 342,
            conversionRate: '68%',
            lastUpdated: '2m ago',
            icon: 'flash-on',
            iconBg: '#3B82F6',
        },
        {
            id: '2',
            name: 'Support Assistant',
            description: 'Handles common customer questions and routes to agents',
            status: 'active',
            statusColor: '#10B981',
            conversations: 1248,
            conversionRate: '45%',
            lastUpdated: '1h ago',
            icon: 'support-agent',
            iconBg: '#10B981',
        },
        {
            id: '3',
            name: 'Product Demo Scheduler',
            description: 'Books demo calls and syncs with calendar',
            status: 'draft',
            statusColor: '#94A3B8',
            conversations: 0,
            conversionRate: '—',
            lastUpdated: '3d ago',
            icon: 'event',
            iconBg: '#6366F1',
        },
        {
            id: '4',
            name: 'Pricing Inquiry Bot',
            description: 'Provides pricing info and generates custom quotes',
            status: 'paused',
            statusColor: '#F59E0B',
            conversations: 89,
            conversionRate: '52%',
            lastUpdated: '5d ago',
            icon: 'attach-money',
            iconBg: '#F59E0B',
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="AI Chatbots" showBack />

            {/* Stats Cards */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>1,679</Text>
                    <Text style={styles.statLabel}>Total Conversations</Text>
                    <View style={styles.statChange}>
                        <MaterialIcons name="trending-up" size={14} color="#10B981" />
                        <Text style={styles.statChangeText}>+12%</Text>
                    </View>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>56%</Text>
                    <Text style={styles.statLabel}>Avg Conversion</Text>
                    <View style={styles.statChange}>
                        <MaterialIcons name="trending-up" size={14} color="#10B981" />
                        <Text style={styles.statChangeText}>+8%</Text>
                    </View>
                </View>
            </View>

            {/* Chatbots List */}
            <ScrollView style={styles.chatbotsList} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>Your Chatbots</Text>

                {chatbots.map((bot) => (
                    <TouchableOpacity
                        key={bot.id}
                        style={styles.botCard}
                        onPress={() => navigation.navigate('ChatBotBuilder')}
                    >
                        <View style={styles.botHeader}>
                            <View style={[styles.botIcon, { backgroundColor: bot.iconBg }]}>
                                <MaterialIcons name={bot.icon as any} size={24} color="white" />
                            </View>
                            <View style={styles.botInfo}>
                                <View style={styles.botTitleRow}>
                                    <Text style={styles.botName}>{bot.name}</Text>
                                    <View style={[styles.statusDot, { backgroundColor: bot.statusColor }]} />
                                </View>
                                <Text style={styles.botDescription}>{bot.description}</Text>
                            </View>
                        </View>

                        <View style={styles.botStats}>
                            <View style={styles.botStat}>
                                <MaterialIcons name="chat-bubble-outline" size={16} color="#94A3B8" />
                                <Text style={styles.botStatValue}>{bot.conversations}</Text>
                                <Text style={styles.botStatLabel}>conversations</Text>
                            </View>
                            <View style={styles.botStatDivider} />
                            <View style={styles.botStat}>
                                <MaterialIcons name="trending-up" size={16} color="#94A3B8" />
                                <Text style={styles.botStatValue}>{bot.conversionRate}</Text>
                                <Text style={styles.botStatLabel}>conversion</Text>
                            </View>
                        </View>

                        <View style={styles.botFooter}>
                            <Text style={styles.botUpdated}>Updated {bot.lastUpdated}</Text>
                            <View style={styles.botActions}>
                                <TouchableOpacity style={styles.botActionButton}>
                                    <MaterialIcons name="bar-chart" size={18} color="#64748B" />
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.botActionButton}>
                                    <MaterialIcons name="settings" size={18} color="#64748B" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}

                {/* Create New Bot Card */}
                <TouchableOpacity
                    style={[styles.botCard, styles.createBotCard]}
                    onPress={() => navigation.navigate('ChatBotBuilder')}
                >
                    <View style={styles.createBotIcon}>
                        <MaterialIcons name="add" size={32} color="#3B82F6" />
                    </View>
                    <Text style={styles.createBotText}>Create New Chatbot</Text>
                    <Text style={styles.createBotSubtext}>Build a custom bot from scratch or use a template</Text>
                </TouchableOpacity>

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
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    statValue: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.primary,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#94A3B8',
        marginBottom: 8,
    },
    statChange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statChangeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#10B981',
    },
    chatbotsList: {
        flex: 1,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
        marginTop: 8,
        marginBottom: 16,
    },
    botCard: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    botHeader: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 12,
    },
    botIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    botInfo: {
        flex: 1,
    },
    botTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    botName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    botDescription: {
        fontSize: 13,
        color: '#64748B',
        lineHeight: 18,
    },
    botStats: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
    },
    botStat: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    botStatDivider: {
        width: 1,
        backgroundColor: '#F1F5F9',
        marginHorizontal: 12,
    },
    botStatValue: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
    botStatLabel: {
        fontSize: 12,
        color: '#94A3B8',
    },
    botFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    botUpdated: {
        fontSize: 12,
        color: '#94A3B8',
    },
    botActions: {
        flexDirection: 'row',
        gap: 8,
    },
    botActionButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    createBotCard: {
        alignItems: 'center',
        paddingVertical: 32,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        borderStyle: 'dashed',
    },
    createBotIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    createBotText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 4,
    },
    createBotSubtext: {
        fontSize: 13,
        color: '#94A3B8',
        textAlign: 'center',
    },
});
