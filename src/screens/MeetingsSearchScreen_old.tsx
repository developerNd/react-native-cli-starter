import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '../components/ScreenHeader';
import { SearchBar } from '../components/SearchBar';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../constants/theme';

interface MeetingResult {
    id: string;
    title: string;
    time: string;
    company: string;
    attendees: string;
    type: 'upcoming' | 'past' | 'today';
    icon: string;
}

// Sample meetings data
const SAMPLE_MEETINGS: MeetingResult[] = [
    { id: '1', title: 'Q4 Strategy Sync', time: 'Today, 10:00 AM', company: 'Acme Corp', attendees: '4 attendees', type: 'today', icon: 'videocam' },
    { id: '2', title: 'Product Demo', time: 'Today, 1:30 PM', company: 'TechStart Inc', attendees: 'Sarah Jenkins', type: 'today', icon: 'present-to-all' },
    { id: '3', title: 'Contract Negotiation', time: 'Tomorrow, 4:00 PM', company: 'Stellar Systems', attendees: 'Mike Ross', type: 'upcoming', icon: 'business' },
    { id: '4', title: 'Lead Follow-up', time: 'Oct 26, 9:00 AM', company: 'Vertex Solutions', attendees: '2 attendees', type: 'upcoming', icon: 'call' },
    { id: '5', title: 'Weekly Review', time: 'Yesterday, 3:00 PM', company: 'Internal', attendees: '8 attendees', type: 'past', icon: 'event' },
    { id: '6', title: 'Client Onboarding', time: 'Oct 20, 11:00 AM', company: 'NewCo Ltd', attendees: 'John Smith', type: 'past', icon: 'person-add' },
];

export default function MeetingsSearchScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredResults, setFilteredResults] = useState<MeetingResult[]>([]);
    const [recentSearches] = useState<string[]>([
        'Q4 Strategy',
        'Product Demo',
        'Acme Corp',
        'This Week',
    ]);

    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (query.trim()) {
            const filtered = SAMPLE_MEETINGS.filter(item =>
                item.title.toLowerCase().includes(query.toLowerCase()) ||
                item.company.toLowerCase().includes(query.toLowerCase()) ||
                item.attendees.toLowerCase().includes(query.toLowerCase())
            );
            setFilteredResults(filtered);
        } else {
            setFilteredResults([]);
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'today': return '#F97316';
            case 'upcoming': return COLORS.primary;
            case 'past': return '#94A3B8';
            default: return '#94A3B8';
        }
    };

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'today': return 'Today';
            case 'upcoming': return 'Upcoming';
            case 'past': return 'Past';
            default: return '';
        }
    };

    const renderMeetingResult = ({ item }: { item: MeetingResult }) => (
        <TouchableOpacity style={styles.resultItem} activeOpacity={0.7}>
            <View style={[styles.iconContainer, { backgroundColor: `${getTypeColor(item.type)}15` }]}>
                <MaterialIcons name={item.icon as any} size={24} color={getTypeColor(item.type)} />
            </View>
            <View style={styles.resultContent}>
                <View style={styles.titleRow}>
                    <Text style={styles.resultTitle}>{item.title}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: `${getTypeColor(item.type)}20` }]}>
                        <Text style={[styles.typeText, { color: getTypeColor(item.type) }]}>
                            {getTypeLabel(item.type)}
                        </Text>
                    </View>
                </View>
                <Text style={styles.resultTime}>{item.time}</Text>
                <Text style={styles.resultSubtitle}>{item.company} • {item.attendees}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#CBD5E1" />
        </TouchableOpacity>
    );

    const renderRecentSearch = (search: string, index: number) => (
        <TouchableOpacity
            key={index}
            style={styles.recentItem}
            onPress={() => handleSearch(search)}
            activeOpacity={0.7}
        >
            <MaterialIcons name="history" size={20} color="#94A3B8" />
            <Text style={styles.recentText}>{search}</Text>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <MaterialIcons name="event-busy" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Meetings Found</Text>
            <Text style={styles.emptyText}>Try searching with different keywords</Text>
        </View>
    );

    const renderContent = () => {
        if (searchQuery.trim()) {
            return (
                <FlatList
                    data={filteredResults}
                    renderItem={renderMeetingResult}
                    keyExtractor={(item) => item.id}
                    ListEmptyComponent={renderEmptyState}
                    contentContainerStyle={filteredResults.length === 0 && styles.emptyList}
                    showsVerticalScrollIndicator={false}
                />
            );
        }

        return (
            <View style={styles.recentContainer}>
                <Text style={styles.sectionTitle}>Recent Searches</Text>
                {recentSearches.map(renderRecentSearch)}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Search Meetings" showBack />
            <View style={styles.searchContainer}>
                <SearchBar
                    placeholder="Search meetings, companies, attendees..."
                    onSearch={handleSearch}
                />
            </View>
            {renderContent()}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    searchContainer: {
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.lg,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.lg,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: SPACING.md,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    resultContent: {
        flex: 1,
        gap: 4,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
    },
    resultTitle: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: BORDER_RADIUS.md,
    },
    typeText: {
        fontSize: FONT_SIZES.xs,
        fontWeight: FONT_WEIGHTS.bold,
    },
    resultTime: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.primary,
    },
    resultSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
    },
    recentContainer: {
        padding: SPACING.xl,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        marginBottom: SPACING.lg,
    },
    recentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        gap: SPACING.md,
    },
    recentText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.textSecondary,
    },
    emptyList: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: SPACING.xxxl * 2,
    },
    emptyTitle: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: '#94A3B8',
        marginTop: SPACING.lg,
    },
    emptyText: {
        fontSize: FONT_SIZES.md,
        color: '#CBD5E1',
        marginTop: SPACING.sm,
    },
});
