import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';

const PLANS = [
    {
        name: 'Free',
        id: 'free',
        price: 0,
        description: 'Perfect for exploring CRM capabilities.',
        icon: 'shield-outline',
        features: [
            '100 leads per month limit',
            '1 Team member seat',
            'Basic lead list and details',
            'Standard Kanban pipeline view',
            'Email notifications'
        ],
        cta: 'Current Plan',
        popular: false,
        colors: {
            bg: COLORS.white,
            border: COLORS.slate[200],
            buttonBg: COLORS.slate[100],
            buttonText: COLORS.slate[500],
            iconColor: COLORS.slate[600],
            iconBg: COLORS.slate[50],
        }
    },
    {
        name: 'Pro',
        id: 'pro',
        price: 1499,
        description: 'Ideal for small teams and active agents.',
        icon: 'lightning-bolt',
        features: [
            '5,000 leads per month limit',
            'Up to 5 Team member seats',
            'Full WhatsApp Cloud API access',
            'Live Chat interface integration',
            'Custom Webhooks for automation',
            'Priority email support'
        ],
        cta: 'Upgrade to Pro',
        popular: true,
        colors: {
            bg: COLORS.white,
            border: '#2563EB',
            buttonBg: '#2563EB', // we'll use a linear gradient in render
            buttonText: COLORS.white,
            iconColor: '#2563EB',
            iconBg: '#EFF6FF',
        }
    },
    {
        name: 'Enterprise',
        id: 'enterprise',
        price: 4999,
        description: 'Built for scaling sales operations.',
        icon: 'star-outline',
        features: [
            '50,000 leads per month limit',
            'Unlimited Team member seats',
            'Custom Lead Forms with builder',
            'Advanced Analytics and exports',
            'Multiple WhatsApp lines',
            'Dedicated account manager',
            '24/7 Priority support SLA'
        ],
        cta: 'Upgrade to Enterprise',
        popular: false,
        colors: {
            bg: COLORS.white,
            border: COLORS.slate[200],
            buttonBg: COLORS.slate[900],
            buttonText: COLORS.white,
            iconColor: COLORS.slate[900],
            iconBg: COLORS.slate[100],
        }
    },
    {
        name: 'Agency',
        id: 'agency',
        price: 9999,
        description: 'White-label solutions for resellers.',
        icon: 'office-building-outline',
        features: [
            'Unlimited leads per month',
            'Multi-tenant workspace setup',
            'Custom white-label branding',
            'Custom domains integration',
            'Full API access & developer hub',
            'Direct developer-to-developer support'
        ],
        cta: 'Upgrade to Agency',
        popular: false,
        colors: {
            bg: COLORS.white,
            border: COLORS.slate[200],
            buttonBg: '#7C3AED', // we'll use linear gradient in render
            buttonText: COLORS.white,
            iconColor: '#7C3AED',
            iconBg: '#F5F3FF',
        }
    }
];

