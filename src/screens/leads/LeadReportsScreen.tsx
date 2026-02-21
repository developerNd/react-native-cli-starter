import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';

interface ReportCard {
    id: string;
    title: string;
    value: string;
    change: string;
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

const REPORT_CARDS: ReportCard[] = [
    { id: '1', title: 'Total Leads', value: '1,247', change: '+12%', isPositive: true, icon: 'people', color: COLORS.primary },
    { id: '2', title: 'Qualified Leads', value: '342', change: '+8%', isPositive: true, icon: 'verified', color: COLORS.success },
    { id: '3', title: 'Conversion Rate', value: '27.4%', change: '-2%', isPositive: false, icon: 'trending-up', color: COLORS.coral },
    { id: '4', title: 'Avg Response Time', value: '2.3h', change: '+15%', isPositive: false, icon: 'schedule', color: '#F59E0B' },
];

const LEAD_SOURCES: LeadSourceData[] = [
    { source: 'Website', count: 487, percentage: 39, color: COLORS.primary },
    { source: 'Facebook Ads', count: 312, percentage: 25, color: '#3B5998' },
    { source: 'Google Search', count: 249, percentage: 20, color: '#EA4335' },
    { source: 'Referrals', count: 124, percentage: 10, color: COLORS.success },
    { source: 'Others', count: 75, percentage: 6, color: '#94A3B8' },
];

export default function LeadReportsScreen() {
    const navigation = useNavigation();
    const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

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

    const renderLeadSource = (source: LeadSourceData) => (
        <View key={source.source} style={styles.sourceRow}>
            <View style={styles.sourceLeft}>
                <View style={[styles.sourceIndicator, { backgroundColor: source.color }]} />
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

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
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

                {/* Report Cards */}
                <View style={styles.reportCardsGrid}>
                    {REPORT_CARDS.map(renderReportCard)}
                </View>

                {/* Lead Sources Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Lead Sources</Text>
                        <TouchableOpacity>
                            <Text style={styles.sectionLink}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.sourcesList}>
                        {LEAD_SOURCES.map(renderLeadSource)}
                    </View>
                </View>

                {/* Team Performance Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Team Performance</Text>
                        <TouchableOpacity>
                            <Text style={styles.sectionLink}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.performanceCard}>
                        <View style={styles.performanceRow}>
                            <View style={styles.performanceMember}>
                                <View style={[styles.performanceAvatar, { backgroundColor: COLORS.primary }]}>
                                    <Text style={styles.performanceAvatarText}>AR</Text>
                                </View>
                                <View>
                                    <Text style={styles.performanceName}>Alex Rodriguez</Text>
                                    <Text style={styles.performanceRole}>Senior Sales Rep</Text>
                                </View>
                            </View>
                            <View style={styles.performanceStats}>
                                <Text style={styles.performanceValue}>24</Text>
                                <Text style={styles.performanceLabel}>Leads</Text>
                            </View>
                        </View>
                        <View style={styles.performanceRow}>
                            <View style={styles.performanceMember}>
                                <View style={[styles.performanceAvatar, { backgroundColor: COLORS.coral }]}>
                                    <Text style={styles.performanceAvatarText}>ST</Text>
                                </View>
                                <View>
                                    <Text style={styles.performanceName}>Sarah Thompson</Text>
                                    <Text style={styles.performanceRole}>Sales Manager</Text>
                                </View>
                            </View>
                            <View style={styles.performanceStats}>
                                <Text style={styles.performanceValue}>18</Text>
                                <Text style={styles.performanceLabel}>Leads</Text>
                            </View>
                        </View>
                    </View>
                </View>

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
});
