import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import { DimensionValue, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { Skeleton } from '../../components/common/Skeleton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type TimePeriod = 'Day' | 'Week' | 'Month' | 'Year';

export default function AnalyticsScreen() {
    const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('Month');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate loading data
        setLoading(true);
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, [selectedPeriod]);

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Analytics" showBack />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Time Period Tabs */}
                <View style={styles.tabsContainer}>
                    <View style={styles.tabsRow}>
                        {(['Day', 'Week', 'Month', 'Year'] as TimePeriod[]).map((period) => (
                            <TouchableOpacity
                                key={period}
                                style={[styles.tab, selectedPeriod === period && styles.tabActive]}
                                onPress={() => setSelectedPeriod(period)}
                            >
                                <Text style={[styles.tabText, selectedPeriod === period && styles.tabTextActive]}>
                                    {period}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity style={styles.filterBtn}>
                        <MaterialIcons name="tune" size={20} color={COLORS.muted} />
                    </TouchableOpacity>
                </View>

                {/* Mini Stat Cards */}
                <View style={styles.statsRow}>
                    <View style={styles.miniCard}>
                        <Text style={styles.miniLabel}>REVENUE</Text>
                        {loading ? (
                            <View style={{ gap: 8 }}>
                                <Skeleton width={100} height={28} />
                                <Skeleton width={60} height={6} />
                            </View>
                        ) : (
                            <>
                                <View style={styles.valueRow}>
                                    <Text style={styles.miniValue}>$42.5k</Text>
                                    <Text style={styles.trendUp}>↑ 14%</Text>
                                </View>
                                <View style={styles.progressBar}>
                                    <View style={[styles.progressFill, { width: '70%', backgroundColor: COLORS.primary }]} />
                                </View>
                            </>
                        )}
                    </View>
                    <View style={styles.miniCard}>
                        <Text style={styles.miniLabel}>ACTIVE LEADS</Text>
                        {loading ? (
                            <View style={{ gap: 8 }}>
                                <Skeleton width={100} height={28} />
                                <Skeleton width={60} height={6} />
                            </View>
                        ) : (
                            <>
                                <View style={styles.valueRow}>
                                    <Text style={styles.miniValue}>1,284</Text>
                                    <Text style={styles.trendUpPink}>↑ 5.2%</Text>
                                </View>
                                <View style={styles.progressBar}>
                                    <View style={[styles.progressFill, { width: '45%', backgroundColor: '#EC4899' }]} />
                                </View>
                            </>
                        )}
                    </View>
                </View>

                {/* Sales Performance Card */}
                <View style={styles.chartCard}>
                    <View style={styles.chartHeader}>
                        <View>
                            <Text style={styles.cardLabel}>SALES PERFORMANCE</Text>
                            {loading ? (
                                <Skeleton width={150} height={34} style={{ marginTop: 4 }} />
                            ) : (
                                <Text style={styles.mainValue}>$42,500.00</Text>
                            )}
                        </View>
                        <View style={styles.liveBadge}>
                            <View style={styles.liveDot} />
                            <Text style={styles.liveText}>LIVE</Text>
                        </View>
                    </View>

                    {/* Custom Line Chart */}
                    <View style={styles.chartContainer}>
                        <View style={styles.chartArea}>
                            {loading ? (
                                <View style={styles.chartBarsContainer}>
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Skeleton key={i} width={`${15}%`} height={`${20 + Math.random() * 60}%`} borderRadius={8} />
                                    ))}
                                </View>
                            ) : (
                                <View style={styles.chartBarsContainer}>
                                    <View style={[styles.chartBar, { height: '60%' }]} />
                                    <View style={[styles.chartBar, { height: '75%' }]} />
                                    <View style={[styles.chartBar, { height: '90%' }]} />
                                    <View style={[styles.chartBar, { height: '80%' }]} />
                                    <View style={[styles.chartBar, { height: '90%' }]} />
                                </View>
                            )}
                        </View>
                        <View style={styles.chartLabels}>
                            <Text style={styles.chartLabel}>JUL 01</Text>
                            <Text style={styles.chartLabel}>JUL 08</Text>
                            <Text style={styles.chartLabel}>JUL 15</Text>
                            <Text style={styles.chartLabel}>JUL 22</Text>
                            <Text style={styles.chartLabel}>JUL 30</Text>
                        </View>
                    </View>
                </View>

                {/* Lead Distribution Section */}
                <View style={styles.distributionCard}>
                    <Text style={styles.sectionTitle}>LEAD DISTRIBUTION</Text>

                    <View style={styles.distributionContent}>
                        <View style={styles.pieChartContainer}>
                            <View style={styles.donutChart}>
                                <View style={[styles.donutSegment, { backgroundColor: '#3B82F6', width: '45%' }]} />
                                <View style={[styles.donutSegment, { backgroundColor: '#10B981', width: '30%' }]} />
                                <View style={[styles.donutSegment, { backgroundColor: '#EC4899', width: '15%' }]} />
                                <View style={[styles.donutSegment, { backgroundColor: '#E5E7EB', width: '10%' }]} />
                            </View>
                            <View style={styles.donutCenter}>
                                <Text style={styles.donutValue}>1.2k</Text>
                                <Text style={styles.donutLabel}>GROWTH</Text>
                            </View>
                        </View>

                        <View style={styles.legend}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
                                <Text style={styles.legendText}>Direct Sales</Text>
                                <Text style={styles.legendPercent}>45%</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                                <Text style={styles.legendText}>Social Ads</Text>
                                <Text style={styles.legendPercent}>30%</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: '#EC4899' }]} />
                                <Text style={styles.legendText}>Referrals</Text>
                                <Text style={styles.legendPercent}>15%</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Top Performers Section */}
                <View style={styles.performersSection}>
                    <View style={styles.performersHeader}>
                        <Text style={styles.sectionTitle}>TOP PERFORMERS</Text>
                        <View style={styles.dealsBadge}>
                            <Text style={styles.dealsLabel}>DEALS</Text>
                        </View>
                    </View>

                    {[
                        { name: 'James Wilson', deals: 48, color: '#3B82F6', width: '85%' },
                        { name: 'Sarah Jenkins', deals: 36, color: '#8B5CF6', width: '65%' },
                        { name: 'Alex Rivera', deals: 24, color: '#EC4899', width: '45%' },
                    ].map((performer, idx) => (
                        <View key={idx} style={styles.performerItem}>
                            <View style={styles.performerHeader}>
                                <View style={styles.performerInfo}>
                                    <Image
                                        source={{ uri: `https://picsum.photos/seed/${performer.name}/50/50` }}
                                        style={styles.performerAvatar}
                                    />
                                    <Text style={styles.performerName}>{performer.name}</Text>
                                </View>
                                <Text style={[styles.dealsText, { color: performer.color }]}>{performer.deals}</Text>
                            </View>
                            <View style={styles.performerProgressBar}>
                                <View style={[styles.performerProgressFill, { width: performer.width as DimensionValue, backgroundColor: performer.color }]} />
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.syncFooter}>
                    <View style={styles.syncDot} />
                    <Text style={styles.syncText}>GLOBAL ENGINE SYNC • ACTIVE</Text>
                </View>

                <View style={{ height: 80 }} />
            </ScrollView>

            <TouchableOpacity style={styles.fab}>
                <MaterialIcons name="add" size={28} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollContent: {
        padding: 20,
    },
    tabsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 6,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    tabsRow: {
        flexDirection: 'row',
        flex: 1,
        gap: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: COLORS.primary,
    },
    tabText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.muted,
    },
    tabTextActive: {
        color: COLORS.white,
    },
    filterBtn: {
        padding: 10,
        marginLeft: 8,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 20,
    },
    miniCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 0,
    },
    miniLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.muted,
        letterSpacing: 1,
        marginBottom: 8,
    },
    valueRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
    },
    miniValue: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    trendUp: {
        fontSize: 10,
        fontWeight: '800',
        color: '#22C55E',
    },
    trendUpPink: {
        fontSize: 10,
        fontWeight: '800',
        color: '#EC4899',
    },
    progressBar: {
        height: 6,
        backgroundColor: '#F1F5F9',
        borderRadius: 3,
        marginTop: 12,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    chartCard: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 0,
    },
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    cardLabel: {
        fontSize: 11,
        fontWeight: '900',
        color: COLORS.muted,
        letterSpacing: 1,
        marginBottom: 6,
    },
    mainValue: {
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.text,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.1)',
        gap: 6,
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: COLORS.primary,
    },
    liveText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
    },
    chartContainer: {
        height: 200,
    },
    chartLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        marginTop: 8,
    },
    chartLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.muted,
    },
    chartArea: {
        height: 150,
        backgroundColor: 'rgba(59, 130, 246, 0.03)',
        borderRadius: 16,
        padding: 16,
        marginBottom: 8,
    },
    chartBarsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '100%',
        gap: 8,
    },
    chartBar: {
        flex: 1,
        backgroundColor: COLORS.primary,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        minHeight: 20,
    },
    distributionCard: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 0,
    },
    distributionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24,
    },
    pieChartContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    donutChart: {
        flexDirection: 'row',
        width: 120,
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    donutSegment: {
        height: '100%',
    },
    donutCenter: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    donutValue: {
        fontSize: 20,
        fontWeight: '900',
        color: COLORS.text,
    },
    donutLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 0.5,
    },
    legend: {
        flex: 1,
        gap: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    legendText: {
        flex: 1,
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    legendPercent: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.text,
    },
    performersSection: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 0,
    },
    performersHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '900',
        color: COLORS.muted,
        letterSpacing: 1,
    },
    dealsBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    dealsLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: '#8B5CF6',
        letterSpacing: 0.5,
    },
    performerItem: {
        marginBottom: 20,
    },
    performerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    performerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    performerAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    performerName: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
    },
    dealsText: {
        fontSize: 13,
        fontWeight: '900',
    },
    performerProgressBar: {
        height: 8,
        backgroundColor: '#F1F5F9',
        borderRadius: 4,
        overflow: 'hidden',
    },
    performerProgressFill: {
        height: '100%',
        borderRadius: 4,
    },
    syncFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
    },
    syncDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10B981',
    },
    syncText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 1,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 0,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
});
