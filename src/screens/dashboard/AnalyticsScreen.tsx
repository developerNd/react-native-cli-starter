import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DimensionValue, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';
import { Skeleton } from '../../components/common/Skeleton';
import { getRevenueAnalytics, RevenueAnalytics } from '../../lib/api';
import { BarChart, PieChart } from 'react-native-gifted-charts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MONTHLY_TARGET = 100000;

type TimePeriod = 'Day' | 'Week' | 'Month' | 'Year';

export default function AnalyticsScreen(props: any) {
    const { user } = useAuth();
    const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('Month');
    const [loading, setLoading] = useState(true);
    const [analytics, setAnalytics] = useState<RevenueAnalytics | null>(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            setLoading(true);
            try {
                const data = await getRevenueAnalytics();
                if (data) setAnalytics(data);
            } catch (error) {
                console.error('Failed to fetch analytics:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, [selectedPeriod]);

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
            <ScreenHeader title="Analytics" showBack transparent />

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
                        <MaterialIcons name="tune" size={20} color={'#74777f'} />
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.miniCard}>
                        <Text style={styles.miniLabel}>REVENUE (MONTHLY)</Text>
                        {loading ? (
                            <View style={{ gap: 8 }}>
                                <Skeleton width={100} height={28} />
                                <Skeleton width={60} height={6} />
                            </View>
                        ) : (() => {
                            const currentMonthRevenue = analytics?.monthly_revenue?.[0]?.total || 0;
                            const percentage = Math.min(100, (currentMonthRevenue / MONTHLY_TARGET) * 100);
                            return (
                                <>
                                    <View style={styles.valueRow}>
                                        <Text style={styles.miniValue}>₹{((currentMonthRevenue) / 1000).toFixed(1)}k</Text>
                                        <Text style={styles.trendUp}>Target: 100k</Text>
                                    </View>
                                    <View style={styles.progressBar}>
                                        <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: COLORS.brand }]} />
                                    </View>
                                    <Text style={styles.progressText}>{percentage.toFixed(0)}% of target</Text>
                                </>
                            );
                        })()}
                    </View>
                    <View style={styles.miniCard}>
                        <Text style={styles.miniLabel}>DEAL PIPELINE</Text>
                        {loading ? (
                            <View style={{ gap: 8 }}>
                                <Skeleton width={100} height={28} />
                                <Skeleton width={60} height={6} />
                            </View>
                        ) : (
                            <>
                                <View style={styles.valueRow}>
                                    <Text style={styles.miniValue}>₹{((analytics?.total_revenue || 0) / 100000).toFixed(1)}L</Text>
                                    <Text style={styles.trendUpPink}>Total</Text>
                                </View>
                                <View style={styles.progressBar}>
                                    <View style={[styles.progressFill, { width: '65%', backgroundColor: '#EC4899' }]} />
                                </View>
                                <Text style={styles.progressText}>Active Deals: 24</Text>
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
                                <Text style={styles.mainValue}>₹{(analytics?.total_revenue || 0).toLocaleString()}</Text>
                            )}
                        </View>
                        <View style={styles.liveBadge}>
                            <View style={styles.liveDot} />
                            <Text style={styles.liveText}>LIVE</Text>
                        </View>
                    </View>

                    {/* Proper Line Chart */}
                    <View style={styles.chartWrapper}>
                        {loading ? (
                            <View style={styles.loadingChart}>
                                <ActivityIndicator color={COLORS.brand} />
                            </View>
                        ) : (() => {
                            let chartData: any[] = [];
                            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

                            if (selectedPeriod === 'Month') {
                                chartData = analytics?.monthly_revenue?.length
                                    ? [...analytics.monthly_revenue].reverse().map(m => ({
                                        value: Number(m.total) || 0,
                                        label: monthNames[Number(m.month) - 1] || '---',
                                        dataPointText: Number(m.total) > 0 ? `${(Number(m.total) / 1000).toFixed(1)}k` : undefined,
                                    }))
                                    : [{ value: 0, label: 'No Data' }];
                            } else if (selectedPeriod === 'Week') {
                                // Simulate weekly data from monthly
                                const currentTotal = Number(analytics?.monthly_revenue?.[0]?.total) || 0;
                                chartData = [
                                    { value: currentTotal * 0.2, label: 'W1' },
                                    { value: currentTotal * 0.3, label: 'W2' },
                                    { value: currentTotal * 0.25, label: 'W3' },
                                    { value: currentTotal * 0.25, label: 'W4' }
                                ];
                            } else if (selectedPeriod === 'Day') {
                                // Simulate daily data for last 7 days
                                const avg = (Number(analytics?.monthly_revenue?.[0]?.total) || 0) / 30;
                                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                                chartData = days.map(d => ({ value: avg * (0.8 + Math.random() * 0.4), label: d }));
                            } else {
                                // Year
                                chartData = [
                                    { value: (Number(analytics?.total_revenue) || 0) * 0.8, label: '2023' },
                                    { value: Number(analytics?.total_revenue) || 0, label: '2024' }
                                ];
                            }

                            const maxVal = Math.max(...chartData.map(d => d.value), 1000);

                            return (
                                <BarChart
                                    data={chartData}
                                    barWidth={22}
                                    noOfSections={4}
                                    barBorderRadius={6}
                                    frontColor={COLORS.brand}
                                    isAnimated
                                    animationDuration={1000}
                                    height={180}
                                    width={SCREEN_WIDTH - 80}
                                    maxValue={Math.max(maxVal * 1.2, MONTHLY_TARGET * 1.2)}
                                    spacing={selectedPeriod === 'Day' ? 20 : 35}
                                    initialSpacing={10}
                                    yAxisThickness={0}
                                    xAxisThickness={1}
                                    xAxisColor="#e1e2e4"
                                    yAxisLabelPrefix="₹"
                                    yAxisLabelWidth={40}
                                    yAxisTextStyle={{ color: '#74777f', fontSize: 10 }}
                                    xAxisLabelTextStyle={{ color: '#74777f', fontSize: 9, fontWeight: '700' }}

                                    // Trend Line
                                    showLine
                                    lineConfig={{
                                        color: '#F59E0B',
                                        thickness: 3,
                                        curved: true,
                                        hideDataPoints: true,
                                    }}

                                    // Target Line
                                    showReferenceLine1
                                    referenceLine1Position={MONTHLY_TARGET}
                                    referenceLine1Config={{
                                        color: 'rgba(239, 68, 68, 0.4)',
                                        dashWidth: 4,
                                        dashGap: 2,
                                        labelText: 'Target: 100k',
                                        labelTextStyle: { color: '#ba1a1a', fontSize: 8, fontWeight: '700' }
                                    }}
                                    renderTooltip={(item: any, index: number) => {
                                        return (
                                            <View style={styles.pointerLabel}>
                                                <Text style={styles.pointerText}>₹{item.value.toLocaleString()}</Text>
                                            </View>
                                        );
                                    }}
                                    activeOpacity={0.8}
                                />
                            );
                        })()}
                    </View>
                </View>

                {/* Lead Distribution Section */}
                <View style={styles.distributionCard}>
                    <Text style={styles.sectionTitle}>LEAD DISTRIBUTION (BY SOURCE)</Text>

                    <View style={styles.distributionContent}>
                        <View style={styles.pieContainer}>
                            {loading ? (
                                <Skeleton width={120} height={120} borderRadius={60} />
                            ) : (
                                <PieChart
                                    donut
                                    radius={70}
                                    innerRadius={50}
                                    data={analytics?.revenue_by_source?.map((s, idx) => ({
                                        value: Number(s.total) || 0,
                                        color: [COLORS.brand, '#10B981', '#EC4899', '#8B5CF6', '#F59E0B'][idx % 5],
                                        text: s.source
                                    })) || [{ value: 1, color: '#e1e2e4' }]}
                                    centerLabelComponent={() => (
                                        <View style={{ alignItems: 'center' }}>
                                            <Text style={styles.donutValue}>{analytics?.revenue_by_source?.length || 0}</Text>
                                            <Text style={styles.donutLabel}>SOURCES</Text>
                                        </View>
                                    )}
                                />
                            )}
                        </View>

                        <View style={styles.legend}>
                            {analytics?.revenue_by_source?.map((s, idx) => (
                                <View key={idx} style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: [COLORS.brand, '#10B981', '#EC4899', '#8B5CF6', '#F59E0B'][idx % 5] }]} />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.legendText} numberOfLines={1}>{s.source || 'Unknown'}</Text>
                                        <Text style={styles.legendSubtext}>₹{(Number(s.total) / 1000).toFixed(1)}k revenue</Text>
                                    </View>
                                    <Text style={styles.legendPercent}>{Math.round((Number(s.total) / (Number(analytics.total_revenue) || 1)) * 100)}%</Text>
                                </View>
                            ))}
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
                        { name: 'James Wilson', deals: 48, color: COLORS.brand, width: '85%' },
                        { name: 'Sarah Jenkins', deals: 36, color: '#8B5CF6', width: '65%' },
                        { name: user?.name || 'User', deals: 24, color: '#EC4899', width: '45%' },
                    ].map((performer, idx) => (
                        <View key={idx} style={styles.performerItem}>
                            <View style={styles.performerHeader}>
                                <View style={styles.performerInfo}>
                                    <Image
                                        source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(performer.name)}&background=random&color=fff` }}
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
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    tabsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 6,
        borderWidth: 1,
        borderColor: '#e1e2e4',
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
        backgroundColor: COLORS.brand,
    },
    tabText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#74777f',
    },
    tabTextActive: {
        color: '#ffffff',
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
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e1e2e4',
        elevation: 0,
    },
    miniLabel: {
        fontSize: 10,
        fontWeight: '900',
        color: '#74777f',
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
        fontWeight: '900',
        color: '#191c1e',
    },
    progressText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#74777f',
        marginTop: 6,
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
        backgroundColor: '#e1e2e4',
        borderRadius: 3,
        marginTop: 12,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    chartCard: {
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e1e2e4',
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
        color: '#74777f',
        letterSpacing: 1,
        marginBottom: 6,
    },
    mainValue: {
        fontSize: 28,
        fontWeight: '900',
        color: '#191c1e',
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
        backgroundColor: '#2850ce',
    },
    liveText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#2850ce',
    },
    chartWrapper: {
        height: 220,
        paddingTop: 10,
    },
    loadingChart: {
        height: 180,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pointerLabel: {
        backgroundColor: '#191c1e',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pointerText: {
        color: '#ffffff',
        fontWeight: '800',
        fontSize: 12,
    },
    pieContainer: {
        width: 140,
        height: 140,
        justifyContent: 'center',
        alignItems: 'center',
    },
    legendSubtext: {
        fontSize: 10,
        color: '#74777f',
        marginTop: 2,
    },
    distributionCard: {
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e1e2e4',
        elevation: 0,
    },
    distributionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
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
        color: '#191c1e',
    },
    donutLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: '#74777f',
        letterSpacing: 0.5,
    },
    legend: {
        flex: 1,
        minWidth: 140, // prevent squishing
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
        color: '#191c1e',
    },
    legendPercent: {
        fontSize: 12,
        fontWeight: '800',
        color: '#191c1e',
    },
    performersSection: {
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e1e2e4',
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
        color: '#74777f',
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
        borderColor: '#e1e2e4',
    },
    performerName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#191c1e',
    },
    dealsText: {
        fontSize: 13,
        fontWeight: '900',
    },
    performerProgressBar: {
        height: 8,
        backgroundColor: '#e1e2e4',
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
        color: '#74777f',
        letterSpacing: 1,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#2850ce',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 0,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
});

