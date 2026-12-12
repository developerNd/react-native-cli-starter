import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Platform, Linking } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface WhatsAppActionSheetProps {
    visible: boolean;
    onClose: () => void;
    phone: string;
}

export const WhatsAppActionSheet = ({ visible, onClose, phone }: WhatsAppActionSheetProps) => {
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const backdropAnim = useRef(new Animated.Value(0)).current;
    const [isVisible, setIsVisible] = useState(visible);

    useEffect(() => {
        if (visible) {
            setIsVisible(true);
            Animated.parallel([
                Animated.spring(slideAnim, {
                    toValue: 0,
                    useNativeDriver: true,
                    tension: 65,
                    friction: 11,
                }),
                Animated.timing(backdropAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        } else if (isVisible) {
            handleCloseAnimation();
        }
    }, [visible]);

    const handleCloseAnimation = (callback?: () => void) => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SCREEN_HEIGHT,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(backdropAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            })
        ]).start(() => {
            setIsVisible(false);
            if (callback) callback();
            else onClose();
        });
    };

    const run = (action: () => void) => {
        handleCloseAnimation(() => {
            onClose();
            setTimeout(action, 100);
        });
    };

    if (!isVisible && !visible) return null;

    const handlePersonal = () => {
        const cleanPhone = phone.replace(/\D/g, '');
        Linking.openURL(`whatsapp://send?phone=${cleanPhone}`).catch(() => {
            Linking.openURL(`https://wa.me/${cleanPhone}`);
        });
    };

    const handleBusiness = () => {
        const cleanPhone = phone.replace(/\D/g, '');
        if (Platform.OS === 'android') {
            Linking.openURL(`intent://send?phone=${cleanPhone}#Intent;package=com.whatsapp.w4b;scheme=whatsapp;end`).catch(() => {
                Linking.openURL(`https://wa.me/${cleanPhone}`);
            });
        } else {
            Linking.openURL(`https://wa.me/${cleanPhone}`);
        }
    };

    return (
        <Modal visible={isVisible} transparent onRequestClose={() => handleCloseAnimation()} animationType="none">
            <Animated.View style={[styles.overlay, { opacity: backdropAnim }]}>
                <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => handleCloseAnimation()} />
            </Animated.View>
            
            <View style={styles.sheetContainer} pointerEvents="box-none">
                <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
                    <View style={styles.handle} />
                    
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Open WhatsApp</Text>
                        <Text style={styles.subtitle}>Select which app to use</Text>
                    </View>

                    <View style={styles.content}>
                        <TouchableOpacity style={[styles.row, styles.rowBorder]} onPress={() => run(handlePersonal)}>
                            <View style={[styles.iconBox, { backgroundColor: '#16a34a15' }]}>
                                <FontAwesome name="whatsapp" size={20} color="#16a34a" />
                            </View>
                            <View>
                                <Text style={styles.rowText}>WhatsApp</Text>
                                <Text style={styles.rowSub}>Personal version</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.row} onPress={() => run(handleBusiness)}>
                            <View style={[styles.iconBox, { backgroundColor: '#2563eb15' }]}>
                                <FontAwesome name="whatsapp" size={20} color="#2563eb" />
                            </View>
                            <View>
                                <Text style={styles.rowText}>WhatsApp Business</Text>
                                <Text style={styles.rowSub}>For business accounts</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.closeBtn} onPress={() => handleCloseAnimation()}>
                            <Text style={styles.closeText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
    },
    sheetContainer: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    handle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#e2e8f0',
        alignSelf: 'center',
        marginBottom: 16,
    },
    titleContainer: {
        paddingHorizontal: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
        marginBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#64748b',
    },
    content: {
        paddingHorizontal: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
    },
    rowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    iconBox: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    rowText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 2,
    },
    rowSub: {
        fontSize: 13,
        color: '#64748b',
    },
    closeBtn: {
        marginTop: 16,
        height: 52,
        borderRadius: 14,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#475569',
    },
});
