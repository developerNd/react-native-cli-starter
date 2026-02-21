import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/theme';

export default function ChatbotBuilderScreen() {
    const navigation = useNavigation<any>();

    const flowSteps = [
        {
            id: '1',
            type: 'trigger',
            icon: 'flash-on',
            iconColor: '#3B82F6',
            label: 'TRIGGER',
            title: 'New Website Visitor',
            subtitle: 'URL contains /pricing',
            subtitleColor: '#3B82F6',
        },
        {
            id: '2',
            type: 'message',
            icon: 'chat-bubble',
            iconColor: '#10B981',
            label: 'BOT MESSAGE',
            title: '"Hi! Looking for the best plan for your team size?"',
            hasSettings: true,
        },
        {
            id: '3',
            type: 'condition',
            icon: 'alt-route',
            iconColor: '#F59E0B',
            label: 'CONDITION',
            title: 'Check Team Size',
            conditions: [
                { label: 'IF', text: 'Size > 50 employees', active: true },
                { label: 'ELSE', text: 'Continue to default', active: false },
            ],
        },
        {
            id: '4',
            type: 'action',
            icon: 'people',
            iconColor: '#6366F1',
            label: 'CRM ACTION',
            title: 'Assign to Enterprise Sales',
            tag: 'HIGH PRIORITY TAG',
        },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Flow Builder</Text>
                <TouchableOpacity>
                    <Text style={styles.publishButton}>Publish</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Bot Info */}
                <View style={styles.botInfo}>
                    <Text style={styles.botName}>Lead Qualification Bot</Text>
                    <View style={styles.draftBadge}>
                        <Text style={styles.draftText}>DRAFT</Text>
                    </View>
                </View>
                <Text style={styles.updateText}>Updated 2m ago by Sarah M.</Text>

                {/* Flow Steps */}
                <View style={styles.flowContainer}>
                    {flowSteps.map((step, index) => (
                        <View key={step.id}>
                            {/* Step Node */}
                            <View style={styles.stepNode}>
                                <View style={styles.stepLeft}>
                                    <View style={[styles.stepIcon, { backgroundColor: step.iconColor }]}>
                                        <MaterialIcons name={step.icon as any} size={20} color="white" />
                                    </View>
                                    <View style={styles.stepConnector} />
                                </View>
                                <View style={styles.stepCard}>
                                    <View style={styles.stepHeader}>
                                        <Text style={styles.stepLabel}>{step.label}</Text>
                                        {step.hasSettings && (
                                            <TouchableOpacity>
                                                <MaterialIcons name="settings" size={20} color="#94A3B8" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                    <Text style={styles.stepTitle}>{step.title}</Text>
                                    {step.subtitle && (
                                        <Text style={[styles.stepSubtitle, { color: step.subtitleColor || '#64748B' }]}>
                                            {step.subtitle}
                                        </Text>
                                    )}
                                    {step.conditions && (
                                        <View style={styles.conditionsContainer}>
                                            {step.conditions.map((condition, idx) => (
                                                <View
                                                    key={idx}
                                                    style={[
                                                        styles.conditionRow,
                                                        condition.active && styles.conditionRowActive,
                                                    ]}
                                                >
                                                    <View style={styles.conditionLabel}>
                                                        <Text style={styles.conditionLabelText}>{condition.label}</Text>
                                                    </View>
                                                    <Text style={styles.conditionText}>{condition.text}</Text>
                                                    {condition.active && (
                                                        <View style={styles.activeIndicator} />
                                                    )}
                                                </View>
                                            ))}
                                        </View>
                                    )}
                                    {step.tag && (
                                        <View style={styles.tagContainer}>
                                            <View style={styles.priorityDot} />
                                            <Text style={styles.tagText}>{step.tag}</Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Add Step Button */}
                            {index < flowSteps.length - 1 && (
                                <View style={styles.addStepContainer}>
                                    <View style={styles.addStepLeft}>
                                        <View style={styles.addStepConnector} />
                                        <View style={styles.addStepIcon}>
                                            <MaterialIcons name="add" size={16} color="#3B82F6" />
                                        </View>
                                    </View>
                                </View>
                            )}
                        </View>
                    ))}

                    {/* Final Add Step Button */}
                    <TouchableOpacity style={styles.addStepButton}>
                        <View style={styles.addStepButtonIcon}>
                            <MaterialIcons name="add" size={24} color="white" />
                        </View>
                        <Text style={styles.addStepButtonText}>Add Step to Flow</Text>
                        <MaterialIcons name="chevron-right" size={24} color="#64748B" />
                    </TouchableOpacity>
                </View>

                {/* Bottom spacing */}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialIcons name="science" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>TEST</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.navItem, styles.navItemActive]}>
                    <MaterialIcons name="extension" size={24} color="#3B82F6" />
                    <Text style={[styles.navText, styles.navTextActive]}>EDITOR</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialIcons name="bar-chart" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>DATA</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navItem}>
                    <MaterialIcons name="settings" size={24} color="#94A3B8" />
                    <Text style={styles.navText}>SETUP</Text>
                </TouchableOpacity>
            </View>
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
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    publishButton: {
        fontSize: 16,
        fontWeight: '600',
        color: '#3B82F6',
    },
    content: {
        flex: 1,
    },
    botInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 24,
        gap: 12,
    },
    botName: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },
    draftBadge: {
        backgroundColor: '#E2E8F0',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 6,
    },
    draftText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    updateText: {
        fontSize: 13,
        color: '#94A3B8',
        paddingHorizontal: 20,
        marginTop: 8,
        marginBottom: 24,
    },
    flowContainer: {
        paddingHorizontal: 20,
    },
    stepNode: {
        flexDirection: 'row',
        gap: 12,
    },
    stepLeft: {
        alignItems: 'center',
        width: 40,
    },
    stepIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepConnector: {
        width: 2,
        flex: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 8,
    },
    stepCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    stepHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    stepLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    stepSubtitle: {
        fontSize: 13,
        color: '#64748B',
    },
    conditionsContainer: {
        marginTop: 12,
        gap: 8,
    },
    conditionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    conditionRowActive: {
        backgroundColor: '#FEF3C7',
    },
    conditionLabel: {
        backgroundColor: 'white',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    conditionLabelText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
    },
    conditionText: {
        flex: 1,
        fontSize: 13,
        color: '#64748B',
    },
    activeIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
    },
    tagContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        gap: 6,
    },
    priorityDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#EF4444',
    },
    tagText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#64748B',
    },
    addStepContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
    },
    addStepLeft: {
        alignItems: 'center',
        width: 40,
    },
    addStepConnector: {
        width: 2,
        height: 20,
        backgroundColor: '#E2E8F0',
    },
    addStepIcon: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#3B82F6',
        borderStyle: 'dashed',
    },
    addStepButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 16,
        marginTop: 16,
        gap: 12,
        elevation: 0,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    addStepButtonIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#3B82F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addStepButtonText: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
    },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingBottom: 8,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
    },
    navItemActive: {
        borderTopWidth: 2,
        borderTopColor: '#3B82F6',
    },
    navText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
        marginTop: 4,
        letterSpacing: 0.5,
    },
    navTextActive: {
        color: '#3B82F6',
    },
});
