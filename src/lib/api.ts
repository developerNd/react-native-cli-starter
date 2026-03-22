import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';
import { authEvents } from './authEvents';

// For physical devices, use your machine's IP address instead of localhost
// const API_BASE_URL = 'http://192.168.43.142:8000/api';

const API_BASE_URL = 'https://api.leadbajaar.com/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add request interceptor to include token
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add response interceptor to handle 401 (expired/invalid token)
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Clear stored credentials
            await AsyncStorage.multiRemove(['token', 'user']);
            // Notify AuthContext to reset state and show Login screen
            authEvents.emitUnauthorized();
        }
        return Promise.reject(error);
    }
);

const handleApiError = (error: any) => {
    console.error('[API] handleApiError called. isAxios:', axios.isAxiosError(error));
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<any>;
        const status = axiosError.response?.status;
        const data = axiosError.response?.data;
        const url = axiosError.config?.url;
        console.error(`[API] status: ${status} | url: ${url} | data type: ${typeof data} | data:`, JSON.stringify(data)?.slice(0, 300));

        // Server returned HTML instead of JSON (e.g. 404 page, hosting error, wrong URL)
        if (typeof data === 'string' && data.trim().startsWith('<')) {
            throw new Error(`Cannot connect to server (HTTP ${status}). Check your API URL or network connection.`);
        }

        if (status === 422) {
            const messages = Object.values(data?.errors || {})
                .flat()
                .join('\n');
            throw new Error(messages || data?.message || 'Validation error');
        }

        throw new Error(data?.message || `Request failed with status ${status}`);
    }
    // Network error (no response at all)
    console.error('[API] Network/non-Axios error:', error?.message);
    throw new Error(error?.message || 'Network error. Please check your connection.');
};

export interface User {
    id: string;
    name: string;
    email: string;
    role?: string;
}

export interface Lead {
    id: number;
    name: string;
    email: string;
    phone: string;
    company?: string;
    title?: string;
    stage: string;
    status: 'Hot' | 'Warm' | 'Cold';
    source: string;
    notes?: string;
    assigned_to?: string;
    last_contact?: string;
    created_at: string;
    updated_at: string;
    initials?: string;
    color?: string;
    deal_value?: number;
    paid_amount?: number;
    closed_at?: string;
}

export interface Payment {
    id: number;
    lead_id: number;
    user_id: number;
    amount: number;
    payment_method: string;
    payment_date: string;
    status: 'Pending' | 'Completed' | 'Failed';
    notes: string;
    created_at: string;
    updated_at: string;
    lead?: Lead;
}

export interface RevenueAnalytics {
    total_revenue: number;
    monthly_revenue: {
        total: number;
        month: number;
        year: number;
    }[];
    revenue_by_source: {
        total: number;
        source: string;
    }[];
}

export interface LeadAnalytics {
    total_leads: {
        value: number;
        previous_value: number;
        change: number;
    };
    qualified_leads: {
        value: number;
        change: number | null;
    };
    conversion_rate: {
        value: number;
        change: number | null;
    };
    source_breakdown: {
        source: string;
        count: number;
        percentage: number;
    }[];
    recent_growth: {
        count: number;
        label: string;
    }[];
}

export interface CreateLeadDto {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    title?: string;
    stage?: string;
    status?: string;
    source?: string;
}

