import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import React, { useState, useEffect } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScreenHeader } from '../../components/ScreenHeader';
import { BORDER_RADIUS, COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from '../../constants/theme';
import { getMeetings, Meeting } from '../../lib/api';
import { useNavigation } from '@react-navigation/native';

const RECENT_SEARCHES_KEY = '@meeting_recent_searches';
const MAX_RECENT_SEARCHES = 5;

export default function MeetingsSearchScreen() {
    const navigation = useNavigation<any>();
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredResults, setFilteredResults] = useState<Meeting[]>([]);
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

            // Remove if already exists
            searches = searches.filter(s => s.toLowerCase() !== trimmedQuery.toLowerCase());

            // Add to beginning
            searches.unshift(trimmedQuery);

            // Keep only MAX_RECENT_SEARCHES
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
                const data: any = await getMeetings({ search: query, per_page: 50 });
                if (data && data.data) {
                    setFilteredResults(data.data);
                } else if (Array.isArray(data)) {
                    setFilteredResults(data);
                } else {
                    setFilteredResults([]);
                }

                // Save to recent searches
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

    const getMeetingType = (meeting: Meeting): 'today' | 'upcoming' | 'past' => {
        const now = new Date();
        const meetingDate = new Date(meeting.start_time);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const meetingDay = new Date(meetingDate.getFullYear(), meetingDate.getMonth(), meetingDate.getDate());

        if (meetingDay.getTime() === today.getTime()) return 'today';
        if (meetingDate > now) return 'upcoming';
        return 'past';
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'today': return COLORS.coral;
            case 'upcoming': return COLORS.primary;
            case 'past': return COLORS.slate[400];
            default: return COLORS.slate[400];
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

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const meetingDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

        if (meetingDay.getTime() === today.getTime()) {
            return `Today, ${timeStr}`;
        } else if (meetingDay.getTime() === today.getTime() + 86400000) {
            return `Tomorrow, ${timeStr}`;
        } else if (meetingDay.getTime() === today.getTime() - 86400000) {
            return `Yesterday, ${timeStr}`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + `, ${timeStr}`;
        }
    };

    const renderMeetingResult = ({ item }: { item: Meeting }) => {
        const type = getMeetingType(item);
        const typeColor = getTypeColor(type);
        return (
            <TouchableOpacity
                style={styles.resultItem}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('MeetingDetails', { meeting: item })}
            >
                <View style={[styles.iconContainer, { backgroundColor: typeColor }]}>
                    <Text style={styles.avatarText}>
                        {item.title.substring(0, 2).toUpperCase()}
                    </Text>
                </View>
                <View style={styles.resultContent}>
                    <View style={styles.titleRow}>
                        <Text style={styles.resultTitle}>{item.title}</Text>
                        <View style={[styles.typeBadge, { backgroundColor: `${typeColor}20` }]}>
                            <Text style={[styles.typeText, { color: typeColor }]}>
                                {getTypeLabel(type)}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.resultTime}>{formatTime(item.start_time)}</Text>
                    <Text style={styles.resultSubtitle}>
                        {item.location} • {item.lead?.name || 'No attendee'}
                    </Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={COLORS.slate[300]} />
            </TouchableOpacity>
        );
    };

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
            <MaterialIcons name="event-busy" size={64} color={COLORS.slate[300]} />
            <Text style={styles.emptyTitle}>No Meetings Found</Text>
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
                        renderItem={renderMeetingResult}
                        keyExtractor={(item) => `meeting-${item.id}`}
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
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScreenHeader title="Search Meetings" showBack />

            {/* Enhanced Search Input */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <MaterialIcons name="search" size={20} color={COLORS.primary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search meetings, location, description..."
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
                        <MaterialIcons name="close" size={20} color={COLORS.slate[400]} />
                    </TouchableOpacity>
                </View>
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
        // backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    searchInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: BORDER_RADIUS.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        gap: SPACING.sm,
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    searchInput: {
        flex: 1,
        fontSize: FONT_SIZES.md,
        color: COLORS.text,
        padding: 0,
    },
    clearButton: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        flex: 1,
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
        overflow: 'hidden',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.white,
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
