import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';

export default function BillingUsageScreen(props: any) {
    const { user, refreshUser } = useAuth();
    const navigation = useNavigation<any>();
    const [paymentAmount, setPaymentAmount] = useState('1500');
    const [minPaymentAmount, setMinPaymentAmount] = useState(1500);
    const [isProcessing, setIsProcessing] = useState(false);

    React.useEffect(() => {
        // Fetch complete user data including plan_details from /user endpoint
        if (refreshUser) {
            refreshUser();
        }
    }, []);

    React.useEffect(() => {
        if (user) {
            const isExistingCustomer = user.company?.subscription_started_at || user.company?.expires_at;
            let defaultPrice = user.company?.plan_details?.price || 1500;

            if (user.company?.custom_setup_fee && !isExistingCustomer) {
                defaultPrice = user.company.custom_setup_fee;
            } else if (user.company?.custom_renewal_fee && isExistingCustomer) {
                defaultPrice = user.company.custom_renewal_fee;
            }
            setPaymentAmount(defaultPrice.toString());
            setMinPaymentAmount(defaultPrice);
        }
    }, [user]);

    const currentPlan = user?.company?.plan || 'free';
    const planStatus = user?.company?.status || 'Active';
    
    // Usage stats
    const emailSent = user?.company?.monthly_email_count || 0;
    let emailLimit = 100;
    if (currentPlan === 'pro') emailLimit = 5000;
    else if (currentPlan === 'enterprise') emailLimit = 50000;
    
    const isUnlimited = currentPlan === 'agency' || user?.company?.type === 'agency';
    const emailPercentage = isUnlimited ? 5 : Math.min(100, (emailSent / emailLimit) * 100);

    const handleCustomPayment = () => {
        // Open web app with the current payment amount
        Linking.openURL(`https://app.leadbajaar.com/settings?tab=billing&amount=${paymentAmount}`);
    };

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScreenHeader title="Billing & Usage" showBack transparent />

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <Text style={styles.screenSubtitle}>View your current plan, limits, and platform usage.</Text>

                    {/* Main Card */}
                    <View style={styles.card}>
                        
                        {/* Current Plan */}
                        <View style={styles.section}>
                            <Text style={styles.sectionLabel}>CURRENT PLAN</Text>
                            <View style={styles.planRow}>
                                <Text style={styles.planName}>{currentPlan} Plan</Text>
                                <View style={styles.statusBadge}>
                                    <Text style={styles.statusText}>{planStatus}</Text>
                                </View>
                            </View>
                            {user?.company?.expires_at && (
                                <Text style={styles.expiresText}>
                                    Expires on: {new Date(user.company.expires_at).toLocaleDateString()}
                                </Text>
                            )}
                        </View>

                        <View style={styles.divider} />

                        {/* Custom Payment */}
                        <View style={styles.section}>
                            <View style={styles.paymentBox}>
                                <Text style={styles.paymentTitle}>Custom Payment</Text>
                                <Text style={styles.paymentDesc}>
                                    Enter the amount to pay (Min: ₹{minPaymentAmount}). Your account will automatically activate pending admin review.
                                </Text>

                                <View style={styles.inputRow}>
                                    <View style={styles.currencyWrapper}>
                                        <Text style={styles.currencySymbol}>₹</Text>
                                        <TextInput
                                            style={styles.amountInput}
                                            keyboardType="numeric"
                                            value={paymentAmount}
                                            onChangeText={setPaymentAmount}
                                        />
                                    </View>
                                </View>

                                <TouchableOpacity 
                                    style={styles.payButton}
                                    onPress={handleCustomPayment}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.payButtonText}>Pay from Web App</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        {/* Email Usage */}
                        <View style={styles.section}>
                            <View style={styles.usageHeader}>
                                <View style={styles.usageTitleRow}>
                                    <MaterialCommunityIcons name="email-outline" size={16} color={COLORS.brand} />
                                    <Text style={styles.usageTitle}>Monthly Email Usage</Text>
                                </View>
                                <Text style={styles.usageCount}>
                                    {emailSent} sent {isUnlimited ? '(Unlimited)' : ` / ${emailLimit.toLocaleString()}`}
                                </Text>
                            </View>

                            <View style={styles.progressBarTrack}>
                                <LinearGradient
                                    colors={[COLORS.brand, '#FF705C']}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                    style={[styles.progressBarFill, { width: `${emailPercentage}%` }]}
                                />
                            </View>
                            
                            <Text style={styles.usageHint}>
                                Emails are sent via AWS SES and include full tracking. Count resets on the 1st of every month.
                            </Text>
                        </View>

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
        paddingBottom: SPACING.xl * 2,
    },
    screenSubtitle: {
        fontSize: 14,
        color: COLORS.slate[500],
        marginBottom: SPACING.lg,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: SPACING.lg,
    },
    section: {
        marginVertical: SPACING.sm,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.slate[100],
        marginVertical: SPACING.lg,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: COLORS.slate[400],
        letterSpacing: 0.5,
        marginBottom: SPACING.xs,
    },
    planRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    planName: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.slate[900],
        textTransform: 'capitalize',
    },
    statusBadge: {
        backgroundColor: '#D1FAE5', // emerald-100
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        borderColor: '#A7F3D0', // emerald-200
    },
    statusText: {
        color: '#059669', // emerald-600
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
    expiresText: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.slate[500],
        marginTop: SPACING.xs,
    },
    paymentBox: {
        backgroundColor: COLORS.slate[50],
        borderRadius: BORDER_RADIUS.lg,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        padding: SPACING.md,
    },
    paymentTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.slate[900],
        marginBottom: 2,
    },
    paymentDesc: {
        fontSize: 12,
        color: COLORS.slate[500],
        lineHeight: 18,
        marginBottom: SPACING.md,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    currencyWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.slate[200],
        borderRadius: BORDER_RADIUS.md,
        paddingHorizontal: SPACING.md,
        height: 44,
        width: 140,
    },
    currencySymbol: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.slate[400],
        marginRight: SPACING.sm,
    },
    amountInput: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.slate[900],
        padding: 0,
    },
    payButton: {
        backgroundColor: COLORS.brand,
        height: 44,
        borderRadius: BORDER_RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    payButtonText: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '700',
    },
    usageHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    usageTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    usageTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.slate[900],
    },
    usageCount: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.slate[500],
    },
    progressBarTrack: {
        height: 8,
        backgroundColor: COLORS.slate[100],
        borderRadius: BORDER_RADIUS.full,
        overflow: 'hidden',
        marginBottom: SPACING.sm,
    },
    progressBarFill: {
        height: '100%',
        borderRadius: BORDER_RADIUS.full,
    },
    usageHint: {
        fontSize: 11,
        color: COLORS.slate[400],
        lineHeight: 16,
    }
});
