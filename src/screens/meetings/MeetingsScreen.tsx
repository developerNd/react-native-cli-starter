import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
    ActivityIndicator,
    FlatList,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';
import { getMeetings, Meeting } from '../../lib/api';

export default function MeetingsScreen() {
    const navigation = useNavigation<any>();
    const [view, setView] = useState<'calendar' | 'list'>('list');
    const [selectedDate, setSelectedDate] = useState(new Date().getDate());
    const [currentDate, setCurrentDate] = useState(new Date());
    const [filterVisible, setFilterVisible] = useState(false);
    const [monthMenuVisible, setMonthMenuVisible] = useState(false);
    const [yearMenuVisible, setYearMenuVisible] = useState(false);
    const [activeFilter, setActiveFilter] = useState('All');
    const scrollRef = React.useRef<ScrollView>(null);

    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchMeetings = async (pageNum: number = 1, append: boolean = false) => {
        try {
            if (pageNum === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const data: any = await getMeetings({ page: pageNum, per_page: 15 });

            if (data && data.data) {
                // Paginated response
                if (append) {
                    setMeetings(prev => [...prev, ...data.data]);
                } else {
                    setMeetings(data.data);
                }
                setHasMore(data.current_page < data.last_page);
            } else if (Array.isArray(data)) {
                // Non-paginated response
                if (append) {
                    setMeetings(prev => [...prev, ...data]);
                } else {
                    setMeetings(data);
                }
                setHasMore(false);
            }
        } catch (error) {
            console.error('Failed to fetch meetings:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        setPage(1);
        setHasMore(true);
        fetchMeetings(1, false);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchMeetings(nextPage, true);
        }
    };

    // Only fetch on initial mount, not on every focus
    React.useEffect(() => {
        setPage(1);
        fetchMeetings(1, false);
    }, []);

    // Helper to format time
    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    // Filter meetings for selected date (Calendar View)
    const getCalendarMeetings = () => {
        return meetings.filter(m => {
            const mDate = new Date(m.start_time);
            return mDate.getDate() === selectedDate &&
                mDate.getMonth() === currentDate.getMonth() &&
                mDate.getFullYear() === currentDate.getFullYear();
        });
    };

    const renderMeetingCard = (meeting: Meeting, index: number) => {
        // cycling colors for demo
        const colors = [styles.cardBlue, styles.cardOrange, styles.cardGreen, styles.cardPurple];
        const bgColors = ['#DBEAFE', '#FFEDD5', '#DCFCE7', '#F3E8FF'];
        const timeColors = [styles.timeTextBlue, styles.timeTextOrange, styles.timeTextGreen, styles.timeTextPurple];
        const colorStyle = colors[meeting.id % colors.length];
        const bgColor = bgColors[meeting.id % bgColors.length];
        const timeColorStyle = timeColors[meeting.id % timeColors.length];

        return (
            <View key={meeting.id} style={[styles.card, colorStyle]}>
                <TouchableOpacity
                    style={styles.cardContent}
                    onPress={() => navigation.navigate('MeetingDetails', { meeting })}
                >
                    <View style={styles.cardInfo}>
                        <Text style={timeColorStyle}>
                            {formatTime(meeting.start_time)} - {formatTime(meeting.end_time)}
                        </Text>
                        <Text style={styles.cardMainTitle}>{meeting.title}</Text>
                        <View style={styles.metaRow}>
                            <MaterialIcons name="business" size={16} color={COLORS.textSecondary} />
                            <Text style={styles.metaText}>
                                {meeting.lead ? `${meeting.lead.name}` : 'No Lead Assigned'}
                            </Text>
                        </View>
                    </View>
                    {/* Avatar with Initials */}
                    <View style={[styles.cardAvatar, { backgroundColor: bgColor }]}>
                        <Text style={styles.avatarText}>
                            {meeting.title.substring(0, 2).toUpperCase()}
                        </Text>
                    </View>
                </TouchableOpacity>
                <View style={styles.cardActions}>
                    <TouchableOpacity style={styles.primaryBtnBlue} onPress={() => Alert.alert('Joining meeting...')}>
                        <MaterialIcons name="videocam" size={20} color={COLORS.white} />
                        <Text style={styles.primaryBtnText}>Join Meeting</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const changeDate = (offset: number) => {
        const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate + offset);

        // Check if we crossed month boundaries
        if (nextDate.getMonth() !== currentDate.getMonth() || nextDate.getFullYear() !== currentDate.getFullYear()) {
            setCurrentDate(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
        }
        setSelectedDate(nextDate.getDate());
    };

    // Auto-scroll to selected date
    React.useEffect(() => {
        if (view === 'calendar' && scrollRef.current) {
            // Approximate position calculation: dateColumn width (44) + gap (12)
            const position = (selectedDate - 1) * 56;
            scrollRef.current.scrollTo({ x: position, animated: true });
        }
    }, [selectedDate, view]);

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const getDaysInMonth = (month: number, year: number) => {
        const days = [];
        const date = new Date(year, month, 1);
        while (date.getMonth() === month) {
            days.push(new Date(date));
            date.setDate(date.getDate() + 1);
        }
        return days;
    };

    const getFullDateString = () => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const days = getDaysInMonth(currentDate.getMonth(), currentDate.getFullYear());

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + offset);
        setCurrentDate(newDate);
    };

    const selectYear = (year: number) => {
        const newDate = new Date(currentDate);
        newDate.setFullYear(year);
        setCurrentDate(newDate);
        setYearMenuVisible(false);
    };

    const selectMonth = (monthIndex: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(monthIndex);
        setCurrentDate(newDate);
        setMonthMenuVisible(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerLeft}>
                        <View style={styles.iconBg}>
                            <MaterialIcons name="calendar-today" size={20} color={COLORS.primary} />
                        </View>
                        <Text style={styles.headerTitle}>Meetings</Text>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => navigation.navigate('MeetingsSearch')}
                        >
                            <MaterialIcons name="search" size={24} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => navigation.navigate('Notifications')}
                        >
                            <MaterialIcons name="notifications-none" size={24} color={COLORS.textSecondary} />
                            <View style={styles.notifDot} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Tab Switcher */}
                <View style={styles.tabContainer}>
                    <View style={styles.tabSwitcher}>
                        <TouchableOpacity
                            onPress={() => setView('calendar')}
                            style={[styles.tab, view === 'calendar' && styles.activeTab]}
                        >
                            <Text style={[styles.tabText, view === 'calendar' && styles.activeTabText]}>Calendar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setView('list')}
                            style={[styles.tab, view === 'list' && styles.activeTab]}
                        >
                            <Text style={[styles.tabText, view === 'list' && styles.activeTabText]}>List</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : view === 'calendar' ? (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Month & Year Selector */}
                    <View style={styles.monthSelector}>
                        <View style={styles.selectorGroup}>
                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => {
                                    setMonthMenuVisible(!monthMenuVisible);
                                    setYearMenuVisible(false);
                                }}
                            >
                                <Text style={styles.selectText}>{months[currentDate.getMonth()]}</Text>
                                <MaterialIcons name="keyboard-arrow-down" size={18} color={COLORS.primary} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => {
                                    setYearMenuVisible(!yearMenuVisible);
                                    setMonthMenuVisible(false);
                                }}
                            >
                                <Text style={styles.selectText}>{currentDate.getFullYear()}</Text>
                                <MaterialIcons name="keyboard-arrow-down" size={18} color={COLORS.primary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.arrowGroup}>
                            <TouchableOpacity
                                style={styles.todayBtn}
                                onPress={() => {
                                    const now = new Date();
                                    setCurrentDate(now);
                                    setSelectedDate(now.getDate());
                                }}
                            >
                                <Text style={styles.todayText}>Today</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.arrowBtn} onPress={() => changeDate(-1)}>
                                <MaterialIcons name="chevron-left" size={24} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.arrowBtn} onPress={() => changeDate(1)}>
                                <MaterialIcons name="chevron-right" size={24} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {monthMenuVisible && (
                            <View style={[styles.monthDropdown, { zIndex: 2000 }]}>
                                <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                                    {months.map((month, index) => (
                                        <TouchableOpacity
                                            key={month}
                                            style={styles.dropdownItem}
                                            onPress={() => selectMonth(index)}
                                        >
                                            <Text style={[styles.dropdownText, currentDate.getMonth() === index && { color: COLORS.primary, fontWeight: '700' }]}>{month}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}

                        {yearMenuVisible && (
                            <View style={[styles.monthDropdown, { left: 145, width: 100, zIndex: 2000 }]}>
                                <ScrollView style={{ maxHeight: 160 }} nestedScrollEnabled={true}>
                                    {Array.from({ length: 11 }, (_, i) => 2020 + i).map((year) => (
                                        <TouchableOpacity
                                            key={year}
                                            style={styles.dropdownItem}
                                            onPress={() => selectYear(year)}
                                        >
                                            <Text style={[styles.dropdownText, currentDate.getFullYear() === year && { color: COLORS.primary, fontWeight: '700' }]}>{year}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </View>

                    {/* Horizontal Date Picker */}
                    <ScrollView
                        ref={scrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.calendarStrip}
                    >
                        {days.map((date, index) => {
                            const dayNum = date.getDate();
                            const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getDay()];
                            const isSelected = selectedDate === dayNum;

                            return (
                                <View key={index} style={styles.dateColumn}>
                                    <Text style={styles.dayLabel}>{dayName}</Text>
                                    <TouchableOpacity
                                        onPress={() => setSelectedDate(dayNum)}
                                        style={[styles.dateCircle, isSelected && styles.activeDateCircle]}
                                    >
                                        <Text style={[styles.dateText, isSelected && styles.activeDateText]}>
                                            {dayNum}
                                        </Text>
                                        {isSelected && <View style={styles.activeDot} />}
                                        {/* Mock dots for some dates */}
                                        {[5, 12, 18, 25].includes(dayNum) && !isSelected && (
                                            <View style={styles.dottedRow}>
                                                <View style={styles.smallDot} />
                                                <View style={styles.smallDot} />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            );
                        })}
                    </ScrollView>

                    {/* Selected Full Date Display */}
                    <View style={styles.fullDateContainer}>
                        <MaterialIcons name="event" size={18} color={COLORS.primary} />
                        <Text style={styles.fullDateText}>{getFullDateString()}</Text>
                    </View>

                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Text style={styles.sectionTitle}>
                                {selectedDate === new Date().getDate() &&
                                    currentDate.getMonth() === new Date().getMonth() &&
                                    currentDate.getFullYear() === new Date().getFullYear()
                                    ? "TODAY'S SCHEDULE"
                                    : `SCHEDULE FOR ${months[currentDate.getMonth()].toUpperCase()} ${selectedDate}`}
                            </Text>
                            <TouchableOpacity onPress={() => setFilterVisible(!filterVisible)}>
                                <MaterialIcons name="tune" size={18} color={COLORS.muted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{getCalendarMeetings().length} MEETINGS</Text>
                        </View>

                        {filterVisible && (
                            <View style={styles.filterMenu}>
                                {['All', 'Confirmed', 'Invitations'].map((f) => (
                                    <TouchableOpacity
                                        key={f}
                                        style={styles.filterMenuItem}
                                        onPress={() => {
                                            setActiveFilter(f);
                                            setFilterVisible(false);
                                        }}
                                    >
                                        <Text style={[styles.filterMenuText, activeFilter === f && { color: COLORS.primary }]}>{f}</Text>
                                        {activeFilter === f && <MaterialIcons name="check" size={16} color={COLORS.primary} />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Render Dynamic Meetings */}
                    {getCalendarMeetings().length > 0 ? (
                        getCalendarMeetings().map((m, i) => renderMeetingCard(m, i))
                    ) : (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: COLORS.muted }}>No meetings for this date</Text>
                        </View>
                    )}
                </ScrollView>
            ) : (
                <FlatList
                    data={meetings}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => (
                        <View style={{ marginBottom: 16 }}>
                            <View style={styles.dayHeader}>
                                <Text style={styles.dayTitle}>{new Date(item.start_time).toLocaleDateString()}</Text>
                            </View>
                            {renderMeetingCard(item, index)}
                        </View>
                    )}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.primary]}
                        />
                    }
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        loadingMore ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <ActivityIndicator size="small" color={COLORS.primary} />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        !loading ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Text style={{ color: COLORS.muted }}>No meetings found</Text>
                            </View>
                        ) : null
                    }
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {/* FAB */}
            <TouchableOpacity style={styles.fab}>
                <MaterialIcons name="add" size={32} color={COLORS.white} />
            </TouchableOpacity>
        </SafeAreaView >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconBg: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
    },
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        padding: 6,
    },
    notifDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.danger,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    tabContainer: {
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
    tabSwitcher: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 14,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    activeTab: {
        backgroundColor: COLORS.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,

    },
    tabText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    activeTabText: {
        color: COLORS.text,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    monthSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 24,
        marginBottom: 20,
    },
    monthLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    monthText: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    arrowGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    todayBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#F1F5F9',
        borderRadius: 8,
        marginRight: 4,
    },
    todayText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    arrowBtn: {
        padding: 4,
    },
    calendarStrip: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 32,
    },
    selectorGroup: {
        flexDirection: 'row',
        gap: 8,
    },
    selectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 4,
    },
    selectText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
    dateColumn: {
        alignItems: 'center',
        gap: 12,
    },
    dayLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.muted,
    },
    dateCircle: {
        width: 44,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeDateCircle: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 10,

    },
    dateText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    activeDateText: {
        color: COLORS.white,
    },
    activeDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.white,
        marginTop: 4,
    },
    dottedRow: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 4,
    },
    smallDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: COLORS.primary,
        opacity: 0.5,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '900',
        color: COLORS.muted,
        letterSpacing: 1.5,
    },
    countBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    countText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
    },
    card: {
        marginHorizontal: 20,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderLeftWidth: 1,
    },
    cardBlue: {
        borderColor: 'rgba(26, 35, 126, 0.15)',
    },
    cardOrange: {
        borderColor: 'rgba(249, 115, 22, 0.15)',
    },
    cardGreen: {
        borderColor: 'rgba(16, 185, 129, 0.15)',
    },
    cardPurple: {
        borderColor: 'rgba(139, 92, 246, 0.15)',
    },
    cardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    cardInfo: {
        flex: 1,
    },
    badgeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    timeTextBlue: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.primary,
    },
    timeTextOrange: {
        fontSize: 11,
        fontWeight: '800',
        color: '#EA580C',
    },
    timeTextGreen: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.success,
        marginBottom: 6,
    },
    timeTextPurple: {
        fontSize: 11,
        fontWeight: '800',
        color: '#8B5CF6',
        marginBottom: 6,
    },
    liveBadge: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 20,
    },
    liveBadgeText: {
        fontSize: 9,
        fontWeight: '900',
        color: COLORS.white,
    },
    inviteBadge: {
        backgroundColor: '#FFEDD5',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 20,
    },
    inviteBadgeText: {
        fontSize: 9,
        fontWeight: '900',
        color: '#C2410C',
    },
    cardMainTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    avatarStack: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    avatarCount: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E2E8F0',
        borderWidth: 2,
        borderColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarCountText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.textSecondary,
    },
    singleAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    initialsBadge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.success,
    },
    initialsBadgePurple: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#EDE9FE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsTextPurple: {
        fontSize: 12,
        fontWeight: '800',
        color: '#8B5CF6',
    },
    cardActions: {
        flexDirection: 'row',
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        paddingTop: 16,
    },
    primaryBtnBlue: {
        flex: 1,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        height: 40,
        borderRadius: 10,
    },
    primaryBtnText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '700',
    },
    declineBtn: {
        flex: 1,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    declineText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    acceptBtn: {
        flex: 1,
        backgroundColor: '#F97316',
        justifyContent: 'center',
        alignItems: 'center',
        height: 40,
        borderRadius: 10,
    },
    acceptText: {
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '700',
    },
    moreBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryBtn: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        height: 40,
        borderRadius: 10,
    },
    secondaryBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
    primaryBtnOrange: {
        flex: 1,
        backgroundColor: '#F97316',
        justifyContent: 'center',
        alignItems: 'center',
        height: 40,
        borderRadius: 10,
    },
    listContainer: {
        paddingTop: 24,
    },
    daySection: {
        marginBottom: 32,
    },
    dayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    dayTitle: {
        fontSize: 14,
        fontWeight: '900',
        color: COLORS.text,
        letterSpacing: 0.5,
    },
    daySubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.muted,
    },
    listConflictAlert: {
        marginHorizontal: 20,
        backgroundColor: '#FEF2F2',
        borderRadius: 16,
        padding: 12,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.danger,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    listAlertText: {
        fontSize: 11,
        color: '#B91C1C',
        fontWeight: '600',
        flex: 1,
    },
    conflictAlert: {
        marginHorizontal: 20,
        backgroundColor: '#FEF2F2',
        borderRadius: 20,
        padding: 16,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.danger,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    alertIconBg: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    alertContent: {
        flex: 1,
    },
    alertTitle: {
        fontSize: 11,
        fontWeight: '900',
        color: COLORS.danger,
        letterSpacing: 1,
    },
    alertDesc: {
        fontSize: 11,
        color: '#7F1D1D',
        fontWeight: '500',
        marginTop: 2,
        lineHeight: 16,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,

    },
    monthDropdown: {
        position: 'absolute',
        top: 60,
        left: 20,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 8,
        width: 160,
        zIndex: 1000,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,

        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
    },
    dropdownText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '500',
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    filterMenu: {
        position: 'absolute',
        top: 50,
        right: 20,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 8,
        width: 180,
        zIndex: 1000,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,

        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    filterMenuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
    },
    filterMenuText: {
        fontSize: 14,
        color: COLORS.text,
        fontWeight: '600',
    },
    fullDateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
        gap: 8,
    },
    fullDateText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    cardAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.white,
    },
});
