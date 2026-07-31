import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';

export default function ChatDetailsScreen(props: any) {
    const navigation = useNavigation<any>();
    const [message, setMessage] = useState('');

    const messages = [
        {
            id: '1',
            text: 'Hi there! I had a few questions about the enterprise pricing tiers for my team of 50.',
            sender: 'customer',
            time: '10:24 AM',
        },
        {
            id: '2',
            text: "Hello Sarah! I'd be happy to help with that. For teams over 20, we offer a custom volume discount.",
            sender: 'agent',
            time: '10:25 AM',
            read: true,
        },
        {
            id: '3',
            text: 'Would you like me to send over our detailed pricing PDF?',
            sender: 'agent',
            time: '10:25 AM',
        },
    ];

    const quickActions = [
        { id: '1', label: 'Send PDF', icon: 'picture-as-pdf' },
        { id: '2', label: 'Schedule Meeting', icon: 'event' },
        { id: '3', label: 'Apply Discount', icon: 'local-offer' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="#3B82F6" />
                    <Text style={styles.inboxText}>Inbox</Text>
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={styles.onlineIndicator} />
                    <View>
                        <Text style={styles.headerName}>Sarah Jenkins</Text>
                        <Text style={styles.headerLabel}>ENTERPRISE LEAD</Text>
                    </View>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="phone" size={24} color="#3B82F6" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <MaterialIcons name="info" size={24} color="#3B82F6" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Messages */}
            <ScrollView style={styles.messagesContainer} contentContainerStyle={styles.messagesContent}>
                {/* Date Separator */}
                <View style={styles.dateSeparator}>
                    <Text style={styles.dateText}>TODAY</Text>
                </View>

                {/* Messages */}
                {messages.map((msg) => (
                    <View key={msg.id} style={styles.messageRow}>
                        {msg.sender === 'customer' && (
                            <Image
                                source={{ uri: 'https://ui-avatars.com/api/?name=Sarah+Jenkins&background=random&color=fff' }}
                                style={styles.avatar}
                            />
                        )}
                        <View
                            style={[
                                styles.messageBubble,
                                msg.sender === 'agent' ? styles.agentBubble : styles.customerBubble,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.messageText,
                                    msg.sender === 'agent' && styles.agentMessageText,
                                ]}
                            >
                                {msg.text}
                            </Text>
                            {msg.sender === 'agent' && (
                                <View style={styles.messageFooter}>
                                    <Text style={styles.messageTime}>{msg.time}</Text>
                                    {msg.read && (
                                        <MaterialIcons name="done-all" size={16} color="rgba(255,255,255,0.7)" />
                                    )}
                                </View>
                            )}
                        </View>
                        {msg.sender === 'customer' && (
                            <Text style={styles.customerTime}>{msg.time}</Text>
                        )}
                    </View>
                ))}

                {/* Typing Indicator */}
                <View style={styles.messageRow}>
                    <Image
                        source={{ uri: 'https://picsum.photos/seed/sarah/100/100' }}
                        style={styles.avatar}
                    />
                    <View style={styles.typingBubble}>
                        <View style={styles.typingDots}>
                            <View style={styles.typingDot} />
                            <View style={styles.typingDot} />
                            <View style={styles.typingDot} />
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Quick Actions */}
            <View style={styles.quickActionsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActions}>
                    {quickActions.map((action) => (
                        <TouchableOpacity key={action.id} style={styles.quickActionButton}>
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
                    <TouchableOpacity style={styles.addButton}>
                        <MaterialIcons name="add" size={24} color="#3B82F6" />
                    </TouchableOpacity>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input}
                            placeholder="iMessage"
                            placeholderTextColor="#94A3B8"
                            value={message}
                            onChangeText={setMessage}
                            multiline
                        />
                        <TouchableOpacity style={styles.sendButton}>
                            <MaterialIcons name="arrow-upward" size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.voiceButton}>
                        <MaterialIcons name="mic" size={24} color="#3B82F6" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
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
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
        letterSpacing: 0.5,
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
    messagesContainer: {
        flex: 1,
        backgroundColor: '#F8FAFC',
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
        backgroundColor: '#E5E7EB',
        borderBottomLeftRadius: 4,
    },
    agentBubble: {
        backgroundColor: '#3B82F6',
        borderBottomRightRadius: 4,
        marginLeft: 'auto',
    },
    messageText: {
        fontSize: 15,
        lineHeight: 22,
        color: '#1F2937',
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
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#3B82F6',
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
