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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/theme';
import { getMeetings, Meeting } from '../../lib/api';
import { ScreenHeader } from '../../components/ScreenHeader';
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

    const renderMeetingCard = ({ item, index }: { item: Meeting, index: number }) => {
        const bgColors = ['#DBEAFE', '#FFEDD5', '#DCFCE7', '#F3E8FF'];
        const textColors = ['#2563EB', '#D97706', '#059669', '#7C3AED'];
        const bgColor = bgColors[item.id % bgColors.length];
        const textColor = textColors[item.id % textColors.length];
        const isCancelled = item.status === 'cancelled';

        return (
            <View key={`${item.id}-${index}`} collapsable={false} style={[styles.card, { borderColor: '#F1F5F9' }, isCancelled && styles.cardCancelled]}>
                <View style={styles.cardContent}>
                    <TouchableOpacity
                        style={styles.detailsContent}
                        onPress={() => navigation.navigate('MeetingDetails', { meeting: item })}
                    >
                        <View style={styles.headerRow}>
                            <View style={styles.timeTag}>
                                <MaterialIcons name="access-time" size={13} color={textColor} />
                                <Text style={[styles.timeText, { color: textColor }]}>
                                    {formatTime(item.start_time)}
                                </Text>
                                <Text style={styles.durationText}>({getDuration(item.start_time, item.end_time)})</Text>
                                {isCancelled && (
                                    <View style={styles.cancelledBadge}>
                                        <Text style={styles.cancelledBadgeText}>CANCELLED</Text>
                                    </View>
                                )}
                            </View>
                            <View style={styles.dateTag}>
                                <Text style={styles.dateText}>{formatDate(item.start_time)}</Text>
                            </View>
                        </View>
                        
                        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                        
                        <View style={styles.infoRow}>
                            <View style={styles.infoItem}>
                                <MaterialIcons name="person" size={12} color={COLORS.primary} />
                                <Text style={styles.infoText}>{item.lead ? item.lead.name : 'Guest'}</Text>
                            </View>
                            <View style={[styles.infoItem, { marginLeft: 10 }]}>
                                <MaterialIcons name="place" size={12} color={COLORS.muted} />
                                <Text style={styles.infoText}>{item.location || 'Remote'}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.moreBtn}
                        onPress={() => setActionSheetMeeting(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <MaterialIcons name="more-vert" size={20} color={COLORS.slate[400]} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title="Meeting History" showBack />

            {loading && page === 1 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={meetings}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderMeetingCard}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />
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
                    ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={COLORS.primary} /> : null}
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
                onViewDetails={() => actionSheetMeeting && navigation.navigate('MeetingDetails', { meeting: actionSheetMeeting })}
                onCall={() => handleCall(actionSheetMeeting?.lead?.phone)}
                onWhatsApp={() => handleWhatsApp(actionSheetMeeting?.lead?.phone)}
                onJoin={() => {}}
                onReschedule={() => {}}
                onCancel={() => {}}
                onReassignHost={() => {}}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    list: { padding: 16, paddingBottom: 40 },
    card: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    cardContent: { flexDirection: 'row', alignItems: 'center' },
    moreBtn: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8, paddingLeft: 12 },
    detailsContent: { flex: 1 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    timeTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    timeText: { fontSize: 13, fontWeight: '800' },
    durationText: { fontSize: 11, color: COLORS.muted, fontWeight: '600' },
    dateTag: { paddingHorizontal: 6, paddingVertical: 2 },
    dateText: { fontSize: 10, color: COLORS.slate[500], fontWeight: '700' },
    cardCancelled: { opacity: 0.7, backgroundColor: COLORS.slate[50] },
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
    title: { fontSize: 15, fontWeight: '700', color: COLORS.slate[800], marginBottom: 4 },
    infoRow: { flexDirection: 'row', alignItems: 'center' },
    infoItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    infoText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },

});

export default MeetingHistoryScreen;