export default function PlansScreen(props: any) {
    const { user } = useAuth();
    const navigation = useNavigation<any>();
    const [isYearly, setIsYearly] = useState(false);

    const currentPlan = (user?.company?.plan || 'free').toLowerCase();

    const handleSelectPlan = (planId: string) => {
        if (planId === 'free' || planId === currentPlan) {
            return;
        }
        navigation.navigate('Main', { screen: 'Dashboard' });
    };

    return (
        <LinearGradient colors={[COLORS.slate[50], '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScreenHeader title="Plans & Pricing" showBack transparent />

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    
                    <View style={styles.headerInfo}>
                        <Text style={styles.title}>Unlock More Power</Text>
                        <Text style={styles.subtitle}>
                            Upgrade your LeadBajaar CRM workspace to unlock higher lead thresholds, live chat integration, and advanced automations.
                        </Text>
                        
                        {/* Toggle */}
                        <View style={styles.toggleContainer}>
                            <Text style={[styles.toggleText, !isYearly && styles.toggleTextActive]}>Monthly</Text>
                            <TouchableOpacity 
                                activeOpacity={0.8} 
                                onPress={() => setIsYearly(!isYearly)}
                                style={styles.toggleTrack}
                            >
                                <Animated.View style={[styles.toggleThumb, isYearly && { transform: [{ translateX: 24 }] }]} />
                            </TouchableOpacity>
                            <View style={styles.yearlyToggleRight}>
                                <Text style={[styles.toggleText, isYearly && styles.toggleTextActive]}>Yearly</Text>
                                <View style={styles.saveBadge}>
                                    <Text style={styles.saveBadgeText}>Save 17%</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={styles.plansContainer}>
                        {PLANS.map((plan) => {
                            const isCurrent = currentPlan === plan.id;
                            const displayPrice = isYearly ? plan.price * 10 : plan.price;
                            
                            return (
                                <View 
                                    key={plan.id} 
                                    style={[
                                        styles.card, 
                                        { borderColor: plan.popular ? plan.colors.border : COLORS.slate[200] },
                                        plan.popular && styles.popularCard
                                    ]}
                                >
                                    {plan.popular && (
                                        <LinearGradient 
                                            colors={['#4E54F3', '#3B82F6']} 
                                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                            style={styles.popularBadge}
                                        >
                                            <MaterialIcons name="auto-awesome" size={12} color={COLORS.white} />
                                            <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
                                        </LinearGradient>
                                    )}

                                    <View style={styles.cardHeader}>
                                        <View style={[styles.iconWrapper, { backgroundColor: plan.colors.iconBg }]}>
                                            <MaterialCommunityIcons name={plan.icon} size={24} color={plan.colors.iconColor} />
                                        </View>
                                        <View>
                                            <Text style={styles.planName}>{plan.name}</Text>
                                            <Text style={styles.planTier}>{plan.id} tier</Text>
                                        </View>
                                    </View>

                                    <View style={styles.priceContainer}>
                                        <Text style={styles.priceText}>₹{displayPrice.toLocaleString()}</Text>
                                        <Text style={styles.pricePeriod}>/{isYearly ? 'year' : 'month'}</Text>
                                    </View>

                                    <Text style={styles.planDescription}>{plan.description}</Text>

                                    <TouchableOpacity 
                                        activeOpacity={0.8}
                                        disabled={isCurrent}
                                        onPress={() => handleSelectPlan(plan.id)}
                                        style={[
                                            styles.ctaButton, 
                                            { backgroundColor: isCurrent ? COLORS.slate[100] : plan.colors.buttonBg,
                                              borderWidth: isCurrent ? 1 : 0,
                                              borderColor: COLORS.slate[200] }
                                        ]}
                                    >
                                        {plan.id === 'pro' && !isCurrent ? (
                                            <LinearGradient colors={['#4E54F3', '#3B82F6']} style={StyleSheet.absoluteFillObject} borderRadius={BORDER_RADIUS.lg} />
                                        ) : plan.id === 'agency' && !isCurrent ? (
                                            <LinearGradient colors={['#9333EA', '#4F46E5']} style={StyleSheet.absoluteFillObject} borderRadius={BORDER_RADIUS.lg} />
                                        ) : null}
                                        <Text style={[
                                            styles.ctaButtonText, 
                                            { color: isCurrent ? COLORS.slate[500] : plan.colors.buttonText }
                                        ]}>
                                            {isCurrent ? 'Your Plan' : plan.cta}
                                        </Text>
                                    </TouchableOpacity>

                                    <View style={styles.featuresList}>
                                        {plan.features.map((feature, index) => (
                                            <View key={index} style={styles.featureItem}>
                                                <MaterialIcons name="check" size={16} color={COLORS.success} />
                                                <Text style={styles.featureText}>{feature}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xl * 3,
    },
    headerInfo: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
        paddingHorizontal: SPACING.md,
    },
    title: {
        fontSize: 28,
        fontWeight: '900', // Black
        color: COLORS.slate[900],
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.slate[500],
        textAlign: 'center',
        lineHeight: 22,
    },
    toggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.xl,
        gap: SPACING.md,
    },
    toggleText: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.slate[400],
    },
    toggleTextActive: {
        color: COLORS.slate[900],
    },
    toggleTrack: {
        width: 52,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.slate[200],
        padding: 2,
        justifyContent: 'center',
    },
    toggleThumb: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.white,
    },
    yearlyToggleRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    saveBadge: {
        backgroundColor: '#D1FAE5', // emerald-100
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: BORDER_RADIUS.md,
    },
    saveBadgeText: {
        color: '#047857', // emerald-700
        fontSize: 10,
        fontWeight: '800',
    },
    plansContainer: {
        gap: SPACING.lg,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        borderWidth: 1,
        padding: SPACING.lg,
    },
    popularCard: {
        borderWidth: 2,
        shadowOpacity: 0.08,
        shadowRadius: 12,
    },
    popularBadge: {
        position: 'absolute',
        top: -12,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: BORDER_RADIUS.full,
        zIndex: 1,
    },
    popularBadgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        marginBottom: SPACING.lg,
    },
    iconWrapper: {
        width: 48,
        height: 48,
        borderRadius: BORDER_RADIUS.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    planName: {
        fontSize: 18,
        fontWeight: '900',
        color: COLORS.slate[900],
    },
    planTier: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.slate[400],
        textTransform: 'capitalize',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
        marginBottom: SPACING.md,
    },
    priceText: {
        fontSize: 32,
        fontWeight: '900',
        color: COLORS.slate[900],
    },
    pricePeriod: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.slate[400],
    },
    planDescription: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.slate[500],
        marginBottom: SPACING.xl,
        lineHeight: 20,
        minHeight: 40,
    },
    ctaButton: {
        height: 48,
        borderRadius: BORDER_RADIUS.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.xl,
        overflow: 'hidden',
    },
    ctaButtonText: {
        fontSize: 14,
        fontWeight: '800',
        zIndex: 1,
    },
    featuresList: {
        gap: SPACING.sm + 4,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    featureText: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.slate[600],
    }
});
