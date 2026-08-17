import React, { useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { ScreenHeader } from '../../components/ScreenHeader';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface ComingSoonProps {
    route?: any;
    featureName?: string;
}

export default function ComingSoonScreen({ route, featureName: directFeatureName }: ComingSoonProps) {
    const navigation = useNavigation();
    const featureName = directFeatureName || route?.params?.featureName || 'Feature';
    const pulseAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 0,
                    duration: 0,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const pulseScale = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.4],
    });

    const pulseOpacity = pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0],
    });

    return (
        <LinearGradient colors={[COLORS.brandLight, '#ffffff']} style={styles.container}>
        <SafeAreaView style={{ flex: 1 }}>
            <ScreenHeader title={featureName} showBack transparent />
            
            <View style={styles.content}>
                <View style={styles.iconWrapper}>
                    <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseScale }], opacity: pulseOpacity }]} />
                    <View style={styles.iconContainer}>
                        <MaterialCommunityIcons name="rocket-launch-outline" size={48} color={COLORS.brand} />
                    </View>
                </View>

                <Text style={styles.title}>Coming Soon</Text>
                <Text style={styles.description}>
                    We're working hard to bring {featureName} to the mobile app. 
                    This feature is currently available on our web platform.
                </Text>

                <View style={styles.featureList}>
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.brand} />
                        <Text style={styles.featureText}>Real-time synchronization</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.brand} />
                        <Text style={styles.featureText}>Advanced AI capabilities</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.brand} />
                        <Text style={styles.featureText}>Seamless cross-platform usage</Text>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.8}
                >
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    iconWrapper: {
        width: 100,
        height: 100,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.brandOverlay, // primary with low opacity
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
    },
    pulseCircle: {
        position: 'absolute',
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.brand,
        zIndex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#191c1e',
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    description: {
        fontSize: 15,
        color: '#44464f',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
        paddingHorizontal: 16,
    },
    featureList: {
        width: '100%',
        backgroundColor: '#f8f9fa',
        borderRadius: 16,
        padding: 20,
        marginBottom: 40,
        borderWidth: 1,
        borderColor: '#e1e2e4',
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    featureText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#191c1e',
    },
    backButton: {
        backgroundColor: COLORS.brand,
        paddingHorizontal: 32,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100, // pill shape
        width: '100%',
    },
    backButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },
});