export interface LeadsResponse {
    data: Lead[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export interface Meeting {
    id: number;
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    location?: string;
    lead_id?: number | null;
    status: 'scheduled' | 'cancelled' | 'completed';
    created_at: string;
    updated_at: string;
    lead?: {
        id: number;
        name: string;
        phone: string;
    };
}

export interface BackendNotification {
    id: number;
    user_id: number;
    lead_id?: number;
    type: string;
    title: string;
    message: string;
    image_url?: string;
    is_read: boolean;
    data?: any;
    created_at: string;
    updated_at: string;
    lead?: Lead;
}

export interface NotificationsResponse {
    data: BackendNotification[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface NotificationSettings {
    leads: boolean;
    meetings: boolean;
    marketing: boolean;
    sounds: boolean;
}

export interface CreateMeetingDto {
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    location?: string;
    lead_id?: number | null;
}


export const login = async (email: string, password: string) => {
    try {
        console.log('[API] login() POST /login for:', email);
        const response = await api.post('/login', {
            email,
            password,
            platform: 'mobile',
            // NOTE: fcm_token intentionally omitted here — the remote DB is missing
            // the fcm_token column. FCM token is synced separately after login.
        });
        console.log('[API] login() success, status:', response.status, '| data keys:', Object.keys(response.data));
        const token = response.data.token || response.data.access_token;
        if (token) {
            await AsyncStorage.setItem('token', token);
        }
        return response.data;
    } catch (error) {
        console.error('[API] login() catch block hit. Passing to handleApiError...');
        handleApiError(error);
    }
};

export const signup = async (name: string, email: string, password: string) => {
    try {
        const response = await api.post('/register', {
            name,
            email,
            password,
            password_confirmation: password
        });
        const token = response.data.token || response.data.access_token;
        if (token) {
            await AsyncStorage.setItem('token', token);
        }
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateProfile = async (id: string, name: string, email: string) => {
    try {
        const response = await api.put(`/users/${id}`, {
            name,
            email,
        });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const logout = async () => {
    try {
        await api.post('/logout');
        await AsyncStorage.removeItem('token');
    } catch (error) {
        await AsyncStorage.removeItem('token');
        throw error;
    }
};

export const getLeads = async (params?: any) => {
    try {
        const response = await api.get('/leads', { params });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getLead = async (id: number | string) => {
    try {
        const response = await api.get(`/leads/${id}`);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const createLead = async (data: CreateLeadDto) => {
    try {
        const response = await api.post('/leads', data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateLead = async (id: number | string, data: Partial<Lead>) => {
    try {
        const response = await api.put(`/leads/${id}`, data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const deleteLead = async (id: number | string) => {
    try {
        await api.delete(`/leads/${id}`);
        return true;
    } catch (error) {
        handleApiError(error);
    }
};

export const getIntegrations = async () => {
    try {
        const response = await api.get('/integrations');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getMeetings = async (params?: any) => {
    try {
        const response = await api.get('/bookings', { params });
        const data = response.data;

        // Handle paginated response
        if (data && data.data && Array.isArray(data.data)) {
            const mappedData = data.data.map((booking: any) => {
                const answers = booking.answers || [];
                const nameAnswer = answers.find((a: any) => a.question?.toUpperCase() === 'NAME');
                const phoneAnswer = answers.find((a: any) =>
                    a.question?.toUpperCase() === 'MOBILE NUMBER' ||
                    a.question?.toUpperCase() === 'PHONE NUMBER' ||
                    a.question?.toUpperCase() === 'PHONE'
                );

                return {
                    id: booking.id,
                    title: booking.eventType?.title || 'Meeting',
                    description: booking.eventType?.description,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    location: booking.eventType?.location || 'Remote',
                    status: booking.status || 'scheduled',
                    created_at: booking.created_at,
                    updated_at: booking.updated_at,
                    lead_id: booking.lead_id,
                    lead: {
                        id: booking.lead_id || 0,
                        name: nameAnswer?.answer || 'Guest',
                        phone: phoneAnswer?.answer || '',
                    },
                    questionnaire: answers.map((a: any) => ({
                        question: a.question || '',
                        answer: a.answer || ''
                    }))
                };
            });

            // Return paginated structure
            return {
                data: mappedData,
                current_page: data.current_page,
                last_page: data.last_page,
                per_page: data.per_page,
                total: data.total
            };
        }

        // Handle direct array response (fallback)
        if (Array.isArray(data)) {
            return data.map((booking: any) => {
                const answers = booking.answers || [];
                const nameAnswer = answers.find((a: any) => a.question?.toUpperCase() === 'NAME');
                const phoneAnswer = answers.find((a: any) =>
                    a.question?.toUpperCase() === 'MOBILE NUMBER' ||
                    a.question?.toUpperCase() === 'PHONE NUMBER' ||
                    a.question?.toUpperCase() === 'PHONE'
                );

                return {
                    id: booking.id,
                    title: booking.eventType?.title || 'Meeting',
                    description: booking.eventType?.description,
                    start_time: booking.start_time,
                    end_time: booking.end_time,
                    location: booking.eventType?.location || 'Remote',
                    status: booking.status || 'scheduled',
                    created_at: booking.created_at,
                    updated_at: booking.updated_at,
                    lead_id: booking.lead_id,
                    lead: {
                        id: booking.lead_id || 0,
                        name: nameAnswer?.answer || 'Guest',
                        phone: phoneAnswer?.answer || '',
                    },
                    questionnaire: answers.map((a: any) => ({
                        question: a.question || '',
                        answer: a.answer || ''
                    }))
                };
            });
        }

        return [];
    } catch (error) {
        handleApiError(error);
        return [];
    }
};

export const createMeeting = async (data: CreateMeetingDto) => {
    try {
        const response = await api.post('/meetings', data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateMeeting = async (id: number | string, data: Partial<Meeting>) => {
    try {
        const response = await api.put(`/meetings/${id}`, data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const deleteMeeting = async (id: number | string) => {
    try {
        await api.delete(`/meetings/${id}`);
        return true;
    } catch (error) {
        handleApiError(error);
    }
};

export const getPayments = async (leadId?: number | string) => {
    try {
        const response = await api.get('/payments', {
            params: { lead_id: leadId }
        });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const createPayment = async (data: Partial<Payment>) => {
    try {
        const response = await api.post('/payments', data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getRevenueAnalytics = async (): Promise<RevenueAnalytics | undefined> => {
    try {
        const response = await api.get('/payments/analytics');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getNotifications = async (params?: any): Promise<NotificationsResponse | undefined> => {
    try {
        const response = await api.get('/notifications', { params });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getUnreadNotificationsCount = async (): Promise<{ count: number } | undefined> => {
    try {
        const response = await api.get('/notifications/unread-count');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const markNotificationsRead = async (notificationIds: number[]) => {
    try {
        const response = await api.post('/notifications/mark-read', { notification_ids: notificationIds });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const markAllNotificationsRead = async () => {
    try {
        const response = await api.post('/notifications/mark-all-read');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const deleteNotification = async (id: number) => {
    try {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const clearAllNotifications = async () => {
    try {
        const response = await api.delete('/notifications/clear-all');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getNotificationSettings = async (): Promise<NotificationSettings | undefined> => {
    try {
        const response = await api.get('/notifications/settings');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateNotificationSettings = async (settings: Partial<NotificationSettings>) => {
    try {
        const response = await api.post('/notifications/settings', settings);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const testPushNotification = async () => {
    try {
        const response = await api.post('/notifications/test-push');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export default api;
