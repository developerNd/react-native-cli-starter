import Icon from 'react-native-vector-icons/Ionicons';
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
    Linking,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { getMeetings, deleteMeeting, rescheduleMeeting, assignMeetingHost, TeamMember, Meeting, getUnreadNotificationsCount } from '../../lib/api';
import { MeetingActionSheet } from '../../components/MeetingActionSheet';
import { toCallablePhone } from '../../lib/phone';
import { RescheduleModal } from '../../components/RescheduleModal';
import { AppModal, AppModalType } from '../../components/AppModal';
import { HostAssignModal } from '../../components/HostAssignModal';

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
    const horizontalScrollRef = React.useRef<ScrollView>(null);
    const screenWidth = Dimensions.get('window').width;

    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [actionSheetMeeting, setActionSheetMeeting] = useState<Meeting | null>(null);
    const [rescheduleTarget, setRescheduleTarget] = useState<Meeting | null>(null);
    const [cancelTarget, setCancelTarget] = useState<Meeting | null>(null);
    const [hostTarget, setHostTarget] = useState<Meeting | null>(null);
    const [cancelling, setCancelling] = useState(false);
    const [resultModal, setResultModal] = useState<{ type: AppModalType; title: string; message?: string } | null>(null);

    const fetchMeetings = async (pageNum: number = 1, append: boolean = false) => {
        try {
            if (pageNum === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            // Use type: 'all' to get both past and upcoming for the calendar
            const response = await getMeetings({
                page: pageNum,
                type: 'all',
                per_page: 500 // Load a large batch to prevent onEndReached from firing continuously for locally filtered lists
            });

            if (response) {
                const data = response as any;
                let newMeetings: Meeting[] = [];
                let hasJoinedMore = false;

                if (data.data && Array.isArray(data.data)) {
                    // Paginated
                    newMeetings = data.data;
                    hasJoinedMore = data.current_page < data.last_page;
                } else if (Array.isArray(response)) {
                    // Array
                    newMeetings = response;
                    hasJoinedMore = false;
                }

                const rawMeetings = newMeetings;
                const combinedMeetings = append ? [...meetings, ...rawMeetings] : rawMeetings;

                // Ensure uniqueness by ID
                const uniqueMeetingsList = Array.from(new Map<number, Meeting>(combinedMeetings.map((m: Meeting) => [m.id, m])).values());

                // Sort everything ASC (oldest to newest) for chronological calendar view
                uniqueMeetingsList.sort((a, b) => safeParseDate(a.start_time).getTime() - safeParseDate(b.start_time).getTime());

                setMeetings(uniqueMeetingsList);
                setHasMore(hasJoinedMore);
            }
        } catch (error: any) {
            // Silently ignore subscription expiration errors as they are 
            // handled at the navigation level by SubscriptionGuard
            if (error?.response?.status === 402 || error?.response?.status === 403 || error?.message?.includes('subscription')) {
                return;
            }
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
        if (!loading && !loadingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchMeetings(nextPage, true);
        }
    };

    // Refetch every time this screen gains focus, so cancelling/rescheduling
    // a meeting on the details screen is reflected here without a manual pull-to-refresh.
    useFocusEffect(
        React.useCallback(() => {
            setPage(1);
            fetchMeetings(1, false);
            getUnreadNotificationsCount().then(res => {
                if (res) setUnreadCount(res.count || 0);
            }).catch(() => { });
        }, [])
    );

    const safeParseDate = (dateString: string) => {
        if (!dateString) return new Date();
        // Force UTC if Z is missing, regardless of T
        if (!dateString.includes('Z')) {
            // Some strings have a space, some have a T, ensure we have T and Z
            const iso = dateString.replace(' ', 'T');
            return new Date(iso + 'Z');
        }
        return new Date(dateString);
    };

    // Helper to format time
    const formatTime = (dateString: string) => {
        const date = safeParseDate(dateString);
        // Force UTC display to match dashboard
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
            timeZone: 'UTC'
        });
    };

    // Helper to format date as "1 jan 2026"
    const formatDateShort = (dateString: string) => {
        const date = safeParseDate(dateString);
        const day = date.getUTCDate();
        const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toLowerCase();
        const year = date.getUTCFullYear();
        return `${day} ${month} ${year}`;
    };

    // Helper to get duration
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
        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`);
    };

    const showResult = (type: AppModalType, title: string, message?: string) => {
        setResultModal({ type, title, message });
    };

    const handleConfirmReschedule = async (date: string, time: string) => {
        if (!rescheduleTarget) return;
        try {
            const start = safeParseDate(rescheduleTarget.start_time);
            const end = safeParseDate(rescheduleTarget.end_time);
            const durationMinutes = Math.max(15, Math.round((end.getTime() - start.getTime()) / 60000));

            const result = await rescheduleMeeting(rescheduleTarget.id, date, time, durationMinutes);
            const updatedBooking = result?.booking;

            setMeetings(prev => prev.map(m => m.id === rescheduleTarget.id ? {
                ...m,
                start_time: updatedBooking?.start_time || m.start_time,
                end_time: updatedBooking?.end_time || m.end_time,
                status: updatedBooking?.status || 'confirmed',
            } : m));

            setRescheduleTarget(null);
            showResult('success', 'Success', 'Meeting rescheduled successfully.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to reschedule meeting');
        }
    };

    const confirmCancelMeeting = async () => {
        if (!cancelTarget) return;
        try {
            setCancelling(true);
            const result = await deleteMeeting(cancelTarget.id);
            setMeetings(prev => prev.map(m => m.id === cancelTarget.id ? {
                ...m,
                status: result?.booking?.status || 'cancelled',
            } : m));
            setCancelTarget(null);
            showResult('success', 'Meeting Cancelled', 'This meeting has been marked as cancelled.');
        } catch (error: any) {
            setCancelTarget(null);
            showResult('error', 'Error', error?.message || 'Failed to cancel meeting');
        } finally {
            setCancelling(false);
        }
    };

    const handleAssignHost = async (member: TeamMember | null) => {
        if (!hostTarget) return;
        try {
            const result = await assignMeetingHost(hostTarget.id, member?.id ?? null);
            const updatedBooking = result?.booking;
            setMeetings(prev => prev.map(m => m.id === hostTarget.id ? {
                ...m,
                user_id: updatedBooking?.user_id ?? member?.id ?? null,
                assigned_to: member ? { id: member.id, name: member.name, email: member.email } : null,
            } : m));
            setHostTarget(null);
            showResult('success', 'Success', member ? `Assigned to ${member.name}.` : 'Host unassigned.');
        } catch (error: any) {
            showResult('error', 'Error', error?.message || 'Failed to assign host');
        }
    };

    // Applies the "All / Confirmed / Cancelled" status filter from the filter menu
    const matchesStatusFilter = (m: Meeting) => {
        if (activeFilter === 'Confirmed') return m.status !== 'cancelled';
        if (activeFilter === 'Cancelled') return m.status === 'cancelled';
        return true;
    };

    // Filter meetings for selected date (Calendar View)
    const getCalendarMeetings = () => {
        return meetings.filter(m => {
            if (!matchesStatusFilter(m)) return false;
            const mDate = safeParseDate(m.start_time);
            // Use UTC dates to match dashboard and our formatting
            return mDate.getUTCDate() === selectedDate &&
                mDate.getUTCMonth() === currentDate.getMonth() &&
                mDate.getUTCFullYear() === currentDate.getFullYear();
        });
    };

    const renderMeetingCard = (meeting: Meeting, index: number) => {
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
                    onPress={() => navigation.navigate('MeetingDetails', { meeting })}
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

    const formatShortTime = (dateString: string) => {
        const date = safeParseDate(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
            timeZone: 'UTC'
        });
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

    const upcomingMeetings = React.useMemo(() => {
        // Show upcoming + meetings from last hour, filtered by the active status filter
        return meetings.filter(m =>
            matchesStatusFilter(m) &&
            safeParseDate(m.start_time).getTime() >= new Date().getTime() - 3600000
        );
    }, [meetings, activeFilter]);

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerLeft}>
                        <View style={styles.iconBg}>
                            <Icon name="calendar-outline" size={20} color="#1b1b1f" />
                        </View>
                        <Text style={styles.headerTitle}>Meetings</Text>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity
                            style={styles.iconButtonHighlighted}
                            onPress={() => navigation.navigate('EventTypes')}
                        >
                            <MaterialIcons name="edit-calendar" size={24} color={COLORS.brand} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => navigation.navigate('MeetingHistory')}
                        >
                            <MaterialIcons name="history" size={24} color="#1b1b1f" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => navigation.navigate('MeetingsSearch')}
                        >
                            <Icon name="search-outline" size={24} color="#1b1b1f" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => navigation.navigate('Notifications')}
                        >
                            <Icon name="notifications-outline" size={24} color="#1b1b1f" />
                            {unreadCount > 0 && <View style={styles.notifDot} />}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Tab Switcher */}
                <View style={styles.tabContainer}>
                    <View style={styles.tabSwitcher}>
                        <TouchableOpacity
                            onPress={() => {
                                setView('calendar');
                                horizontalScrollRef.current?.scrollTo({ x: 0, animated: true });
                            }}
                            style={[styles.tab, view === 'calendar' && styles.activeTab]}
                        >
                            <Text style={[styles.tabText, view === 'calendar' && styles.activeTabText]}>Calendar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => {
                                setView('list');
                                horizontalScrollRef.current?.scrollTo({ x: screenWidth, animated: true });
                            }}
                            style={[styles.tab, view === 'list' && styles.activeTab]}
                        >
                            <Text style={[styles.tabText, view === 'list' && styles.activeTabText]}>List</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.brand} />
                </View>
            ) : (
                <ScrollView
                    ref={horizontalScrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    contentOffset={{ x: view === 'list' ? screenWidth : 0, y: 0 }}
                    onMomentumScrollEnd={(e) => {
                        const page = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
                        const views: ('calendar' | 'list')[] = ['calendar', 'list'];
                        if (views[page] && views[page] !== view) {
                            setView(views[page]);
                        }
                    }}
                >
                    <View style={{ width: screenWidth, flex: 1 }}>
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
                                <Icon name="chevron-down-outline" size={18} color={COLORS.brand} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.selectBtn}
                                onPress={() => {
                                    setYearMenuVisible(!yearMenuVisible);
                                    setMonthMenuVisible(false);
                                }}
                            >
                                <Text style={styles.selectText}>{currentDate.getFullYear()}</Text>
                                <Icon name="chevron-down-outline" size={18} color={COLORS.brand} />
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
                                <Icon name="chevron-back-outline" size={24} color={COLORS.textSecondary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.arrowBtn} onPress={() => changeDate(1)}>
                                <Icon name="chevron-forward-outline" size={24} color={COLORS.textSecondary} />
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
                                            <Text style={[styles.dropdownText, currentDate.getMonth() === index && { color: COLORS.brand, fontWeight: '700' }]}>{month}</Text>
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
                                            <Text style={[styles.dropdownText, currentDate.getFullYear() === year && { color: COLORS.brand, fontWeight: '700' }]}>{year}</Text>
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
                        {days.map((date) => {
                            const dayNum = date.getDate();
                            const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][date.getDay()];
                            const isSelected = selectedDate === dayNum;
                            const key = date.toISOString();

                            return (
                                <View key={key} style={styles.dateColumn}>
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
                        <Icon name="calendar-clear-outline" size={18} color={COLORS.brand} />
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
                                <Icon name="options-outline" size={18} color={COLORS.muted} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{getCalendarMeetings().length} MEETINGS</Text>
                        </View>

                        {filterVisible && (
                            <View style={styles.filterMenu}>
                                {['All', 'Confirmed', 'Cancelled'].map((f) => (
                                    <TouchableOpacity
                                        key={f}
                                        style={styles.filterMenuItem}
                                        onPress={() => {
                                            setActiveFilter(f);
                                            setFilterVisible(false);
                                        }}
                                    >
                                        <Text style={[styles.filterMenuText, activeFilter === f && { color: COLORS.brand }]}>{f}</Text>
                                        {activeFilter === f && <Icon name="checkmark-outline" size={16} color={COLORS.brand} />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Render Dynamic Meetings */}
                    {getCalendarMeetings().length > 0 ? (
                        getCalendarMeetings().map((m) => (
                            <View key={m.id}>
                                {renderMeetingCard(m, 0)}
                            </View>
                        ))
                    ) : (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: COLORS.muted }}>No meetings for this date</Text>
                        </View>
                    )}
                        </ScrollView>
                    </View>
                    <View style={{ width: screenWidth, flex: 1 }}>
                        <FlatList
                    data={upcomingMeetings}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => {
                        const currentDay = formatDateShort(item.start_time);
                        const previousDay = index > 0 ? formatDateShort(upcomingMeetings[index - 1].start_time) : null;
                        const showHeader = currentDay !== previousDay;

                        return (
                            <View key={`${item.id}-${index}`} collapsable={false} style={{ marginBottom: 16 }}>
                                {showHeader && (
                                    <View style={styles.dayHeader}>
                                        <Text style={styles.dayTitle}>{currentDay}</Text>
                                    </View>
                                )}
                                {renderMeetingCard(item, index)}
                            </View>
                        );
                    }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.brand]}
                        />
                    }
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={<View style={{ paddingBottom: 40 }} />}
                    ListEmptyComponent={
                        !loading ? (
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Text style={{ color: COLORS.muted }}>No meetings found</Text>
                            </View>
                        ) : null
                    }
                    initialNumToRender={10}
                    removeClippedSubviews={false}
                    contentContainerStyle={styles.listContainer}
                />
                    </View>
                </ScrollView>
            )}

            <MeetingActionSheet
                visible={!!actionSheetMeeting}
                onClose={() => setActionSheetMeeting(null)}
                title={actionSheetMeeting?.title}
                isCancelled={actionSheetMeeting?.status === 'cancelled'}
                isPast={!!actionSheetMeeting && safeParseDate(actionSheetMeeting.end_time) < new Date()}
                hasPhone={!!actionSheetMeeting?.lead?.phone}
                hasMeetingLink={!!actionSheetMeeting?.meeting_link}
                onViewDetails={() => actionSheetMeeting && navigation.navigate('MeetingDetails', { meeting: actionSheetMeeting })}
                onCall={() => handleCall(actionSheetMeeting?.lead?.phone)}
                onWhatsApp={() => handleWhatsApp(actionSheetMeeting?.lead?.phone)}
                onJoin={() => actionSheetMeeting?.meeting_link && Linking.openURL(actionSheetMeeting.meeting_link)}
                onReschedule={() => setRescheduleTarget(actionSheetMeeting)}
                onCancel={() => setCancelTarget(actionSheetMeeting)}
                onReassignHost={() => setHostTarget(actionSheetMeeting)}
            />

            <RescheduleModal
                visible={!!rescheduleTarget}
                onClose={() => setRescheduleTarget(null)}
                onConfirm={handleConfirmReschedule}
            />

            <HostAssignModal
                visible={!!hostTarget}
                currentHostId={hostTarget?.user_id}
                onClose={() => setHostTarget(null)}
                onSelect={handleAssignHost}
            />

            <AppModal
                visible={!!cancelTarget}
                type="confirm"
                title="Cancel Meeting"
                message="Are you sure you want to cancel this meeting? This cannot be undone."
                confirmText="Cancel Meeting"
                cancelText="Keep Meeting"
                destructive
                loading={cancelling}
                onConfirm={confirmCancelMeeting}
                onDismiss={() => setCancelTarget(null)}
            />

            <AppModal
                visible={!!resultModal}
                type={resultModal?.type || 'info'}
                title={resultModal?.title || ''}
                message={resultModal?.message}
                onDismiss={() => setResultModal(null)}
            />
        </SafeAreaView>
        </LinearGradient>
    );
}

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
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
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
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        padding: 6,
    },
    iconButtonHighlighted: {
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
        backgroundColor: COLORS.white,
        borderRadius: 12,
        padding: 4,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: '#d1d5db',
        shadowOpacity: 0,
        elevation: 0,
    },
    tab: {
        flex: 1,
        paddingVertical: 7,
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: 'transparent',
    },
    activeTab: {
        backgroundColor: '#ffffff',
        borderColor: '#d1d5db',
        shadowOpacity: 0,
        elevation: 0,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#44464f',
    },
    activeTabText: {
        color: COLORS.brand,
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
        fontWeight: '700',
        color: COLORS.slate[800],
    },
    arrowGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    todayBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: COLORS.white,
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
        backgroundColor: COLORS.brandOverlay,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 4,
    },
    selectText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.brand,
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
    activeTabBtn: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
    },
    activeDateCircle: {
        backgroundColor: COLORS.brand,
        shadowColor: COLORS.brand,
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
        backgroundColor: COLORS.brand,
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
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    countText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.brand,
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
        color: COLORS.brand,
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
        backgroundColor: COLORS.brand,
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
        backgroundColor: COLORS.brand,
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
    monthDropdown: {
        position: 'absolute',
        top: 60,
        left: 20,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        padding: 8,
        width: 160,
        zIndex: 1000,
        shadowColor: COLORS.slate[900],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
    },
    dropdownText: {
        fontSize: 14,
        color: COLORS.slate[700],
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
        shadowColor: COLORS.slate[900],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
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
        color: COLORS.slate[700],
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
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.slate[700],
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
    miniHistoryBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: COLORS.slate[100],
        justifyContent: 'center',
        alignItems: 'center',
    },
    historyBtnActive: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        backgroundColor: COLORS.brandOverlay,
    },
    historyBtnText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.brand,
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
        backgroundColor: COLORS.slate[50],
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
});
