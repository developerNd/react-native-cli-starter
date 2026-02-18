import React, { createContext, ReactNode, useContext, useState } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, signup as apiSignup, updateProfile as apiUpdateProfile, User } from '../lib/api';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (name: string, email: string) => Promise<void>;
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
                }
            } catch (e) {
                console.error('Failed to load auth state', e);
            } finally {
                setIsLoading(false);
            }
        };
        loadUser();
    }, []);

    const login = async (email: string, password: string) => {
        setIsLoading(true);
        try {
            const data = await apiLogin(email, password);
            setUser(data.user);
            await AsyncStorage.setItem('user', JSON.stringify(data.user));
        } finally {
            setIsLoading(false);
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
            setUser(null);
            await AsyncStorage.removeItem('user');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateProfile }}>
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
