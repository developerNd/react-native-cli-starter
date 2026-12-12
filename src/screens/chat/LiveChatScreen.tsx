import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect, useCallback } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, StatusBar, FlatList, TextInput } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { getLeadsWithLatestMessages, getEvolutionConversations } from '../../lib/api';
import { useFocusEffect } from '@react-navigation/native';

export default function LiveChatScreen() {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const [chats, setChats] = useState<any[]>([]);
    const [mode, setMode] = useState<'whatsapp' | 'evolution'>('whatsapp');
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const fetchChats = async (pageNumber = 1, query = '', isSilent = false) => {
        if (!isSilent) {
            if (pageNumber === 1) setIsLoading(true);
            else setIsFetchingMore(true);
        }
        try {
            if (mode === 'whatsapp') {
                const response = await getLeadsWithLatestMessages(pageNumber, 20, query);
                const dataArray = Array.isArray(response) ? response : (response?.data || []);
                if (Array.isArray(dataArray)) {
                    if (dataArray.length < 20) setHasMore(false);
                    const mappedChats = dataArray.map((chat: any) => ({
                        id: chat.conversation_id || chat.id,
                        name: chat.lead?.name || chat.name || chat.conversation_id,
                        phone: chat.lead?.phone || chat.phone_number || chat.conversation_id,
                        leadId: chat.lead?.id || null,
                        label: chat.priority || (chat.unread_count > 0 ? 'HIGH' : 'LOW'),
                        time: chat.last_message?.timestamp ? new Date(chat.last_message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never',
                        preview: chat.last_message?.content || 'Started a conversation',
                        unread: chat.unread_count || 0,
                        online: true,
                        avatar: chat.lead?.avatar || chat.avatar || `https://ui-avatars.com/api/?name=${chat.lead?.name || chat.name || 'Contact'}&background=random&color=fff`,
                    }));
                    setChats(prev => {
                        if (pageNumber === 1) return mappedChats;
                        const newChats = [...prev];
                        mappedChats.forEach((chat: any) => {
                            if (!newChats.some(c => c.id === chat.id)) {
                                newChats.push(chat);
                            }
                        });
                        return newChats;
                    });
                } else {
                    setHasMore(false);
                }
            } else {
                const response = await getEvolutionConversations(pageNumber, 20, query);
                const dataArray = Array.isArray(response) ? response : (response?.data || []);
                if (Array.isArray(dataArray)) {
                    if (dataArray.length < 20) setHasMore(false);
                    const mappedChats = dataArray.map((chat: any) => ({
                        id: chat.id,
                        name: chat.contact?.name || chat.name || chat.phone_number || 'Unknown',
                        phone: chat.phone_number || chat.name,
                        leadId: null,
                        label: 'EVOLUTION',
                        time: chat.updated_at ? new Date(chat.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never',
                        preview: chat.last_message || 'Started a conversation',
                        unread: chat.unread_count || 0,
                        online: true,
                        avatar: chat.profile_pic || `https://ui-avatars.com/api/?name=${chat.name || 'Contact'}&background=random&color=fff`,
                    }));
                    setChats(prev => {
                        if (pageNumber === 1) return mappedChats;
                        const newChats = [...prev];
                        mappedChats.forEach((chat: any) => {
                            if (!newChats.some(c => c.id === chat.id)) {
                                newChats.push(chat);
                            }
                        });
                        return newChats;
                    });
                } else {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
            setIsFetchingMore(false);
        }
    };

    const handleLoadMore = () => {
        if (!isFetchingMore && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchChats(nextPage, searchQuery);
        }
    };

    // Replace strict useFocusEffect with debounced effect for search/mode
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setPage(1);
            setHasMore(true);
            fetchChats(1, searchQuery);
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [mode, searchQuery]);

    // Optional silent refresh on focus if needed
    useFocusEffect(
        useCallback(() => {
            if (chats.length > 0 && page === 1 && !isSearching) {
                fetchChats(1, searchQuery, true); // silent refresh
            }
        }, [mode, isSearching, searchQuery])
    );

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                {isSearching ? (
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 16, marginRight: 16 }}>
                        <MaterialIcons name="search" size={20} color="#94A3B8" />
                        <TextInput
                            style={{ flex: 1, height: 40, marginLeft: 8, color: '#1E293B', padding: 0 }}
                            placeholder="Search chats..."
                            placeholderTextColor="#94A3B8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus
                        />
                        <TouchableOpacity onPress={() => { setIsSearching(false); setSearchQuery(''); }}>
                            <MaterialIcons name="close" size={20} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <Text style={styles.headerTitle}>Live Chat</Text>
                )}
                
                {!isSearching && (
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.circularIconButton} onPress={() => setIsSearching(true)}>
                            <MaterialIcons name="search" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.circularIconButton}>
                            <MaterialIcons name="more-vert" size={24} color={COLORS.text} />
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            <View style={styles.contentWrapper}>
                {/* Inbox Mode Switcher */}
                <View style={styles.modeContainer}>
                    <TouchableOpacity 
                        style={[styles.modeTab, mode === 'whatsapp' && styles.modeTabActive]} 
                        onPress={() => setMode('whatsapp')}
                    >
                        <Text style={[styles.modeText, mode === 'whatsapp' && styles.modeTextActive]}>WhatsApp API</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.modeTab, mode === 'evolution' && styles.modeTabActive]} 
                        onPress={() => setMode('evolution')}
                    >
                        <Text style={[styles.modeText, mode === 'evolution' && styles.modeTextActive]}>Evolution Inbox</Text>
                    </TouchableOpacity>
                </View>



                {/* Chat List */}
                {isLoading && page === 1 ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <ActivityIndicator size="large" color={COLORS.brand} />
                    </View>
                ) : chats.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text style={{ color: '#64748B', fontSize: 16 }}>No chats available</Text>
                    </View>
                ) : (
                    <FlatList
                        data={chats}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                        style={styles.chatList}
                        showsVerticalScrollIndicator={false}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={isFetchingMore ? <ActivityIndicator size="small" color={COLORS.brand} style={{ margin: 16 }} /> : null}
                        renderItem={({ item: chat }) => (
                            <TouchableOpacity
                                style={styles.chatItem}
                                onPress={() => navigation.navigate('ChatDetails', { 
                                    mode, 
                                    conversationId: chat.id, 
                                    contactName: chat.name, 
                                    phone: chat.phone, 
                                    leadId: chat.leadId 
                                })}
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
                                            {(() => {
                                                const content = chat.preview;
                                                if (typeof content === 'string' && content.startsWith('{')) {
                                                    try {
                                                        const parsed = JSON.parse(content);
                                                        return parsed.text?.body || parsed.interactive?.body?.text || parsed.message || content;
                                                    } catch (e) { return content; }
                                                }
                                                return content;
                                            })()}
                                        </Text>
                                        {chat.unread > 0 && (
                                            <View style={styles.unreadBadge}>
                                                <Text style={styles.unreadText}>{chat.unread}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        )}
                    />
                )}
            </View>

            {/* FAB */}
            <TouchableOpacity style={styles.fab}>
                <MaterialIcons name="add" size={28} color="white" />
            </TouchableOpacity>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: 'transparent',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    circularIconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    contentWrapper: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingTop: 10,
    },
    modeContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        gap: 12,
    },
    modeTab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
    },
    modeTabActive: {
        backgroundColor: COLORS.brandLight,
        borderColor: COLORS.brand,
        borderWidth: 1,
    },
    modeText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    modeTextActive: {
        color: COLORS.brand,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 16,
        gap: 12,
    },
    filterTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    filterTabActive: {
        backgroundColor: COLORS.brand,
        borderColor: COLORS.brand,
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
        backgroundColor: COLORS.brandLight,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        minWidth: 24,
        alignItems: 'center',
    },
    filterBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.brand,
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
        color: COLORS.text,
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
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    chatPreview: {
        fontSize: 14,
        color: '#64748B',
        flex: 1,
        marginRight: 16,
    },
    unreadBadge: {
        backgroundColor: COLORS.brand,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
    unreadText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '700',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
