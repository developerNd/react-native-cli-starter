import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    TextInput,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { ScreenHeader } from '../../components/ScreenHeader';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';
import { getLeads, getMeetings, Lead, Meeting } from '../../lib/api';

const RECENT_SEARCHES_KEY = '@global_recent_searches';
const MAX_RECENT_SEARCHES = 5;

interface SearchResult {
    id: string;
    title: string;
    subtitle: string;
    type: 'lead' | 'meeting';
    icon: string;
    data: Lead | Meeting;
}

export default function SearchScreen(props: any) {
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredResults, setFilteredResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    useEffect(() => {
        loadRecentSearches();
    }, []);

    const loadRecentSearches = async () => {
        try {
            const searches = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
            if (searches) {
                setRecentSearches(JSON.parse(searches));
            }
        } catch (error) {
            console.error('Error loading recent searches:', error);
        }
    };

    const saveRecentSearch = async (query: string) => {
        try {
            const trimmedQuery = query.trim();
            if (!trimmedQuery) return;

            let searches = [...recentSearches];
            searches = searches.filter(s => s.toLowerCase() !== trimmedQuery.toLowerCase());
            searches.unshift(trimmedQuery);
            searches = searches.slice(0, MAX_RECENT_SEARCHES);

            setRecentSearches(searches);
            await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches));
        } catch (error) {
            console.error('Error saving recent search:', error);
        }
    };

    const clearRecentSearches = async () => {
        try {
            setRecentSearches([]);
            await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
        } catch (error) {
            console.error('Error clearing recent searches:', error);
        }
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.trim()) {
            try {
                setLoading(true);

                // Search both leads and meetings
                const [leadsResponse, meetingsResponse]: any = await Promise.all([
                    getLeads({ search: query, per_page: 20 }),
                    getMeetings({ search: query, per_page: 20 })
                ]);

                const results: SearchResult[] = [];

                // Process leads
                const leads = leadsResponse?.data || (Array.isArray(leadsResponse) ? leadsResponse : []);
                leads.forEach((lead: Lead) => {
                    results.push({
                        id: `lead-${lead.id}`,
                        title: lead.name,
                        subtitle: `Lead • ${lead.stage || 'No Stage'} • ${lead.phone || 'No Phone'}`,
                        type: 'lead',
                        icon: 'person',
                        data: lead
                    });
                });

                // Process meetings
                const meetings = meetingsResponse?.data || (Array.isArray(meetingsResponse) ? meetingsResponse : []);
                meetings.forEach((meeting: Meeting) => {
                    const meetingDate = new Date(meeting.start_time);
                    const dateStr = meetingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    const timeStr = meetingDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

                    results.push({
                        id: `meeting-${meeting.id}`,
                        title: meeting.title,
                        subtitle: `Meeting • ${dateStr} ${timeStr} • ${meeting.location || 'No Location'}`,
                        type: 'meeting',
                        icon: 'event',
                        data: meeting
                    });
                });

                setFilteredResults(results);
                await saveRecentSearch(query);
            } catch (error) {
                console.error('Search error:', error);
                setFilteredResults([]);
            } finally {
                setLoading(false);
            }
        } else {
            setFilteredResults([]);
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'lead': return COLORS.primary;
            case 'meeting': return COLORS.coral;
            default: return COLORS.slate[400];
        }
    };

    const handleResultPress = (item: SearchResult) => {
        if (item.type === 'lead') {
            navigation.navigate('LeadProfile', { id: (item.data as Lead).id });
        } else if (item.type === 'meeting') {
            navigation.navigate('MeetingDetails', { meeting: item.data });
        }
    };

    const renderSearchResult = ({ item }: { item: SearchResult }) => (
        <TouchableOpacity
            style={styles.resultItemCard}
            activeOpacity={0.7}
            onPress={() => handleResultPress(item)}
        >
            <View style={[styles.iconContainer, { backgroundColor: `${getTypeColor(item.type)}15` }]}>
                <MaterialIcons name={item.icon as any} size={24} color={getTypeColor(item.type)} />
            </View>
            <View style={styles.resultContent}>
                <Text style={styles.resultTitle}>{item.title}</Text>
                <Text style={styles.resultSubtitle}>{item.subtitle}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={COLORS.slate[300]} />
        </TouchableOpacity>
    );

    const renderRecentSearch = (search: string, index: number) => (
        <TouchableOpacity
            key={index}
            style={styles.recentItem}
            onPress={() => handleSearch(search)}
            activeOpacity={0.7}
        >
            <MaterialIcons name="history" size={20} color={COLORS.slate[400]} />
            <Text style={styles.recentText}>{search}</Text>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyContainer}>
            <MaterialIcons name="search" size={64} color={COLORS.slate[300]} />
            <Text style={styles.emptyTitle}>No Results Found</Text>
            <Text style={styles.emptyText}>Try searching with different keywords</Text>
        </View>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            );
        }

        if (searchQuery.trim()) {
            return (
                <View style={styles.listContainer}>
                    <FlatList
                        data={filteredResults}
                        renderItem={renderSearchResult}
                        keyExtractor={(item) => item.id}
                        ListEmptyComponent={renderEmptyState}
                        contentContainerStyle={filteredResults.length === 0 && styles.emptyList}
                        showsVerticalScrollIndicator={false}
                        removeClippedSubviews={false}
                        windowSize={10}
                        maxToRenderPerBatch={10}
                        updateCellsBatchingPeriod={50}
                        initialNumToRender={10}
                    />
                </View>
            );
        }

        return (
            <View style={styles.recentContainer}>
                <View style={styles.recentHeader}>
                    <Text style={styles.sectionTitle}>Recent Searches</Text>
                    {recentSearches.length > 0 && (
                        <TouchableOpacity onPress={clearRecentSearches}>
                            <Text style={styles.clearText}>Clear All</Text>
                        </TouchableOpacity>
                    )}
                </View>
                {recentSearches.length > 0 ? (
                    recentSearches.map(renderRecentSearch)
                ) : (
                    <Text style={styles.noRecentText}>No recent searches</Text>
                )}
            </View>
        );
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScreenHeader title="Search" showBack transparent />

                {/* Enhanced Search Input */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <MaterialIcons name="search" size={20} color={COLORS.brand} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search leads, meetings..."
                            placeholderTextColor={COLORS.slate[400]}
                            value={searchQuery}
                            onChangeText={handleSearch}
                            autoFocus
                            returnKeyType="search"
                        />
                        <TouchableOpacity
                            onPress={() => handleSearch('')}
                            style={[styles.clearButton, { opacity: searchQuery.length > 0 ? 1 : 0 }]}
                            disabled={searchQuery.length === 0}
                        >
                            <MaterialIcons name="close" size={16} color={COLORS.slate[400]} />
                        </TouchableOpacity>
                    </View>
                </View>

                {renderContent()}
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    searchContainer: {
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.md,
        paddingBottom: SPACING.lg,
    },
    searchInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    searchInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[800],
        padding: 4,
    },
    clearButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.slate[100],
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        flex: 1,
        paddingHorizontal: SPACING.xl,
    },
    resultItemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        marginBottom: SPACING.md,
        gap: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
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
    resultTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    resultSubtitle: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
    },
    recentContainer: {
        padding: SPACING.xl,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
        gap: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.text,
        flex: 1,
    },
    clearText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: FONT_WEIGHTS.medium,
        color: COLORS.primary,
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
    noRecentText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[400],
        fontStyle: 'italic',
        textAlign: 'center',
        paddingVertical: SPACING.xl,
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
        color: COLORS.slate[400],
        marginTop: SPACING.lg,
    },
    emptyText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.slate[300],
        marginTop: SPACING.sm,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: SPACING.xxxl * 2,
    },
});
