import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';

// Theme & Components
import { EventCard } from '../../components/Dashboard/EventCard';
import { ProfileHeader } from '../../components/Dashboard/ProfileHeader';
import { QuickAction } from '../../components/Dashboard/QuickAction';
import { RevenueCard } from '../../components/Dashboard/RevenueCard';
import { SectionHeader } from '../../components/Dashboard/SectionHeader';
import { StatBox } from '../../components/Dashboard/StatBox';
import { Skeleton } from '../../components/common/Skeleton';
import { COLORS, SPACING } from '../../constants/theme';
import { getLeads, getMeetings, Meeting, getRevenueAnalytics, RevenueAnalytics } from '../../lib/api';

export default function DashboardScreen() {
    const navigation = useNavigation<any>();
    const [activeLeadsCount, setActiveLeadsCount] = useState<number>(0);
    const [closedDealsCount, setClosedDealsCount] = useState<number>(0);
    const [upcomingEvents, setUpcomingEvents] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [revenueData, setRevenueData] = useState<RevenueAnalytics | null>(null);

    const { user, syncFcmToken } = useAuth();
    const quickActions = [
        { name: 'Add Lead', icon: 'person-add', path: 'Leads' },
        { name: 'Bot', icon: 'smart-toy', path: 'Bot' },
        { name: 'Connect', icon: 'settings-input-component', path: 'Integrations' },
        { name: 'Reports', icon: 'assessment', path: 'LeadReports' }
    ];

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            const [leadsRes, dealsRes, meetingsRes, revenueRes] = await Promise.all([
                getLeads({ per_page: 1 }),
                getLeads({ stage: ['Deal Closed', 'Payment Received'], per_page: 1 }),
                getMeetings({ per_page: 20 }),
                getRevenueAnalytics()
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
                setUpcomingEvents(filtered.slice(0, 2));
            }
            if (revenueRes) {
                setRevenueData(revenueRes);
            }
        } catch (error: any) {
            // Silently ignore subscription expiration errors as they are 
            // handled at the navigation level by SubscriptionGuard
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

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <ProfileHeader
                    name={user?.name || 'User'}
                    role={user?.role || 'Member'}
                    imageUrl={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=1A237E&color=fff`}
                    notificationCount={0}
                />

                <RevenueCard
                    amount={loading ? "₹..." : `₹${(revenueData?.total_revenue || 0).toLocaleString()}`}
                    target="₹1,00,000"
                    percentage={Math.min(Math.round(((revenueData?.total_revenue || 0) / 100000) * 100), 100)}
                    trend="+10%"
                />

                {/* Mini Stats Grid */}
                <View style={styles.statsGrid}>
                    <StatBox
                        label="Active Leads"
                        value={loading ? "..." : activeLeadsCount.toString()}
                        loading={loading}
                        icon="group"
                        iconColor="#059669"
                        bgColor={COLORS.successLight}
                        onPress={() => navigation.navigate('Leads')}
                    />
                    <StatBox
                        label="Closed Deals"
                        value={loading ? "..." : closedDealsCount.toString()}
                        loading={loading}
                        icon="handshake"
                        iconColor="#D97706"
                        bgColor={COLORS.warningLight}
                        onPress={() => navigation.navigate('Meetings')}
                    />
                </View>

                {/* Quick Actions Section */}
                <View style={styles.section}>
                    <SectionHeader title="QUICK ACTIONS" />
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsScroll}>
                        {quickActions.map((action, idx) => (
                            <QuickAction
                                key={action.name}
                                name={action.name}
                                icon={action.icon as any}
                                isPrimary={idx === 0}
                                onPress={() => navigation.navigate(action.path as any)}
                            />
                        ))}
                    </ScrollView>
                </View>

                {/* Upcoming Events Section */}
                <View style={styles.section}>
                    <SectionHeader
                        title="UPCOMING"
                        rightElement={
                            <View style={styles.upcomingRight}>
                                {loading ? (
                                    <Skeleton width={20} height={20} borderRadius={10} />
                                ) : upcomingEvents.length > 0 && (
                                    <View style={styles.countBadge}>
                                        <Text style={styles.countText}>{upcomingEvents.length}</Text>
                                    </View>
                                )}
                                <TouchableOpacity onPress={() => navigation.navigate('Meetings')}>
                                    <Text style={styles.seeAllText}>SEE ALL</Text>
                                </TouchableOpacity>
                            </View>
                        }
                    />

                    {loading ? (
                        <View style={{ gap: SPACING.md }}>
                            <Skeleton height={80} borderRadius={16} />
                            <Skeleton height={80} borderRadius={16} />
                        </View>
                    ) : (
                        upcomingEvents.length > 0 ? (
                            upcomingEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    title={event.title}
                                    month={new Date(event.start_time).toLocaleString('en-US', { month: 'short' })}
                                    day={new Date(event.start_time).getDate().toString()}
                                    timeRange={`${new Date(event.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - ${new Date(event.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
                                    onPress={() => navigation.navigate('MeetingDetails', { meeting: event })}
                                />
                            ))
                        ) : (
                            <Text style={{ textAlign: 'center', marginTop: 20, color: COLORS.muted }}>No upcoming events</Text>
                        )
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.xl,
        paddingBottom: 40,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.xl,
    },
    section: {
        marginBottom: SPACING.xl,
    },
    actionsScroll: {
        marginHorizontal: -SPACING.xl,
        paddingHorizontal: SPACING.xl,
    },
    upcomingRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    countBadge: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    countText: {
        fontSize: 10,
        fontWeight: '900',
        color: COLORS.primary,
    },
    seeAllText: {
        fontSize: 11,
        fontWeight: '900',
        color: COLORS.primary,
        marginLeft: SPACING.sm,
    },
});
