import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import { toCallablePhone } from '../../lib/phone';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    StatusBar,
    FlatList,
    Alert,
    PermissionsAndroid,
    Linking
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../constants/theme';
import { getConversationMessages, getEvolutionMessages, sendChatMessage, sendEvolutionMessage } from '../../lib/api';

export default function ChatDetailsScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const insets = useSafeAreaInsets();
    const { mode, conversationId, contactName, phone, leadId } = route.params || {};

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);

    const fetchMessages = async (pageNumber = 1, isSilent = false) => {
        if (!isSilent) {
            if (pageNumber === 1) setIsLoading(true);
            else setIsFetchingMore(true);
        }
        try {
            if (mode === 'whatsapp') {
                const response = await getConversationMessages(conversationId, pageNumber, 20);
                const dataArray = Array.isArray(response) ? response : (response?.data || response?.messages || []);
                if (Array.isArray(dataArray)) {
                    if (dataArray.length < 20) setHasMore(false);
                    const formatted = dataArray.map((msg: any) => ({
                        id: msg.id || Math.random().toString(),
                        text: msg.content || '',
                        raw: msg,
                        sender: msg.direction === 'outbound' ? 'agent' : 'customer',
                        time: msg.timestamp || msg.created_at ? new Date(msg.timestamp || msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
                        status: msg.status || 'sent'
                    })); // Removed reverse() because backend returns desc (newest first) and inverted FlatList needs newest first at index 0
                    
                    setMessages(prev => {
                        if (pageNumber === 1) {
                            // Merge new messages carefully to avoid wiping history during 10s polling
                            if (prev.length === 0) return formatted;
                            const existingIds = new Set(prev.map(m => m.id));
                            const newMessages = formatted.filter(m => !existingIds.has(m.id));
                            return [...newMessages, ...prev];
                        }
                        return [...prev, ...formatted]; // Append older messages to the end
                    });
                } else {
                    setHasMore(false);
                }
            } else {
                const response = await getEvolutionMessages(conversationId, pageNumber, 20);
                const dataArray = Array.isArray(response) ? response : (response?.data || []);
                if (Array.isArray(dataArray)) {
                    if (dataArray.length < 20) setHasMore(false);
                    const formatted = dataArray.map((msg: any) => {
                        let textContent = '';
                        if (typeof msg.message === 'string') {
                            textContent = msg.message;
                        } else if (msg.message && typeof msg.message === 'object') {
                            textContent = msg.message.conversation || msg.message.text || JSON.stringify(msg.message);
                        } else {
                            textContent = msg.content || '';
                        }
                        
                        return {
                            id: msg.id || Math.random().toString(),
                            text: textContent,
                            raw: msg,
                            sender: msg.direction === 'outgoing' ? 'agent' : 'customer',
                            time: msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
                            status: msg.status || 'sent'
                        };
                    }); // Removed reverse() because backend returns desc (newest first)
                    
                    setMessages(prev => {
                        if (pageNumber === 1) {
                            if (prev.length === 0) return formatted;
                            const existingIds = new Set(prev.map(m => m.id));
                            const newMessages = formatted.filter(m => !existingIds.has(m.id));
                            return [...newMessages, ...prev];
                        }
                        return [...prev, ...formatted];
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
            fetchMessages(nextPage);
        }
    };

    React.useEffect(() => {
        setPage(1);
        setHasMore(true);
        fetchMessages(1);
        const interval = setInterval(() => fetchMessages(1, true), 10000); // 10s polling for new messages (page 1)
        return () => clearInterval(interval);
    }, [mode, conversationId]);

    const handleSend = async () => {
        if (!message.trim() || isSending) return;
        const text = message;
        setMessage('');
        setIsSending(true);

        const optimisticMsg = {
            id: `local-${Date.now()}`,
            text,
            sender: 'agent',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'sent',
        };
        // Add to beginning of array because FlatList is inverted
        setMessages(prev => [optimisticMsg, ...prev]);

        try {
            if (mode === 'whatsapp') {
                await sendChatMessage({ receiver_id: conversationId, message: text });
            } else {
                await sendEvolutionMessage(conversationId, text);
            }
            fetchMessages(1, true); // Refresh after send silently
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const handleCall = async () => {
        if (!phone) {
            Alert.alert('Error', 'No phone number available to call.');
            return;
        }
        
        try {
            if (Platform.OS === 'android') {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CALL_PHONE,
                    {
                        title: 'Phone Call Permission',
                        message: 'This app needs access to make phone calls directly.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    RNImmediatePhoneCall.immediatePhoneCall(toCallablePhone(phone));
                    return;
                }
            }
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        } catch (error) {
            console.warn(error);
            Linking.openURL(`tel:${toCallablePhone(phone)}`);
        }
    };

    const handleInfo = () => {
        if (leadId) {
            navigation.navigate('LeadProfile', { id: leadId });
        } else {
            Alert.alert('Info', 'No Lead Profile is associated with this contact.');
        }
    };

    const quickActions = [
        { id: '1', label: 'Send PDF', icon: 'picture-as-pdf' },
        { id: '2', label: 'Schedule Meeting', icon: 'event' },
        { id: '3', label: 'Apply Discount', icon: 'local-offer' },
    ];

    return (
        <View style={[styles.container, { paddingTop: insets.top, backgroundColor: '#FFFFFF' }]}>
            <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.circularIconButton}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={styles.onlineIndicator} />
                    <View>
                        <Text style={styles.headerName}>{contactName || 'Contact'}</Text>
                        <Text style={styles.headerLabel}>{mode === 'evolution' ? 'EVOLUTION INBOX' : 'WHATSAPP CLOUD API'}</Text>
                    </View>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.iconButton} onPress={handleCall}>
                        <MaterialIcons name="call" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton} onPress={handleInfo}>
                        <MaterialIcons name="info-outline" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.contentWrapper}>
                {/* Messages */}
                <View style={styles.messagesContainer}>
                {isLoading && page === 1 ? (
                    <ActivityIndicator size="large" color={COLORS.brand} style={{ marginTop: 40 }} />
                ) : (
                    <FlatList
                        data={messages}
                        inverted
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={isFetchingMore ? <ActivityIndicator size="small" color={COLORS.brand} style={{ margin: 16 }} /> : null}
                        contentContainerStyle={styles.messagesContent}
                        renderItem={({ item: msg }) => (
                            <View style={styles.messageRow}>
                                {msg.sender === 'customer' && (
                                    <Image
                                        source={{ uri: `https://ui-avatars.com/api/?name=${contactName || 'Contact'}&background=random&color=fff` }}
                                        style={styles.avatar}
                                    />
                                )}
                                <View style={[
                                    styles.messageBubble,
                                    msg.sender === 'agent' ? styles.agentBubble : styles.customerMessage
                                ]}>
                                    <Text style={[
                                        styles.messageText,
                                        msg.sender === 'agent' && styles.agentMessageText
                                    ]}>
                                        {(() => {
                                            const rawContent = msg.text;
                                            const meta = msg.raw?.metadata;
                                            
                                            if (meta?.type === 'unsupported' || (typeof rawContent === 'string' && rawContent.startsWith('⚠️'))) {
                                                return '⚠️ ' + (meta?.errors?.[0]?.title || 'Message type not supported');
                                            }

                                            const extractSafeString = (val: any): string => {
                                                if (!val) return '';
                                                if (typeof val === 'string') return val;
                                                if (typeof val === 'object') {
                                                    // WhatsApp Interactive Replies
                                                    if (val.interactive?.button_reply?.title) return val.interactive.button_reply.title;
                                                    if (val.interactive?.list_reply?.title) return val.interactive.list_reply.title;
                                                    if (val.button?.text) return val.button.text;
                                                    
                                                    // Evolution Interactive Replies
                                                    if (val.message?.buttonsResponseMessage?.selectedDisplayText) return val.message.buttonsResponseMessage.selectedDisplayText;
                                                    if (val.message?.templateButtonReplyMessage?.selectedDisplayText) return val.message.templateButtonReplyMessage.selectedDisplayText;
                                                    if (val.message?.listResponseMessage?.title) return val.message.listResponseMessage.title;
                                                    if (val.buttonReplyMessage?.selectedDisplayText) return val.buttonReplyMessage.selectedDisplayText;

                                                    // Standard Text Bodies
                                                    if (val.body && typeof val.body === 'string') return val.body;
                                                    if (val.text && typeof val.text === 'string') return val.text;
                                                    if (val.text && typeof val.text === 'object' && typeof val.text.body === 'string') return val.text.body;
                                                    if (val.interactive?.body?.text && typeof val.interactive.body.text === 'string') return val.interactive.body.text;
                                                    if (typeof val.message === 'string') return val.message;
                                                    return ''; 
                                                }
                                                return String(val);
                                            };

                                            const fromRaw = extractSafeString(rawContent);
                                            if (fromRaw && !fromRaw.startsWith('{')) return fromRaw;

                                            let isJson = false;
                                            if (typeof rawContent === 'string' && rawContent.trim().startsWith('{')) {
                                                try {
                                                    const parsed = JSON.parse(rawContent);
                                                    isJson = true;
                                                    const fromParsed = extractSafeString(parsed);
                                                    if (fromParsed) return fromParsed;
                                                } catch (e) {}
                                            }

                                            if (meta) {
                                                const fromMeta = extractSafeString(meta);
                                                if (fromMeta) return fromMeta;
                                                if (meta.type === 'template' && typeof meta.template?.name === 'string') {
                                                    return `Template: ${meta.template.name}`;
                                                }
                                            }

                                            return isJson ? '[Interactive Message]' : (typeof rawContent === 'string' ? rawContent : '');
                                        })()}
                                    </Text>
                                    
                                    {/* Interactive & Fallback Buttons Rendering */}
                                    {(() => {
                                        const buttons: string[] = [];
                                        const meta = msg.raw?.metadata;

                                        if (meta?.interactive?.action?.buttons && Array.isArray(meta.interactive.action.buttons)) {
                                            meta.interactive.action.buttons.forEach((b: any) => {
                                                if (b.reply?.title && typeof b.reply.title === 'string') buttons.push(b.reply.title);
                                            });
                                        }

                                        const contentStr = typeof msg.text === 'string' ? msg.text : '';
                                        if (buttons.length === 0 && contentStr.includes('Quick Reply:')) {
                                            contentStr.split('\n').forEach((line: string) => {
                                                if (line.trim().startsWith('Quick Reply:')) {
                                                    buttons.push(line.replace('Quick Reply:', '').trim());
                                                }
                                            });
                                        }

                                        // Extract Template Buttons
                                        if (meta?.template?.components && Array.isArray(meta.template.components)) {
                                            meta.template.components.forEach((c: any) => {
                                                if (c.type === 'button') {
                                                    const btnText = c.parameters?.[0]?.text || c.parameters?.[0]?.payload || c.text || 'Action';
                                                    buttons.push(btnText);
                                                }
                                            });
                                        }
                                        
                                        // Evolution Template / Button definitions
                                        if (meta?.message?.buttonsMessage?.buttons) {
                                            meta.message.buttonsMessage.buttons.forEach((b: any) => {
                                                if (b.buttonText?.displayText) buttons.push(b.buttonText.displayText);
                                            });
                                        }
                                        if (meta?.message?.templateMessage?.hydratedTemplate?.hydratedButtons) {
                                            meta.message.templateMessage.hydratedTemplate.hydratedButtons.forEach((b: any) => {
                                                const btnText = b.quickReplyButton?.displayText || b.urlButton?.displayText || b.callButton?.displayText;
                                                if (btnText) buttons.push(btnText);
                                            });
                                        }

                                        if (buttons.length > 0) {
                                            return (
                                                <View style={styles.interactiveButtonsContainer}>
                                                    {buttons.map((label, i) => (
                                                        <TouchableOpacity key={i} style={styles.interactiveButton}>
                                                            <Text style={styles.interactiveButtonText}>{label}</Text>
                                                        </TouchableOpacity>
                                                    ))}
                                                </View>
                                            );
                                        }

                                        if (meta?.interactive?.type === 'cta_url') {
                                            const url = meta.interactive.action?.parameters?.url;
                                            const text = meta.interactive.action?.parameters?.display_text;
                                            return (
                                                <View style={styles.interactiveButtonsContainer}>
                                                    <TouchableOpacity style={[styles.interactiveButton, { backgroundColor: '#3B82F6' }]}>
                                                        <Text style={styles.interactiveButtonText}>{typeof text === 'string' ? text : 'Visit Link'}</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            );
                                        }

                                        return null;
                                    })()}

                                    {msg.sender === 'agent' && (
                                        <View style={styles.messageFooter}>
                                            <Text style={styles.messageTime}>{msg.time}</Text>
                                            {msg.status === 'read' ? (
                                                <MaterialIcons name="done-all" size={16} color="#4FC3F7" />
                                            ) : msg.status === 'delivered' ? (
                                                <MaterialIcons name="done-all" size={16} color="rgba(255,255,255,0.7)" />
                                            ) : (
                                                <MaterialIcons name="done" size={16} color="rgba(255,255,255,0.7)" />
                                            )}
                                        </View>
                                    )}
                                </View>
                                {msg.sender === 'customer' && (
                                    <Text style={styles.customerTime}>{msg.time}</Text>
                                )}
                            </View>
                        )}
                    />
                )}
                </View>

            {/* Quick Actions */}
            <View style={styles.quickActionsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActions}>
                    {quickActions.map((action) => (
                        <TouchableOpacity 
                            key={action.id} 
                            style={styles.quickActionButton}
                            onPress={() => setMessage(prev => prev ? `${prev} ${action.label}` : action.label)}
                        >
                            <Text style={styles.quickActionText}>{action.label}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Input Bar */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input}
                            placeholder="Type a message..."
                            placeholderTextColor="#94A3B8"
                            value={message}
                            onChangeText={setMessage}
                            multiline
                        />
                    </View>
                    <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                        <MaterialIcons name="send" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: 'transparent',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    inboxText: {
        fontSize: 16,
        color: '#3B82F6',
        fontWeight: '600',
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
        backgroundColor: '#F8FAFC',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingTop: 10,
    },
    headerCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
        marginLeft: 16,
    },
    onlineIndicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#10B981',
    },
    headerName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    headerLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 2,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messagesContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    messagesContent: {
        padding: 16,
    },
    dateSeparator: {
        alignItems: 'center',
        marginVertical: 16,
    },
    dateText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#94A3B8',
        backgroundColor: '#E2E8F0',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        letterSpacing: 0.5,
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 16,
        alignItems: 'flex-end',
        gap: 8,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    messageBubble: {
        maxWidth: '75%',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
    },
    customerBubble: {
        backgroundColor: '#1E293B', // dark slate for incoming message
        borderBottomLeftRadius: 4,
    },
    customerMessage: {
        backgroundColor: COLORS.brand,
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    agentBubble: {
        backgroundColor: '#3B82F6',
        borderBottomRightRadius: 4,
        marginLeft: 'auto',
    },
    messageText: {
        fontSize: 15,
        lineHeight: 22,
        color: '#FFFFFF', // light text for dark background bubbles
    },
    agentMessageText: {
        color: 'white',
    },
    messageFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    messageTime: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.7)',
    },
    customerTime: {
        fontSize: 11,
        color: '#94A3B8',
        marginLeft: 4,
    },
    typingBubble: {
        backgroundColor: '#E5E7EB',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        borderBottomLeftRadius: 4,
    },
    typingDots: {
        flexDirection: 'row',
        gap: 4,
    },
    typingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#94A3B8',
    },
    quickActionsContainer: {
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: 'white',
    },
    interactiveButtonsContainer: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    interactiveButton: {
        backgroundColor: COLORS.brandLight,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
    },
    interactiveButtonText: {
        color: COLORS.brand,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    quickActions: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    quickActionButton: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8,
    },
    quickActionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        gap: 8,
    },
    addButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    inputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-end',
        backgroundColor: '#F1F5F9',
        borderRadius: 20,
        paddingLeft: 16,
        paddingRight: 4,
        paddingVertical: 4,
        gap: 8,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
        maxHeight: 100,
        paddingVertical: 8,
    },
    sendButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.brand,
        alignItems: 'center',
        justifyContent: 'center',
    },
    voiceButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
});
