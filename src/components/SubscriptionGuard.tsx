import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    SafeAreaView,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, BORDER_RADIUS, SPACING, FONT_WEIGHTS } from '../constants/theme';

interface SubscriptionGuardProps {
    children: React.ReactNode;
}

export const SubscriptionGuard = ({ children }: SubscriptionGuardProps) => {
    const { user, refreshUser, logout } = useAuth();
    const [isRefreshing, setIsRefreshing] = useState(false);

    if (!user) return <>{children}</>;

    // Bypass for Super Admin
    if (user.role === 'Super Admin' || user.user_type === 'super_admin') {
        return <>{children}</>;
    }

    const expiresAtStr = user.company?.expires_at;
    const expiresAt = expiresAtStr ? new Date(expiresAtStr) : null;
    const isExpired = (expiresAt ? expiresAt.getTime() < Date.now() : false) || user.company?.status === 'Expired';
    const isSuspended = user.company?.status === 'Suspended';

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            await refreshUser();
        } finally {
            setIsRefreshing(false);
        }
    };

    if (isExpired || isSuspended) {
        return (
            <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
                <SafeAreaView style={styles.safeArea}>
                <StatusBar translucent={true} backgroundColor="transparent" barStyle="dark-content" />
                <View style={styles.content}>
                    <View style={[styles.iconCircle, { backgroundColor: isSuspended ? '#FEF2F2' : COLORS.brandLight }]}>
                        <MaterialIcons
                            name={isSuspended ? "block" : "lock-outline"}
                            size={48}
                            color={isSuspended ? COLORS.danger : COLORS.brand}
                        />
                    </View>

                    <Text style={styles.title}>
                        {isSuspended ? 'Account Suspended' : 'Subscription Expired'}
                    </Text>

                    <Text style={styles.description}>
                        {isSuspended
                            ? 'Your account has been suspended. Please contact support via WhatsApp or Email to resolve this.'
                            : 'Your access to LeadBajaar has expired. To renew your subscription, please contact our support team.'}
                    </Text>

                    <View style={styles.statusCard}>
                        <View style={styles.statusRow}>
                            <View style={styles.statusLabelGroup}>
                                <MaterialIcons name="business" size={16} color={COLORS.slate[400]} />
                                <Text style={styles.statusLabelText}>Company</Text>
                            </View>
                            <Text style={styles.statusValueText} numberOfLines={1} ellipsizeMode="tail">
                                {user.company?.name || 'Your Organization'}
                            </Text>
                        </View>
                        
                        <View style={styles.divider} />

                        {expiresAt && (
                            <View style={styles.statusRow}>
                                <View style={styles.statusLabelGroup}>
                                    <MaterialIcons name="history" size={16} color={COLORS.slate[400]} />
                                    <Text style={styles.statusLabelText}>Expired On</Text>
                                </View>
                                <Text style={styles.statusValueText}>{expiresAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                            </View>
                        )}
                        
                        {!expiresAt && (
                           <View style={styles.statusRow}>
                                <View style={styles.statusLabelGroup}>
                                    <MaterialIcons name="info-outline" size={16} color={COLORS.slate[400]} />
                                    <Text style={styles.statusLabelText}>Status</Text>
                                </View>
                                <Text style={[styles.statusValueText, { color: COLORS.danger }]}>
                                    {isSuspended ? 'Suspended' : 'Inactive'}
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.primaryActionsRow}>
                        <TouchableOpacity
                            style={[styles.primaryBtn, { flex: 1, marginBottom: 0 }]}
                            onPress={() => Linking.openURL('https://app.leadbajaar.com/settings?tab=billing')}
                        >
                            <MaterialIcons name="payment" size={20} color={COLORS.white} />
                            <Text style={styles.primaryBtnText}>Renew Subscription</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.outlineBtn, { width: 56, marginBottom: 0 }, isRefreshing && { opacity: 0.8 }]}
                            onPress={handleRefresh}
                            disabled={isRefreshing}
                        >
                            {isRefreshing ? (
                                <ActivityIndicator size="small" color={COLORS.brand} />
                            ) : (
                                <MaterialIcons name="refresh" size={24} color={COLORS.brand} />
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.secondaryActions}>
                        <TouchableOpacity 
                            style={styles.secondaryBtn}
                            onPress={() => Linking.openURL('https://wa.me/916376148776')}
                        >
                            <MaterialIcons name="chat-bubble-outline" size={18} color="#25D366" />
                            <Text style={styles.secondaryBtnText}>WhatsApp</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.secondaryBtn}
                            onPress={() => Linking.openURL('mailto:support@leadbajaar.com')}
                        >
                            <MaterialIcons name="mail-outline" size={18} color={COLORS.primary} />
                            <Text style={styles.secondaryBtnText}>Email Support</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                        style={[styles.secondaryBtn, { marginTop: SPACING.md, width: '100%', flex: 0 }]}
                        onPress={() => logout()}
                    >
                        <MaterialIcons name="logout" size={18} color={COLORS.danger} />
                        <Text style={[styles.secondaryBtnText, { color: COLORS.danger }]}>Logout</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.footerText}>
                    &copy; {new Date().getFullYear()} LeadBajaar. All rights reserved.
                </Text>
                </SafeAreaView>
            </LinearGradient>
        );
    }

    return <>{children}</>;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        width: '100%',
        paddingHorizontal: SPACING.xl,
        alignItems: 'center',
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    title: {
        fontSize: 26,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.slate[900],
        marginBottom: SPACING.md,
        textAlign: 'center',
    },
    description: {
        fontSize: 15,
        color: COLORS.slate[500],
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: SPACING.xxl,
    },
    statusCard: {
        width: '100%',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.lg,
        marginBottom: SPACING.xxl,
        borderWidth: 1,
        borderColor: COLORS.brandLight,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.xs,
    },
    statusLabelGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flexShrink: 0,
    },
    statusLabelText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[500],
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    statusValueText: {
        flex: 1,
        flexShrink: 1,
        textAlign: 'right',
        marginLeft: SPACING.md,
        fontSize: 15,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[800],
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.slate[200],
        marginVertical: SPACING.md,
    },
    primaryActionsRow: {
        flexDirection: 'row',
        width: '100%',
        gap: SPACING.md,
        marginBottom: SPACING.lg,
    },
    primaryBtn: {
        width: '100%',
        height: 56,
        backgroundColor: COLORS.brand,
        borderRadius: 28,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.lg,
    },
    primaryBtnText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: FONT_WEIGHTS.bold,
    },
    outlineBtn: {
        width: '100%',
        height: 56,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: COLORS.brand,
        borderRadius: 28,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.lg,
    },
    outlineBtnText: {
        color: COLORS.brand,
        fontSize: 16,
        fontWeight: FONT_WEIGHTS.bold,
    },
    secondaryActions: {
        flexDirection: 'row',
        gap: SPACING.md,
        width: '100%',
    },
    secondaryBtn: {
        flex: 1,
        height: 48,
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.xs,
        borderWidth: 1,
        borderColor: COLORS.brandLight,
    },
    secondaryBtnText: {
        color: COLORS.slate[700],
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
    },
    footerText: {
        position: 'absolute',
        bottom: SPACING.xl,
        fontSize: 12,
        color: COLORS.slate[400],
        fontWeight: FONT_WEIGHTS.medium,
    }
});
