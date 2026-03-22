import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';

export default function LiveChatScreen() {
    const navigation = useNavigation<any>();

    const chats = [
        {
            id: '1',
            name: 'Sarah Jenkins',
            label: 'ENTERPRISE LEAD',
            time: '10:24 AM',
            preview: 'Hi there! I had a few questions about the enterprise pricing...',
            unread: 2,
            online: true,
            avatar: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=random&color=fff',
        },
        {
            id: '2',
            name: 'Michael Chen',
            label: 'HOT LEAD',
            time: '9:45 AM',
            preview: 'Thanks for the demo! When can we schedule a follow-up?',
            unread: 0,
            online: true,
            avatar: 'https://ui-avatars.com/api/?name=Michael+Chen&background=random&color=fff',
        },
        {
            id: '3',
            name: 'Emma Rodriguez',
            label: 'QUALIFIED',
            time: 'Yesterday',
            preview: 'Perfect! I\'ll discuss this with my team and get back to you.',
            unread: 0,
            online: false,
            avatar: 'https://ui-avatars.com/api/?name=Emma+Rodriguez&background=random&color=fff',
        },
        {
            id: '4',
            name: 'David Park',
            label: 'NEW LEAD',
            time: 'Yesterday',
            preview: 'Is there a trial version available?',
            unread: 1,
            online: false,
            avatar: 'https://ui-avatars.com/api/?name=David+Park&background=random&color=fff',
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Live Chat</Text>
                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="search" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="more-vert" size={24} color={COLORS.primary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <TouchableOpacity style={[styles.filterTab, styles.filterTabActive]}>
                    <Text style={[styles.filterText, styles.filterTextActive]}>All</Text>
                    <View style={styles.filterBadge}>
                        <Text style={styles.filterBadgeText}>12</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.filterTab}>
                    <Text style={styles.filterText}>Unread</Text>
                    <View style={[styles.filterBadge, { backgroundColor: '#FEE2E2' }]}>
                        <Text style={[styles.filterBadgeText, { color: '#EF4444' }]}>3</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Chat List */}
            <ScrollView style={styles.chatList} showsVerticalScrollIndicator={false}>
                {chats.map((chat) => (
                    <TouchableOpacity
                        key={chat.id}
                        style={styles.chatItem}
                        onPress={() => navigation.navigate('ChatDetails')}
                    >
                        <View style={styles.avatarContainer}>
                            <Image source={{ uri: chat.avatar }} style={styles.avatar} />
                            {chat.online && <View style={styles.onlineDot} />}
                        </View>
                        <View style={styles.chatContent}>
                            <View style={styles.chatHeader}>
                                <View style={styles.chatTitleRow}>
                                    <Text style={styles.chatName}>{chat.name}</Text>
                                    <View style={styles.labelBadge}>
                                        <Text style={styles.labelText}>{chat.label}</Text>
                                    </View>
                                </View>
                                <Text style={styles.chatTime}>{chat.time}</Text>
                            </View>
                            <View style={styles.chatFooter}>
                                <Text style={styles.chatPreview} numberOfLines={1}>
                                    {chat.preview}
                                </Text>
                                {chat.unread > 0 && (
                                    <View style={styles.unreadBadge}>
                                        <Text style={styles.unreadText}>{chat.unread}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity style={styles.fab}>
                <MaterialIcons name="add" size={28} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.primary,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: 'white',
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    filterTab: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    filterTabActive: {
        backgroundColor: COLORS.primary,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    filterTextActive: {
        color: 'white',
    },
    filterBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 24,
        alignItems: 'center',
    },
    filterBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: 'white',
    },
    chatList: {
        flex: 1,
    },
    chatItem: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        gap: 12,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
    },
    onlineDot: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#10B981',
        borderWidth: 2,
        borderColor: 'white',
    },
    chatContent: {
        flex: 1,
        justifyContent: 'center',
    },
    chatHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    chatTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    chatName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
    },
    labelBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    labelText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    chatTime: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    chatFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    chatPreview: {
        fontSize: 14,
        color: '#64748B',
        flex: 1,
    },
    unreadBadge: {
        backgroundColor: COLORS.coral,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 20,
        alignItems: 'center',
        marginLeft: 8,
    },
    unreadText: {
        fontSize: 11,
        fontWeight: '700',
        color: 'white',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.coral,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 0,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
});
