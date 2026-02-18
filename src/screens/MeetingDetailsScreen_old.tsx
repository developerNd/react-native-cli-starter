import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';

export default function MeetingDetailsScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { id } = route.params || {};

    return (
        <SafeAreaView style={styles.container}>
            {/* Nav Bar */}
            <View style={styles.navBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialIcons name="chevron-left" size={32} color={COLORS.primary} />
                    <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.navTitle}>Event Details</Text>
                <TouchableOpacity style={styles.moreBtn}>
                    <MaterialIcons name="more-horiz" size={24} color={COLORS.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Header Information */}
                <View style={styles.header}>
                    <View style={styles.tagRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryText}>STRATEGY</Text>
                        </View>
                        <Text style={styles.subtext}>CRM Integration • #{id || '882'}</Text>
                    </View>
                    <Text style={styles.title}>Enterprise Sales Strategy Review</Text>

                    <View style={styles.timeRow}>
                        <View style={styles.calendarIconBg}>
                            <MaterialIcons name="calendar-today" size={18} color={COLORS.primary} />
                        </View>
                        <View>
                            <Text style={styles.dayText}>Tomorrow</Text>
                            <Text style={styles.timeRangeText}>10:30 AM - 12:00 PM (1.5h)</Text>
                        </View>
                    </View>
                </View>

                {/* Primary Actions */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.joinBtn}>
                        <MaterialIcons name="videocam" size={24} color={COLORS.white} />
                        <Text style={styles.joinBtnText}>Join Meeting</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconActionBtn}>
                        <MaterialIcons name="share" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconActionBtn}>
                        <MaterialIcons name="edit" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                </View>

                {/* Location Card */}
                <View style={styles.locationCard}>
                    <View style={styles.mapPlaceholder}>
                        <View style={styles.pinBg}>
                            <MaterialIcons name="location-on" size={32} color={COLORS.white} />
                        </View>
                        <Image
                            source={{ uri: 'https://picsum.photos/seed/map/400/150' }}
                            style={styles.mapImage}
                        />
                    </View>
                    <View style={styles.locationInfo}>
                        <View style={styles.locationTextContainer}>
                            <Text style={styles.roomName}>Conference Room A-4</Text>
                            <Text style={styles.addressText}>300 Mission St, San Francisco</Text>
                        </View>
                        <TouchableOpacity style={styles.directionsBtn}>
                            <Text style={styles.directionsText}>Directions</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Attendees Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Attendees</Text>
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>12 Members</Text>
                        </View>
                    </View>

                    <View style={styles.attendeeList}>
                        {[
                            { name: 'Marcus Thorne', role: 'PROJECT LEAD', status: 'ACCEPTED', color: '#DCFCE7', textColor: '#166534', online: true },
                            { name: 'Sarah Chen', role: 'ACCOUNT EXEC', status: 'PENDING', color: '#FEF3C7', textColor: '#92400E', online: true },
                            { name: 'David Kim', role: 'SALES OPS', status: 'DECLINED', color: '#FEE2E2', textColor: '#991B1B', online: false },
                        ].map((person, i) => (
                            <View key={i} style={styles.attendeeItem}>
                                <View style={styles.avatarContainer}>
                                    <Image
                                        source={{ uri: `https://i.pravatar.cc/100?u=${person.name}` }}
                                        style={[styles.avatar, !person.online && styles.avatarOffline]}
                                    />
                                    {person.online && <View style={styles.statusDot} />}
                                </View>
                                <View style={styles.attendeeInfo}>
                                    <Text style={styles.attendeeName}>{person.name}</Text>
                                    <Text style={styles.attendeeRole}>{person.role}</Text>
                                </View>
                                <View style={[styles.statusBadge, { backgroundColor: person.color }]}>
                                    <Text style={[styles.statusBadgeText, { color: person.textColor }]}>{person.status}</Text>
                                </View>
                            </View>
                        ))}
                    </View>

                    <TouchableOpacity style={styles.showAllBtn}>
                        <Text style={styles.showAllText}>Show All 12 Attendees</Text>
                    </TouchableOpacity>
                </View>

                {/* Agenda Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Agenda</Text>
                    <View style={styles.agendaTimeline}>
                        {[
                            { time: '10:30 — 10:45 AM', title: 'Q3 Performance Overview', desc: 'Brief summary of sales figures and lead conversion rates from previous quarter. Focusing on major enterprise accounts.', active: true },
                            { time: '10:45 — 11:30 AM', title: 'Enterprise Pipeline Review', desc: 'Detailed discussion of high-value prospects and resource allocation. Prioritizing Tier 1 targets for the next 4 weeks.', active: false },
                            { time: '11:30 — 12:00 PM', title: 'Action Items & Next Steps', desc: 'Assigning responsibilities and setting deadlines for the upcoming month.', active: false },
                        ].map((item, i, arr) => (
                            <View key={i} style={styles.agendaItem}>
                                <View style={styles.timelineSidebar}>
                                    <View style={[styles.timelineNode, item.active && styles.activeNode]}>
                                        {item.active && <View style={styles.activeNodeDot} />}
                                    </View>
                                    {i < arr.length - 1 && <View style={styles.timelineLine} />}
                                </View>
                                <View style={styles.agendaContent}>
                                    <Text style={[styles.agendaTime, item.active && styles.activeAgendaTime]}>{item.time}</Text>
                                    <Text style={styles.agendaTitle}>{item.title}</Text>
                                    <Text style={styles.agendaDesc}>{item.desc}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Notes Section */}
                <View style={[styles.section, { marginBottom: 60 }]}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Notes</Text>
                        <TouchableOpacity style={styles.newNoteBtn}>
                            <MaterialIcons name="add" size={16} color={COLORS.primary} />
                            <Text style={styles.newNoteText}>New Note</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.noteCard}>
                        <View style={styles.noteLeftAccent} />
                        <View style={styles.noteContent}>
                            <View style={styles.noteHeader}>
                                <View style={styles.noteIconBg}>
                                    <MaterialIcons name="description" size={14} color={COLORS.primary} />
                                </View>
                                <Text style={styles.noteMeta}>INTERNAL TEAM NOTE • 2h ago</Text>
                            </View>
                            <Text style={styles.noteText}>
                                Please ensure the CRM integration deck is updated with the latest API changes before presenting to the client stakeholders. Focus on the
                                <Text style={styles.noteLink}> v3 middleware</Text> authentication flow specifically.
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 12,
        backgroundColor: COLORS.white,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backText: {
        fontSize: 16,
        color: COLORS.primary,
        marginLeft: -4,
    },
    navTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
    },
    moreBtn: {
        padding: 8,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    header: {
        padding: 24,
        backgroundColor: COLORS.white,
    },
    tagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    categoryBadge: {
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    categoryText: {
        fontSize: 10,
        fontWeight: '800',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    subtext: {
        fontSize: 12,
        color: COLORS.muted,
        fontWeight: '500',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        lineHeight: 34,
        marginBottom: 24,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    calendarIconBg: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    timeRangeText: {
        fontSize: 13,
        color: COLORS.muted,
        marginTop: 2,
    },
    actionRow: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        paddingBottom: 32,
        backgroundColor: COLORS.white,
        gap: 12,
    },
    joinBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        height: 54,
        borderRadius: 16,
        gap: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    joinBtnText: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.white,
    },
    iconActionBtn: {
        width: 54,
        height: 54,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationCard: {
        margin: 24,
        backgroundColor: COLORS.white,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 3,
    },
    mapPlaceholder: {
        height: 150,
        backgroundColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    pinBg: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    locationTextContainer: {
        flex: 1,
    },
    roomName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    addressText: {
        fontSize: 12,
        color: COLORS.muted,
        marginTop: 2,
    },
    directionsBtn: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    directionsText: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
    },
    section: {
        paddingHorizontal: 24,
        marginBottom: 40,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
    },
    countBadge: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    countText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.muted,
    },
    attendeeList: {
        gap: 12,
    },
    attendeeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarOffline: {
        opacity: 0.5,
    },
    statusDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#22C55E',
        borderWidth: 3,
        borderColor: COLORS.white,
    },
    attendeeInfo: {
        flex: 1,
        marginLeft: 16,
    },
    attendeeName: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },
    attendeeRole: {
        fontSize: 11,
        color: COLORS.muted,
        fontWeight: '600',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontSize: 9,
        fontWeight: '900',
    },
    showAllBtn: {
        marginTop: 16,
        width: '100%',
        height: 52,
        backgroundColor: COLORS.white,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    showAllText: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.textSecondary,
    },
    agendaTimeline: {
        paddingLeft: 4,
    },
    agendaItem: {
        flexDirection: 'row',
        gap: 16,
    },
    timelineSidebar: {
        alignItems: 'center',
        width: 24,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 4,
    },
    timelineNode: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeNode: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.white,
    },
    activeNodeDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: COLORS.primary,
        borderWidth: 2,
        borderColor: 'rgba(79, 70, 229, 0.2)',
    },
    agendaContent: {
        flex: 1,
        paddingBottom: 24,
    },
    agendaTime: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.muted,
        textTransform: 'uppercase',
    },
    activeAgendaTime: {
        color: COLORS.primary,
    },
    agendaTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: 4,
    },
    agendaDesc: {
        fontSize: 13,
        color: COLORS.textSecondary,
        lineHeight: 18,
        marginTop: 8,
    },
    newNoteBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(79, 70, 229, 0.08)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 4,
    },
    newNoteText: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.primary,
    },
    noteCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 2,
    },
    noteLeftAccent: {
        width: 4,
        backgroundColor: COLORS.primary,
    },
    noteContent: {
        flex: 1,
        padding: 20,
    },
    noteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    noteIconBg: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noteMeta: {
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.muted,
        letterSpacing: 0.5,
    },
    noteText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        lineHeight: 22,
        fontWeight: '500',
    },
    noteLink: {
        color: COLORS.primary,
        fontWeight: '700',
    }
});
