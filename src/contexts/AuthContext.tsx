import React, { createContext, ReactNode, useContext, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, signup as apiSignup, forgotPassword as apiForgotPassword, updateProfile as apiUpdateProfile, User } from '../lib/api';
import { authEvents } from '../lib/authEvents';
import { NOTIFICATION_PROMPT_SHOWN_KEY } from '../components/NotificationPermissionModal';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string, phone: string) => Promise<void>;
    forgotPassword: (email: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (name: string, email: string, phone: string) => Promise<void>;
    refreshUser: () => Promise<void>;
    syncFcmToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for existing token on mount
        const loadUser = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                const userData = await AsyncStorage.getItem('user');
                if (token && userData) {
                    setUser(JSON.parse(userData));
                    // Show our custom modal once (regardless of OS-reported permission
                    // state, since Android <13 auto-grants) instead of the raw OS popup;
                    // after that, just sync the FCM token if already authorized.
                    const { NotificationService } = require('../lib/notifications');
                    const alreadyPrompted = await AsyncStorage.getItem(NOTIFICATION_PROMPT_SHOWN_KEY);
                    if (!alreadyPrompted) {
                        authEvents.emitNotificationPermissionPrompt();
                    } else {
                        const authStatus = await NotificationService.checkPermission();
                        if (authStatus === 1 || authStatus === 2) {
                            NotificationService.getFcmToken();
                        }
                    }
                }
            } catch (e) {
                console.error('Failed to load auth state', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadUser();

        // Listen for 401 Unauthorized events from the API layer
        // (e.g., expired token) and clear the user state to redirect to Login
        const unsubscribeAuth = authEvents.onUnauthorized(() => {
            setUser(null);
            setIsLoading(false);
        });

        // Listen for 402/403 Subscription Expired events to update UI reactively
        const unsubscribeSub = authEvents.onSubscriptionExpired((data) => {
            setUser(prev => {
                if (!prev) {
                    return prev;
                }
                const updatedUser = {
                    ...prev,
                    company: {
                        ...prev.company,
                        expires_at: data.expires_at || prev.company?.expires_at,
                        status: data.status || (data.error_code === 'SUBSCRIPTION_EXPIRED' ? 'Expired' : prev.company?.status),
                    },
                };
                AsyncStorage.setItem('user', JSON.stringify(updatedUser)).catch(e =>
                    console.error('[AuthContext] Failed to save updated sub status', e)
                );
                return updatedUser;
            });
        });

        return () => {
            unsubscribeAuth();
            unsubscribeSub();
        };
    }, []);

    const login = async (email: string, password: string) => {
        // NOTE: Do NOT set isLoading here — that controls the AppNavigator splash.
        // The LoginScreen manages its own button spinner via local state.
        try {
            const data = await apiLogin(email, password);
            setUser(data.user);
            await AsyncStorage.setItem('user', JSON.stringify(data.user));

            // Prompt for notification permission via our custom modal (fire-and-forget, don't block login)
            try {
                const { NotificationService } = require('../lib/notifications');
                const alreadyPrompted = await AsyncStorage.getItem(NOTIFICATION_PROMPT_SHOWN_KEY);
                if (!alreadyPrompted) {
                    authEvents.emitNotificationPermissionPrompt();
                } else {
                    const authStatus = await NotificationService.checkPermission();
                    if (authStatus === 1 || authStatus === 2) {
                        NotificationService.getFcmToken();
                    }
                }
            } catch (fcmErr) {
                console.warn('[AuthContext] FCM sync failed (non-critical):', fcmErr);
            }
        } catch (error: any) {
            // Log and RE-THROW so the LoginScreen catch block can display the error
            console.error('[AuthContext] login() error:', error?.message, '| full error:', error);
            throw error;
        }
    };

    const signup = async (name: string, email: string, password: string, phone: string) => {
        try {
            await apiSignup(name, email, password, phone);
            // Sign in automatically
            await login(email, password);
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    };

    const updateProfile = async (name: string, email: string, phone: string) => {
        if (!user) return;
        setIsLoading(true);
        try {
            const updatedUserData = await apiUpdateProfile(user.id.toString(), name, email, phone);
            const updatedUser = { ...user, name, email, phone };
            setUser(updatedUser);
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        } finally {
            setIsLoading(false);
        }
    };

    const refreshUser = async () => {
        try {
            const { getCurrentUser } = require('../lib/api');
            const userData = await getCurrentUser();
            if (userData) {
                setUser(userData);
                await AsyncStorage.setItem('user', JSON.stringify(userData));
            }
        } catch (error) {
            console.error('[AuthContext] refreshUser failed:', error);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        try {
            await apiLogout();
        } catch (error) {
            // Ignore API errors — the token was already removed by apiLogout
            // We still want to clear the user from state
            console.warn('Logout API call failed (token may already be invalid):', error);
        } finally {
            // Always clear local state regardless of API result
            setUser(null);
            await AsyncStorage.removeItem('user');
            setIsLoading(false);
        }
    };

    const syncFcmToken = async () => {
        try {
            const { NotificationService } = require('../lib/notifications');
            await NotificationService.getFcmToken();
        } catch (e) {
            console.error('Manual FCM sync failed', e);
        }
    };

    const forgotPassword = async (email: string) => {
        try {
            await apiForgotPassword(email);
        } catch (error) {
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, forgotPassword, logout, updateProfile, refreshUser, syncFcmToken }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
