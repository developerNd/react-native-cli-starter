import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Theme & Components
import { EventCard } from '../components/Dashboard/EventCard';
import { ProfileHeader } from '../components/Dashboard/ProfileHeader';
import { QuickAction } from '../components/Dashboard/QuickAction';
import { RevenueCard } from '../components/Dashboard/RevenueCard';
import { SectionHeader } from '../components/Dashboard/SectionHeader';
import { StatBox } from '../components/Dashboard/StatBox';
import { COLORS, SPACING } from '../constants/theme';

export default function DashboardScreen() {
    const navigation = useNavigation<any>();

    const quickActions = [
        { name: 'Add Lead', icon: 'person-add', path: 'Leads' },
        { name: 'Bot', icon: 'smart-toy', path: 'Bot' },
        { name: 'Connect', icon: 'settings-input-component', path: 'Integrations' },
        { name: 'Reports', icon: 'assessment', path: 'LeadReports' }
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <ProfileHeader
                    name="Alex Rivera"
                    role="Sales Lead"
                    imageUrl="https://picsum.photos/seed/alex/100/100"
                    notificationCount={3}
                />

                <RevenueCard
                    amount="$42,500"
                    target="$60,000"
                    percentage={72}
                    trend="12%"
                />

                {/* Mini Stats Grid */}
                <View style={styles.statsGrid}>
                    <StatBox
                        label="Active Leads"
                        value="124"
                        icon="group"
                        iconColor="#059669"
                        bgColor={COLORS.successLight}
                        onPress={() => navigation.navigate('Leads')}
                    />
                    <StatBox
                        label="Closed Deals"
                        value="18"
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
                                <View style={styles.countBadge}>
                                    <Text style={styles.countText}>2</Text>
                                </View>
                                <TouchableOpacity onPress={() => navigation.navigate('Meetings')}>
                                    <Text style={styles.seeAllText}>SEE ALL</Text>
                                </TouchableOpacity>
                            </View>
                        }
                    />

                    <EventCard
                        title="Acme Corp Discovery"
                        month="Nov"
                        day="14"
                        timeRange="02:30 PM - 03:00 PM"
                        onPress={() => navigation.navigate('Meetings')}
                    />
                </View>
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
