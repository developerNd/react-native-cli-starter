import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/Ionicons';
import { getLeads, getMeetings, Meeting, getRevenueAnalytics, RevenueAnalytics, getUnreadNotificationsCount } from '../../lib/api';
import { Skeleton } from '../../components/common/Skeleton';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function DashboardScreen() {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const [activeLeadsCount, setActiveLeadsCount] = useState<number>(0);
    const [closedDealsCount, setClosedDealsCount] = useState<number>(0);
    const [upcomingEvents, setUpcomingEvents] = useState<Meeting[]>([]);
    const [upcomingMeetingsCount, setUpcomingMeetingsCount] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState<RevenueAnalytics | null>(null);
    const [unreadCount, setUnreadCount] = useState<number>(0);

    const { user, syncFcmToken } = useAuth();
    
    // Quick actions matching the original logic, mapped to the new UI style
    const quickActions = [
        { name: 'Add Lead', icon: 'person-add', path: 'Leads' },
        { name: 'Bot', icon: 'smart-toy', path: 'Bot' },
        { name: 'Connect', icon: 'settings-input-component', path: 'Integrations' },
        { name: 'Reports', icon: 'assessment', path: 'LeadReports' }
    ];

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            const [leadsRes, dealsRes, meetingsRes, revenueRes, unreadRes] = await Promise.all([
                getLeads({ per_page: 1 }),
                getLeads({ stage: ['Deal Closed', 'Payment Received'], per_page: 1 }),
                getMeetings({ type: 'all', per_page: 200 }),
                getRevenueAnalytics(),
                getUnreadNotificationsCount()
            ]);

            if (leadsRes) {
                setActiveLeadsCount(leadsRes.total || leadsRes.meta?.total || 0);
            }
            if (dealsRes) {
                setClosedDealsCount(dealsRes.total || dealsRes.meta?.total || 0);
            }
            if (meetingsRes) {
                const rawMeetings = Array.isArray(meetingsRes) ? meetingsRes : (meetingsRes.data || []);
                const filtered = rawMeetings
                    .filter((m: Meeting) => new Date(m.start_time) > new Date())
                    .sort((a: Meeting, b: Meeting) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
                setUpcomingMeetingsCount(filtered.length);
                setUpcomingEvents(filtered.slice(0, 2));
            }
            if (revenueRes) {
                setRevenueData(revenueRes);
            }
            if (unreadRes) {
                setUnreadCount(unreadRes.count || 0);
            }
        } catch (error: any) {
            if (error?.response?.status === 402 || error?.response?.status === 403 || error?.message?.includes('subscription')) {
                return;
            }
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchDashboardData();
            syncFcmToken();
        }, [fetchDashboardData, syncFcmToken])
    );

    // Derived values for the UI
    const monthlyRevenue = revenueData?.total_revenue || 0;
    const targetRevenue = 100000; // From mockup
    const revenueProgress = Math.min(Math.round((monthlyRevenue / targetRevenue) * 100), 100);

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Image 
                        source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=f93822&color=ffffff` }} 
                        style={styles.avatar} 
                    />
                    <View style={styles.headerTitles}>
                        <Text style={styles.headerRole}>{user?.role || 'Admin'}</Text>
                        <Text style={styles.headerName}>{user?.name || 'User'}</Text>
                    </View>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity onPress={() => navigation.navigate('Search')}>
                        <MaterialIcons name="search" size={24} color="#1b1b1f" style={styles.iconSpaced} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                        <Icon name="notifications-outline" size={24} color="#1b1b1f" />
                        {unreadCount > 0 && <View style={styles.notificationDot} />}
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Hero Section (Replaces Greeting & Revenue) */}
                <View style={styles.heroCard}>
                    <View style={styles.heroTopSection}>
                        <View style={styles.heroTextContent}>
                            <Text style={styles.heroTitle}>
                                Welcome Back,{'\n'}<Text style={{ color: COLORS.brand }}>{user?.name?.split(' ')[0] || 'User'}!</Text> 👋
                            </Text>
                            <Text style={styles.heroSubtitle}>
                                Here's a snapshot{'\n'}of your business today.
                            </Text>
                        </View>
                        <Image 
                            source={require('../../assets/images/hero_illustration.png')} 
                            style={styles.heroIllustration} 
                        />
                    </View>

                    <View style={styles.heroMetricsRow}>
                        {/* Metric 1 */}
                        <View style={[styles.heroMetricCard, { marginRight: 12 }]}>
                            <View style={styles.heroMetricTopRow}>
                                <View style={styles.heroMetricIconBox}>
                                    <MaterialIcons name="people-outline" size={24} color={COLORS.brand} />
                                </View>
                                <View style={styles.heroMetricTitleBox}>
                                    <Text style={styles.heroMetricTitle}>Total Leads</Text>
                                    <Text style={styles.heroMetricValue}>{loading ? '...' : activeLeadsCount}</Text>
                                </View>
                            </View>
                            <View style={styles.heroTrendRow}>
                                <MaterialIcons name="arrow-upward" size={16} color="#10B981" />
                                <Text style={styles.heroTrendTextGreen}>12% <Text style={styles.heroTrendSub}>vs last 7 days</Text></Text>
                            </View>
                        </View>

                        {/* Metric 2 */}
                        <View style={styles.heroMetricCard}>
                            <View style={styles.heroMetricTopRow}>
                                <View style={styles.heroMetricIconBox}>
                                    <Icon name="calendar-outline" size={24} color={COLORS.brand} />
                                </View>
                                <View style={styles.heroMetricTitleBox}>
                                    <Text style={styles.heroMetricTitle}>Upcoming Meetings</Text>
                                    <Text style={styles.heroMetricValue}>{loading ? '...' : upcomingMeetingsCount}</Text>
                                </View>
                            </View>
                            <View style={styles.heroTrendRow}>
                                <MaterialIcons name="arrow-upward" size={16} color={COLORS.brand} />
                                <Text style={styles.heroTrendTextRed}>8% <Text style={styles.heroTrendSub}>vs last 7 days</Text></Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.heroActionsRow}>
                        <TouchableOpacity 
                            style={styles.heroPrimaryBtnFull}
                            onPress={() => navigation.navigate('Leads')}
                        >
                            <View style={styles.heroPrimaryBtnIconBoxRound}>
                                <MaterialIcons name="add" size={20} color={COLORS.brand} />
                            </View>
                            <Text style={styles.heroPrimaryBtnTextCenter}>Add New Lead</Text>
                            <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.bottomContent}>
                    {/* Quick Actions */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Quick Actions</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll} contentContainerStyle={styles.actionsContainer}>
                            {quickActions.map((action, idx) => (
                                <TouchableOpacity 
                                    key={action.name}
                                    style={[styles.actionBtn, idx === 0 ? styles.actionBtnPrimary : styles.actionBtnSecondary]}
                                    onPress={() => navigation.navigate(action.path as any)}
                                >
                                    <MaterialIcons 
                                        name={action.icon as any} 
                                        size={18} 
                                        color={idx === 0 ? COLORS.brand : '#1b1b1f'} 
                                    />
                                    <Text style={[styles.actionBtnText, { color: idx === 0 ? COLORS.brand : '#1b1b1f' }]}>
                                        {action.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                {/* Automation Health */}
                <View style={styles.cardSection}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Automation Health</Text>
                        <TouchableOpacity style={styles.cardLink}>
                            <Text style={styles.cardLinkText}>Details</Text>
                            <MaterialIcons name="chevron-right" size={16} color={COLORS.brand} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.emptyStateContainer}>
                        <Text style={styles.emptyStateText}>Automation metrics not available</Text>
                    </View>
                </View>

                {/* Pipeline Snapshot */}
                <View style={styles.cardSection}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Pipeline Snapshot</Text>
                        <TouchableOpacity style={styles.cardLink}>
                            <Text style={styles.cardLinkText}>View all</Text>
                            <MaterialIcons name="chevron-right" size={16} color={COLORS.brand} />
                        </TouchableOpacity>
                    </View>
                    
                    <View style={styles.emptyStateContainer}>
                        <Text style={styles.emptyStateText}>Pipeline data is currently unavailable</Text>
                    </View>
                </View>

                {/* Team Performance */}
                <View style={styles.cardSection}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Team Performance</Text>
                        <TouchableOpacity style={styles.cardLink}>
                            <Text style={styles.cardLinkText}>Leaderboard</Text>
                            <MaterialIcons name="chevron-right" size={16} color={COLORS.brand} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.emptyStateContainer}>
                        <Text style={styles.emptyStateText}>Team leaderboard not available</Text>
                    </View>
                </View>

                {/* Recent Activity / Upcoming Events */}
                <View style={styles.cardSection}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>{upcomingEvents.length > 0 ? "Upcoming Meetings" : "Recent Activity"}</Text>
                        <TouchableOpacity style={styles.cardLink} onPress={() => navigation.navigate('Meetings')}>
                            <Text style={styles.cardLinkText}>See all</Text>
                            <MaterialIcons name="chevron-right" size={16} color={COLORS.brand} />
                        </TouchableOpacity>
                    </View>
                    
                    <View style={styles.activityList}>
                        <View style={styles.timelineLine} />
                        
                        {loading ? (
                             <View style={{ gap: 16 }}>
                                <Skeleton height={40} borderRadius={8} />
                                <Skeleton height={40} borderRadius={8} />
                             </View>
                        ) : upcomingEvents.length > 0 ? (
                            upcomingEvents.map((event, index) => (
                                <View key={event.id} style={styles.activityItem}>
                                    <View style={styles.activityIconWrapper}>
                                        <MaterialIcons name="event-available" size={16} color={COLORS.brand} />
                                    </View>
                                    <TouchableOpacity style={styles.activityContent} onPress={() => navigation.navigate('MeetingDetails', { meeting: event })}>
                                        <Text style={styles.activityText}>Meeting: <Text style={styles.activityBold}>{event.title}</Text></Text>
                                        <Text style={styles.activityTime}>{new Date(event.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                        ) : (
                            <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                                <Text style={{ color: '#44464f', fontSize: 14 }}>No recent activity to show.</Text>
                            </View>
                        )}
                    </View>
                </View>
                </View>

            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
        backgroundColor: 'transparent',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    headerTitles: {
        marginLeft: 12,
    },
    headerRole: {
        fontSize: 12,
        color: '#44464f',
    },
    headerName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1b1b1f',
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconSpaced: {
        marginRight: 16,
    },
    notificationDot: {
        position: 'absolute',
        top: 2,
        right: 2,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.brand,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    bottomContent: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40,
        minHeight: SCREEN_WIDTH, // ensure it covers bottom if content is short
    },
    heroCard: {
        backgroundColor: COLORS.brandLight,
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    heroTopSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    heroTextContent: {
        flex: 1,
    },
    heroIllustration: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
        marginLeft: 12,
    },
    heroTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: '#171C24',
    },
    heroSubtitle: {
        fontSize: 15,
        color: '#6B6F76',
        marginTop: 12,
        lineHeight: 24,
    },
    heroMetricsRow: {
        flexDirection: 'row',
        marginTop: 24,
    },
    heroMetricCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.03)',
    },
    heroMetricTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    heroMetricIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(232, 76, 58, 0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    heroMetricTitleBox: {
        flex: 1,
    },
    heroMetricTitle: {
        fontSize: 13,
        color: '#6B6F76',
        fontWeight: '500',
    },
    heroMetricValue: {
        fontSize: 24,
        fontWeight: '900',
        color: '#171C24',
        marginTop: 2,
    },
    heroTrendRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    heroTrendTextGreen: {
        fontSize: 12,
        fontWeight: '700',
        color: '#10B981',
        marginLeft: 4,
    },
    heroTrendTextRed: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.brand,
        marginLeft: 4,
    },
    heroTrendSub: {
        fontWeight: '400',
        color: '#9CA3AF',
    },
    heroActionsRow: {
        flexDirection: 'row',
        marginTop: 16,
    },
    heroPrimaryBtnFull: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: COLORS.brand,
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    heroPrimaryBtnIconBoxRound: {
        backgroundColor: '#FFFFFF',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroPrimaryBtnTextCenter: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        flex: 1,
        textAlign: 'center',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#171C24',
        marginBottom: 12,
    },
    horizontalScroll: {
        marginHorizontal: -20,
    },
    actionsContainer: {
        paddingHorizontal: 20,
        gap: 12,
        flexDirection: 'row',
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 100, // Pill shape
        borderWidth: 1,
    },
    actionBtnPrimary: {
        backgroundColor: '#FFFFFF',
        borderColor: COLORS.brand,
    },
    actionBtnSecondary: {
        backgroundColor: '#FDFDFD',
        borderColor: '#E5E7EB',
    },
    actionBtnText: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
    cardSection: {
        backgroundColor: '#FDFDFD',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#171C24',
    },
    cardLink: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardLinkText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.brand,
    },
    automationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    botStatus: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pingDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#12B76A',
        marginRight: 8,
    },
    botStatusText: {
        fontSize: 12,
        color: '#1b1b1f',
    },
    botStats: {
        flexDirection: 'row',
        gap: 16,
    },
    botStatCol: {
        alignItems: 'flex-end',
    },
    botStatValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1b1b1f',
    },
    botStatLabel: {
        fontSize: 12,
        color: '#44464f',
    },
    pipelineBar: {
        flexDirection: 'row',
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
        gap: 2,
        marginBottom: 12,
    },
    pipelineSeg: {
        height: '100%',
    },
    pipelineLegend: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
    },
    legendDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    legendText: {
        fontSize: 12,
        color: '#171C24',
    },
    perfRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 12,
    },
    perfRank: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FDFDFD',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    perfRankText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#171C24',
    },
    perfDetails: {
        flex: 1,
    },
    perfTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#171C24',
        marginBottom: 4,
    },
    perfDesc: {
        fontSize: 12,
        color: '#6B6F76',
    },
    emptyStateContainer: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateImage: {
        width: 100,
        height: 100,
        resizeMode: 'contain',
        marginBottom: 12,
    },
    emptyStateText: {
        color: '#6B6F76',
        fontSize: 14,
        fontWeight: '500',
    },
    activityList: {
        position: 'relative',
    },
    timelineLine: {
        position: 'absolute',
        left: 15,
        top: 8,
        bottom: 16,
        width: 2,
        backgroundColor: '#E5E7EB',
    },
    activityItem: {
        flexDirection: 'row',
        marginBottom: 16,
        zIndex: 1,
    },
    activityIconWrapper: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(232, 76, 58, 0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    activityContent: {
        flex: 1,
        justifyContent: 'center',
    },
    activityText: {
        fontSize: 14,
        color: '#1b1b1f',
    },
    activityBold: {
        fontWeight: 'bold',
    },
    activityTime: {
        fontSize: 12,
        color: '#44464f',
        marginTop: 2,
    },
});
