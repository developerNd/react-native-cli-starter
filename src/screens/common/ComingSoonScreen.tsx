import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, BORDER_RADIUS, SPACING, FONT_WEIGHTS } from '../../constants/theme';
import { ScreenHeader } from '../../components/ScreenHeader';

const { width } = Dimensions.get('window');

interface ComingSoonProps {
    route?: any;
    featureName?: string;
}

export default function ComingSoonScreen({ route, featureName: directFeatureName }: ComingSoonProps) {
    const navigation = useNavigation();
    const featureName = directFeatureName || route?.params?.featureName || 'Feature';

    return (
        <SafeAreaView style={styles.container}>
            <ScreenHeader title={featureName} showBack />
            
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <View style={styles.pulseContainer}>
                        <View style={styles.pulse} />
                    </View>
                    <MaterialIcons name="auto-fix-high" size={64} color={COLORS.primary} />
                </View>

                <Text style={styles.title}>Coming Soon</Text>
                <Text style={styles.description}>
                    We're working hard to bring {featureName} to the mobile app. 
                    This feature is currently available on our web platform.
                </Text>

                <View style={styles.featureList}>
                    <View style={styles.featureItem}>
                        <MaterialIcons name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Real-time synchronization</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <MaterialIcons name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Advanced AI capabilities</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <MaterialIcons name="check-circle" size={20} color={COLORS.success} />
                        <Text style={styles.featureText}>Seamless cross-platform usage</Text>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.xxl,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.xl,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    pulseContainer: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 2,
        borderColor: COLORS.primaryLight,
        opacity: 0.5,
    },
    pulse: {
        flex: 1,
        borderRadius: 70,
        backgroundColor: COLORS.primaryLight,
        opacity: 0.2,
    },
    title: {
        fontSize: 28,
        fontWeight: FONT_WEIGHTS.extrabold,
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    description: {
        fontSize: 16,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: SPACING.xxl,
    },
    featureList: {
        width: '100%',
        backgroundColor: COLORS.white,
        borderRadius: BORDER_RADIUS.xl,
        padding: SPACING.xl,
        marginBottom: SPACING.xxxl,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
    featureText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHTS.semibold,
        color: COLORS.text,
    },
    backButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.xxxl,
        paddingVertical: SPACING.lg,
        borderRadius: BORDER_RADIUS.lg,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    backButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
