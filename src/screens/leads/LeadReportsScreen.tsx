import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';
import { getLeadStats, LeadAnalytics } from '../../lib/api';

interface ReportCard {
    id: string;
    title: string;
    value: string;
    change: string | number;
    isPositive: boolean;
    icon: string;
    color: string;
}

interface LeadSourceData {
    source: string;
    count: number;
    percentage: number;
    color: string;
}

const SOURCE_COLORS = [COLORS.primary, '#3B5998', '#EA4335', COLORS.success, '#F59E0B', '#8B5CF6', '#94A3B8'];

export default function LeadReportsScreen() {
    const navigation = useNavigation();
    const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');
    const [stats, setStats] = useState<LeadAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const data = await getLeadStats(selectedPeriod);
            if (data) setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [selectedPeriod]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    const getReportCards = (data: LeadAnalytics | null): ReportCard[] => {
        if (!data) return [];
        return [
            {
                id: '1',
                title: 'Total Leads',
                value: data.total_leads.value.toLocaleString(),
                change: data.total_leads.change >= 0 ? `+${data.total_leads.change}%` : `${data.total_leads.change}%`,
                isPositive: data.total_leads.change >= 0,
                icon: 'people',
                color: COLORS.primary
            },
            {
                id: '2',
                title: 'Qualified Leads',
                value: data.qualified_leads.value.toLocaleString(),
                change: data.qualified_leads.change !== null ? (data.qualified_leads.change >= 0 ? `+${data.qualified_leads.change}%` : `${data.qualified_leads.change}%`) : '0%',
                isPositive: (data.qualified_leads.change || 0) >= 0,
                icon: 'verified',
                color: COLORS.success
            },
            {
                id: '3',
                title: 'Conversion Rate',
                value: `${data.conversion_rate.value}%`,
                change: data.conversion_rate.change !== null ? (data.conversion_rate.change >= 0 ? `+${data.conversion_rate.change}%` : `${data.conversion_rate.change}%`) : '0%',
                isPositive: (data.conversion_rate.change || 0) >= 0,
                icon: 'trending-up',
                color: COLORS.coral
            },
            {
                id: '4',
                title: 'Lead Sources',
                value: data.source_breakdown.length.toString(),
                change: 'Active',
                isPositive: true,
                icon: 'source',
                color: '#F59E0B'
            },
        ];
    };

    const renderReportCard = (card: ReportCard) => (
        <View key={card.id} style={styles.reportCard}>
            <View style={[styles.cardIcon, { backgroundColor: `${card.color}15` }]}>
                <MaterialIcons name={card.icon as any} size={24} color={card.color} />
            </View>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardValue}>{card.value}</Text>
            <View style={styles.cardChange}>
                <MaterialIcons
                    name={card.isPositive ? 'arrow-upward' : 'arrow-downward'}
                    size={16}
                    color={card.isPositive ? COLORS.success : COLORS.danger}
                />
                <Text style={[
                    styles.cardChangeText,
                    { color: card.isPositive ? COLORS.success : COLORS.danger }
                ]}>
                    {card.change}
                </Text>
                <Text style={styles.cardChangePeriod}>vs last {selectedPeriod}</Text>
            </View>
        </View>
    );

    const renderLeadSource = (source: any, index: number) => (
        <View key={source.source} style={styles.sourceRow}>
            <View style={styles.sourceLeft}>
                <View style={[styles.sourceIndicator, { backgroundColor: SOURCE_COLORS[index % SOURCE_COLORS.length] }]} />
                <Text style={styles.sourceName}>{source.source}</Text>
            </View>
            <View style={styles.sourceRight}>
                <Text style={styles.sourceCount}>{source.count}</Text>
                <View style={styles.sourcePercentage}>
                    <Text style={styles.sourcePercentageText}>{source.percentage}%</Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Lead Reports" showBack />

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />
                }
            >
                {/* Period Selector */}
                <View style={styles.periodSelector}>
                    {(['week', 'month', 'year'] as const).map((period) => (
                        <TouchableOpacity
                            key={period}
                            style={[
                                styles.periodButton,
                                selectedPeriod === period && styles.periodButtonActive
                            ]}
                            onPress={() => setSelectedPeriod(period)}
                        >
                            <Text style={[
                                styles.periodButtonText,
                                selectedPeriod === period && styles.periodButtonTextActive
                            ]}>
                                {period.charAt(0).toUpperCase() + period.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {loading && !refreshing ? (
                    <View style={styles.loaderContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : (
                    <>
                        {/* Report Cards */}
                        <View style={styles.reportCardsGrid}>
                            {getReportCards(stats).map(renderReportCard)}
                        </View>

                        {/* Lead Sources Section */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Lead Sources</Text>
                            </View>
                            <View style={styles.sourcesList}>
                                {stats?.source_breakdown.length ? stats.source_breakdown.map((s, i) => renderLeadSource(s, i)) : (
                                    <Text style={styles.emptyText}>No source data available</Text>
                                )}
                            </View>
                        </View>

                        {/* Growth Section */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Lead Growth</Text>
                            </View>
                            <View style={styles.sourcesList}>
                                {stats?.recent_growth.length ? stats.recent_growth.map((g, i) => (
                                    <View key={i} style={styles.sourceRow}>
                                        <Text style={styles.sourceName}>{g.label}</Text>
                                        <Text style={styles.sourceCount}>{g.count} Leads</Text>
                                    </View>
                                )) : (
                                    <Text style={styles.emptyText}>No growth data available</Text>
                                )}
                            </View>
                        </View>
                    </>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollView: {
        flex: 1,
    },
    periodSelector: {
        flexDirection: 'row',
        padding: SPACING.xl,
        gap: SPACING.sm,
    },
    periodButton: {
        flex: 1,
        height: 40,
        borderRadius: BORDER_RADIUS.lg,
        backgroundColor: COLORS.white,
        borderWidth: 2,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    periodButtonActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    periodButtonText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.textSecondary,
    },
    periodButtonTextActive: {
        color: COLORS.white,
    },
    reportCardsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: SPACING.xl,
        gap: SPACING.md,
    },
    reportCard: {
        width: '48%',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    cardTitle: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardValue: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    cardChange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    cardChangeText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.bold,
    },
    cardChangePeriod: {
        fontSize: FONT_SIZES.xs,
        color: '#94A3B8',
    },
    section: {
        padding: SPACING.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
    },
    sectionLink: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.primary,
    },
    sourcesList: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    sourceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    sourceLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    sourceIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    sourceName: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    sourceRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    sourceCount: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    sourcePercentage: {
        backgroundColor: COLORS.background,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: BORDER_RADIUS.md,
    },
    sourcePercentageText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.textSecondary,
    },
    performanceCard: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: SPACING.md,
    },
    performanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
    },
    performanceMember: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    performanceAvatar: {
        width: 44,
        height: 44,
        borderRadius: BORDER_RADIUS.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    performanceAvatarText: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.white,
    },
    performanceName: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
    },
    performanceRole: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textSecondary,
    },
    performanceStats: {
        alignItems: 'flex-end',
    },
    performanceValue: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.primary,
    },
    performanceLabel: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textSecondary,
    },
    loaderContainer: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        textAlign: 'center',
        paddingVertical: SPACING.xl,
    },
});
