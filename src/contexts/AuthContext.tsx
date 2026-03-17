import React, { createContext, ReactNode, useContext, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, signup as apiSignup, updateProfile as apiUpdateProfile, User } from '../lib/api';
import { authEvents } from '../lib/authEvents';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (name: string, email: string) => Promise<void>;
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
                    // Sync FCM Token
                    const { NotificationService } = require('../lib/notifications');
                    NotificationService.getFcmToken();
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
        const unsubscribe = authEvents.onUnauthorized(() => {
            setUser(null);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (email: string, password: string) => {
        // NOTE: Do NOT set isLoading here — that controls the AppNavigator splash.
        // The LoginScreen manages its own button spinner via local state.
        try {
            console.log('[AuthContext] login() called for:', email);
            const data = await apiLogin(email, password);
            console.log('[AuthContext] apiLogin success, data:', JSON.stringify(data));
            setUser(data.user);
            await AsyncStorage.setItem('user', JSON.stringify(data.user));

            // Sync FCM Token (fire-and-forget, don't block login)
            try {
                const { NotificationService } = require('../lib/notifications');
                NotificationService.getFcmToken();
            } catch (fcmErr) {
                console.warn('[AuthContext] FCM sync failed (non-critical):', fcmErr);
            }
        } catch (error: any) {
            // Log and RE-THROW so the LoginScreen catch block can display the error
            console.error('[AuthContext] login() error:', error?.message, '| full error:', error);
            throw error;
        }
    };

    const signup = async (name: string, email: string, password: string) => {
        setIsLoading(true);
        try {
            const data = await apiSignup(name, email, password);
            setUser(data.user);
            await AsyncStorage.setItem('user', JSON.stringify(data.user));
        } finally {
            setIsLoading(false);
        }
    };

    const updateProfile = async (name: string, email: string) => {
        if (!user) return;
        setIsLoading(true);
        try {
            await apiUpdateProfile(user.id, name, email);
            const updatedUser = { ...user, name, email };
            setUser(updatedUser);
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        } finally {
            setIsLoading(false);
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

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateProfile, syncFcmToken }}>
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
