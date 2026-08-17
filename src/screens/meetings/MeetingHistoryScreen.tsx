import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Alert,
    RefreshControl,
    Linking,
    TextInput,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { getMeetings, Meeting } from '../../lib/api';
import { MeetingActionSheet } from '../../components/MeetingActionSheet';
import { toCallablePhone } from '../../lib/phone';

const MeetingHistoryScreen = (props: any) => {
    const navigation = useNavigation<any>();
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    const filteredMeetings = React.useMemo(() => {
        return meetings.filter(m => {
            const matchesSearch = !searchQuery || 
                m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                (m.lead?.name?.toLowerCase().includes(searchQuery.toLowerCase()));
            
            const matchesFilter = activeFilter === 'All' || 
                (activeFilter === 'Confirmed' && m.status !== 'cancelled') || 
                (activeFilter === 'Cancelled' && m.status === 'cancelled');
                
            return matchesSearch && matchesFilter;
        });
    }, [meetings, searchQuery, activeFilter]);

    const [actionSheetMeeting, setActionSheetMeeting] = useState<Meeting | null>(null);

    const fetchMeetings = async (pageNum: number, append: boolean) => {
        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            const response = await getMeetings({ page: pageNum });

            if (response) {
                let newMeetings: Meeting[] = [];
                let hasJoinedMore = false;

                const data = response as any;
                if (data.data && Array.isArray(data.data)) {
                    // Paginated response
                    newMeetings = data.data;
                    hasJoinedMore = data.current_page < data.last_page;
                } else if (Array.isArray(response)) {
                    // Array response
                    newMeetings = response;
                    hasJoinedMore = false;
                }

                const safeParseDate = (dateString: string) => {
                    if (!dateString) return new Date();
                    if (dateString.includes('T') || dateString.includes('Z')) {
                        return new Date(dateString);
                    }
                    return new Date(dateString.replace(' ', 'T') + 'Z');
                };

                const now = new Date();
                // Filter and sort past meetings (most recent first)
                // Use UTC to define "past" consistent with our display
                const past = newMeetings.filter((m: Meeting) => safeParseDate(m.start_time).getTime() < now.getTime());
                
                // Sorting past meetings DESCENDING (most recent first)
                past.sort((a: Meeting, b: Meeting) => safeParseDate(b.start_time).getTime() - safeParseDate(a.start_time).getTime());

                const allPast = append ? [...meetings, ...past] : past;
                // Ensure uniqueness by ID
                const uniquePast = Array.from(new Map<number, Meeting>(allPast.map((m: Meeting) => [m.id, m])).values());

                setMeetings(uniquePast);
                setHasMore(hasJoinedMore);
            }
        } catch (error) {
            console.error('Failed to fetch history:', error);
            // Alert.alert('Error', 'Unable to load meeting history.');
        } finally {
            setLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchMeetings(1, false);
        }, [])
    );

    const handleRefresh = () => {
        setRefreshing(true);
        setPage(1);
        fetchMeetings(1, false);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchMeetings(nextPage, true);
        }
    };

    const safeParseDate = (dateString: string) => {
        if (!dateString) return new Date();
        if (dateString.includes('T') || dateString.includes('Z')) {
            return new Date(dateString);
        }
        return new Date(dateString.replace(' ', 'T') + 'Z');
    };

    const formatTime = (dateString: string) => {
        const date = safeParseDate(dateString);
        return date.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit', 
            hour12: true, 
            timeZone: 'UTC' 
        });
    };

    const formatDate = (dateString: string) => {
        const date = safeParseDate(dateString);
        const day = date.getUTCDate();
        const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase();
        const year = date.getUTCFullYear();
        return `${day} ${month} ${year}`;
    };

    const getDuration = (start: string, end: string) => {
        const s = safeParseDate(start);
        const e = safeParseDate(end);
        const diff = e.getTime() - s.getTime();
        const mins = Math.floor(diff / 60000);
        return `${mins} min`;
    };

    const handleCall = (phone?: string) => {
        if (!phone) return;
        Linking.openURL(`tel:${toCallablePhone(phone)}`);
    };

    const handleWhatsApp = (phone?: string) => {
        if (!phone) return;
        const cleanPhone = toCallablePhone(phone).replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`);
    };

    const renderMeetingCard = ({ item: meeting, index }: { item: Meeting, index: number }) => {
        let accentColor = '#3B82F6'; // Default Blue
        if (meeting.status === 'confirmed') accentColor = '#059669'; // Green
        else if (meeting.status === 'pending') accentColor = '#D97706'; // Amber
        else if (meeting.status === 'cancelled') accentColor = '#DC2626'; // Red

        const isPast = new Date(meeting.end_time) < new Date();
        const isCancelled = meeting.status === 'cancelled';

        return (
            <View style={[styles.cardDense, (isPast || isCancelled) && styles.pastCard]}>
                <View style={[styles.cardAccent, { backgroundColor: accentColor }]} />
                <TouchableOpacity
                    style={styles.detailsContent}
                    onPress={() => navigation.navigate('MeetingDetails', { meeting, isHistory: true })}
                >
                    <View style={styles.cardHeaderRow}>
                        <View style={styles.timeLabelContainer}>
                            <Text style={[styles.timeLabelDense, { color: accentColor }]}>
                                {formatTime(meeting.start_time)}
                            </Text>
                            <Text style={styles.durationText}>· {getDuration(meeting.start_time, meeting.end_time)}</Text>
                        </View>
                        {isCancelled && (
                            <View style={styles.cancelledBadge}>
                                <Text style={styles.cancelledBadgeText}>CANCELLED</Text>
                            </View>
                        )}
                        {!isCancelled && (
                            <View style={styles.dateTag}>
                                <Text style={styles.dateText}>{formatDate(meeting.start_time)}</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.cardTitleDense} numberOfLines={1}>{meeting.title}</Text>

                    <View style={styles.infoRowDense}>
                        <View style={styles.infoItemDense}>
                            <Icon name="person-outline" size={12} color={COLORS.slate[400]} />
                            <Text style={styles.infoTextDense}>
                                {meeting.lead ? meeting.lead.name : 'Guest'}
                            </Text>
                        </View>
                        <View style={[styles.infoItemDense, { marginLeft: 10 }]}>
                            <Icon name="videocam-outline" size={12} color={COLORS.slate[400]} />
                            <Text style={styles.infoTextDense}>{meeting.location || 'Remote'}</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.moreOptionsBtn}
                    onPress={() => setActionSheetMeeting(meeting)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Icon name="ellipsis-vertical" size={20} color={COLORS.slate[400]} />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }}>
            
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                            <Icon name="arrow-back" size={24} color="#1b1b1f" />
                        </TouchableOpacity>
                        <View style={styles.iconBg}>
                            <MaterialIcons name="history" size={20} color="#1b1b1f" />
                        </View>
                        <Text style={styles.headerTitle}>Meeting History</Text>
                    </View>
                </View>
                
                {/* Search and Filters */}
                <View style={styles.filterSection}>
                    <View style={styles.searchBox}>
                        <Icon name="search-outline" size={20} color={COLORS.muted} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search meetings..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor={COLORS.muted}
                        />
                        {searchQuery.length > 0 && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Icon name="close-circle" size={20} color={COLORS.muted} />
                            </TouchableOpacity>
                        )}
                    </View>
                    
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
                        {['All', 'Confirmed', 'Cancelled'].map((f) => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.filterTab, activeFilter === f && styles.activeFilterTab]}
                                onPress={() => setActiveFilter(f)}
                            >
                                <Text style={[styles.filterTabText, activeFilter === f && styles.activeFilterTabText]}>{f}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>

            {loading && page === 1 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.brand} />
                </View>
            ) : (
                <FlatList
                    data={filteredMeetings}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => {
                        const currentDay = formatDate(item.start_time);
                        const previousDay = index > 0 ? formatDate(filteredMeetings[index - 1].start_time) : null;
                        const showHeader = currentDay !== previousDay;

                        return (
                            <View>
                                {showHeader && (
                                    <View style={styles.dayHeader}>
                                        <Text style={styles.dayTitle}>{currentDay}</Text>
                                    </View>
                                )}
                                {renderMeetingCard({ item, index })}
                            </View>
                        );
                    }}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.brand]} />
                    }
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    initialNumToRender={10}
                    removeClippedSubviews={false}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={{ color: COLORS.muted }}>No past meetings found</Text>
                        </View>
                    }
                    ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={COLORS.brand} /> : null}
                />
            )}

            <MeetingActionSheet
                visible={!!actionSheetMeeting}
                onClose={() => setActionSheetMeeting(null)}
                title={actionSheetMeeting?.title}
                isCancelled={actionSheetMeeting?.status === 'cancelled'}
                isPast
                hasPhone={!!actionSheetMeeting?.lead?.phone}
                hasMeetingLink={!!actionSheetMeeting?.meeting_link}
                onViewDetails={() => actionSheetMeeting && navigation.navigate('MeetingDetails', { meeting: actionSheetMeeting, isHistory: true })}
                onCall={() => handleCall(actionSheetMeeting?.lead?.phone)}
                onWhatsApp={() => handleWhatsApp(actionSheetMeeting?.lead?.phone)}
                onJoin={() => {}}
                onReschedule={() => {}}
                onCancel={() => {}}
                onReassignHost={() => {}}
            />
        </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconBg: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1b1b1f',
    },
    iconButton: {
        padding: 6,
        marginLeft: -6,
    },
    filterSection: {
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 12,
        height: 40,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: COLORS.text,
        height: '100%',
    },
    filterScroll: {
        flexGrow: 0,
    },
    filterContent: {
        gap: 8,
    },
    filterTab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    activeFilterTab: {
        backgroundColor: COLORS.brand,
    },
    filterTabText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.slate[600],
    },
    activeFilterTabText: {
        color: COLORS.white,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        paddingTop: 16,
        paddingBottom: 40,
    },
    dayHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
        marginTop: 8,
    },
    dayTitle: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.brand,
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        overflow: 'hidden',
    },
    cardDense: {
        flexDirection: 'row',
        alignItems: 'stretch',
        marginHorizontal: 16,
        borderRadius: 16,
        marginBottom: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        overflow: 'hidden',
    },
    cardAccent: {
        width: 4,
    },
    moreOptionsBtn: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 12,
    },
    timeLabelDense: {
        fontSize: 14,
        fontWeight: '600',
    },
    cardTitleDense: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1b1b1f',
        marginBottom: 4,
    },
    infoRowDense: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoItemDense: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    infoTextDense: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    durationText: {
        fontSize: 10,
        color: COLORS.muted,
        fontWeight: '600',
        marginLeft: 4,
    },
    timeLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailsContent: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    pastCard: {
        opacity: 0.75,
        borderColor: COLORS.border,
        backgroundColor: '#ffffff',
    },
    cancelledBadge: {
        backgroundColor: COLORS.dangerLight,
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginLeft: 6,
    },
    cancelledBadgeText: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.danger,
        letterSpacing: 0.5,
    },
    dateTag: {
        backgroundColor: COLORS.slate[100],
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    dateText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.slate[600],
    },
});

export default MeetingHistoryScreen;
