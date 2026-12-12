import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';
import { authEvents } from './authEvents';

// For physical devices, use your machine's IP address instead of localhost
// const API_BASE_URL = 'http://192.168.43.142:8000/api';

const API_BASE_URL = 'https://api.leadbajaar.com/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000, // 15 seconds timeout to prevent endless loading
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

// Add response interceptor to handle 401 (expired/invalid token) and automatic retries
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const config = error.config as any;

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            // Clear stored credentials
            await AsyncStorage.multiRemove(['token', 'user']);
            // Notify AuthContext to reset state and show Login screen
            authEvents.emitUnauthorized();
            return Promise.reject(error);
        }

        // Automatic retry logic for Network Errors or Timeouts
        // We only retry up to 2 times
        if (config && (!config._retryCount || config._retryCount < 2)) {
            // Check if it's a network error (no response) or timeout (ECONNABORTED)
            if (!error.response || error.code === 'ECONNABORTED' || error.message.includes('Network Error')) {
                config._retryCount = (config._retryCount || 0) + 1;
                
                // Exponential backoff: wait 1s, then 2s
                const delay = config._retryCount === 1 ? 1000 : 2000;
                await new Promise((resolve) => setTimeout(resolve, delay));
                
                return api(config);
            }
        }

        return Promise.reject(error);
    }
);

const handleApiError = (error: any) => {
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<any>;
        const status = axiosError.response?.status;
        const data = axiosError.response?.data;

        // Server returned HTML instead of JSON (e.g. 404 page, hosting error, wrong URL)
        if (typeof data === 'string' && data.trim().startsWith('<')) {
            throw new Error(`Cannot connect to server (HTTP ${status}). Check your API URL or network connection.`);
        }

        if (status === 402 || status === 403 || (data?.message && data.message.toLowerCase().includes('subscription'))) {
            const subMsg = data?.message || 'Your subscription has expired. Please renew to continue.';
            
            // Signal the subscription guard to update
            authEvents.emitSubscriptionExpired(data);
            
            // Still emit error for fallback or logging
            authEvents.emitError(subMsg);
            throw new Error(subMsg);
        }

        if (status === 422) {
            const messages = Object.values(data?.errors || {})
                .flat()
                .join('\n');
            throw new Error(messages || data?.message || 'Validation error');
        }

        if (status) {
            throw new Error(data?.message || `Request failed with status ${status}`);
        }
        
        // If there's no status, it means it's a network error (like timeout or connection refused)
        // Fall through to the network error handler below.
    }

    // Network error (no response at all)
    const networkMsg = 'Network error. Please check your internet connection.';
    authEvents.emitError(networkMsg);
    throw new Error(networkMsg);
};

export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Agent';
export type UserType = 'agency' | 'individual' | 'super_admin';

export interface User {
    id: number | string;
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
    user_type: UserType;
    company_id: number | null;
    company?: {
        id?: number;
        name?: string;
        plan?: string;
        status?: string;
        type?: string;
        expires_at?: string;
    };
}

export interface Lead {
    id: number;
    name: string;
    email: string;
    phone: string;
    company?: string;
    city?: string;
    profession?: string;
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
    tags?: string[];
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
    status: 'Hot' | 'Warm' | 'Cold';
    source?: string;
    city?: string;
    profession?: string;
    notes?: string;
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
    // Backend values (see bookings table): 'confirmed', 'cancelled', 'rescheduled', etc.
    status: string;
    created_at: string;
    updated_at: string;
    meeting_link?: string;
    lead?: {
        id: number;
        name: string;
        phone: string;
        email?: string;
    };
    timezone?: string;
    user_id?: number | null;
    assigned_to?: {
        id: number;
        name: string;
        email: string;
    } | null;
    // Booking-level fields, distinct from the lead's own notes.
    notes?: string | null;
    outcome?: string | null;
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
    email_notifications: {
        new_lead: boolean;
        meeting_booked: boolean;
        daily_digest: boolean;
    };
    push_notifications: {
        new_lead: boolean;
        meeting_booked: boolean;
        security_alerts: boolean;
    };
    sounds?: boolean;
}

export interface CreateMeetingDto {
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    location?: string;
    lead_id?: number | null;
}


export const getCurrentUser = async () => {
    try {
        const response = await api.get('/user');
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const login = async (email: string, password: string) => {
    try {
        const response = await api.post('/login', {
            email,
            password,
            platform: 'mobile',
            // NOTE: fcm_token intentionally omitted here — the remote DB is missing
            // the fcm_token column. FCM token is synced separately after login.
        });
        const token = response.data.token || response.data.access_token;
        if (token) {
            await AsyncStorage.setItem('token', token);
        }
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
            const status = error.response.status;
            if (status === 401 || status === 404 || status === 422) {
                throw new Error('Invalid credentials');
            }
        }
        handleApiError(error);
    }
};

export const signup = async (name: string, email: string, password: string, phone: string) => {
    try {
        const response = await api.post('/register', {
            name,
            email,
            password,
            password_confirmation: password,
            phone,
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

export const forgotPassword = async (email: string) => {
    try {
        const response = await api.post('/forgot-password', { email });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateProfile = async (id: string, name: string, email: string, phone: string) => {
    try {
        const response = await api.put(`/users/${id}`, {
            name,
            email,
            phone,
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

export const importLeads = async (data: { leads: Partial<Lead>[] }) => {
    try {
        const response = await api.post('/leads/import', data);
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

export const getLeadStats = async (period: 'week' | 'month' | 'year' = 'month'): Promise<LeadAnalytics | undefined> => {
    try {
        const response = await api.get('/leads/analytics', { params: { period } });
        return response.data;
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
                        name: booking.lead?.name || nameAnswer?.answer || 'Guest',
                        phone: booking.lead?.phone || phoneAnswer?.answer || '',
                        email: booking.lead?.email || '',
                    },
                    timezone: booking.timezone,
                    user_id: booking.user_id,
                    assigned_to: booking.user ? {
                        id: booking.user.id,
                        name: booking.user.name,
                        email: booking.user.email,
                    } : null,
                    notes: booking.notes,
                    outcome: booking.outcome,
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
                        name: booking.lead?.name || nameAnswer?.answer || 'Guest',
                        phone: booking.lead?.phone || phoneAnswer?.answer || '',
                        email: booking.lead?.email || '',
                    },
                    timezone: booking.timezone,
                    user_id: booking.user_id,
                    assigned_to: booking.user ? {
                        id: booking.user.id,
                        name: booking.user.name,
                        email: booking.user.email,
                    } : null,
                    notes: booking.notes,
                    outcome: booking.outcome,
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

export interface TeamMember {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    last_active_at?: string;
}

export const getTeamMembers = async (): Promise<TeamMember[]> => {
    try {
        const response = await api.get('/team');
        return response.data?.members || [];
    } catch (error) {
        handleApiError(error);
        return [];
    }
};

export const assignMeetingHost = async (id: number | string, userId: number | null) => {
    try {
        // user_id: 0 tells the backend to unassign (see BookingController::update)
        const response = await api.put(`/bookings/${id}`, { user_id: userId ?? 0 });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

// ---- Event Types ----

export type QuestionType = 'text' | 'textarea' | 'radio' | 'checkbox' | 'dropdown' | 'date' | 'time' | 'phone' | 'email';

export interface EventTypeQuestion {
    id: string;
    question: string;
    type: QuestionType;
    required: boolean;
    options?: string[];
    placeholder?: string;
    description?: string;
    isLocked?: boolean;
}

export interface TimeBreak {
    id: string;
    label?: string;
    startTime: string; // HH:mm
    endTime: string; // HH:mm
}

export interface TimeSlotRule {
    id: string;
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    daysOfWeek: number[]; // 0=Sun .. 6=Sat
    breaks?: TimeBreak[];
}

export interface SpecificDateOverride {
    id: string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    breaks?: TimeBreak[];
}

export interface EventTypeScheduling {
    bufferBefore: number; // minutes
    bufferAfter: number; // minutes
    minimumNotice: number; // hours
    dailyLimit: number;
    weeklyLimit: number;
    dateRange: number; // days
    timezone: string;
    /** @deprecated Weekly hours and specific-date overrides now apply together — this no longer affects availability. */
    availabilityType?: 'recurring' | 'specific_dates';
    timeSlots: TimeSlotRule[];
    specificDates?: SpecificDateOverride[];
}

export interface EventType {
    id: number;
    title: string;
    description?: string;
    duration: number; // minutes
    slot_interval?: number;
    slug?: string;
    location?: 'video' | 'phone' | 'in-person' | string;
    video_platform?: string;
    location_details?: string;
    questions?: EventTypeQuestion[];
    scheduling?: EventTypeScheduling;
    active: boolean;
    color?: string;
    type?: 'one_on_one' | 'group';
    max_invitees?: number | null;
    max_bookings_per_invitee?: number | null;
    invitee_booking_limit_timeframe?: 'ACTIVE' | 'PER_DAY' | 'PER_WEEK' | 'PER_MONTH';
    redirect_url?: string;
    teamMembers?: TeamMember[];
    created_at?: string;
    updated_at?: string;
}

export const getEventTypes = async (): Promise<EventType[]> => {
    try {
        const response = await api.get('/event-types');
        return response.data?.data || [];
    } catch (error) {
        handleApiError(error);
        return [];
    }
};

export const getEventType = async (id: number | string): Promise<EventType | undefined> => {
    try {
        const response = await api.get(`/event-types/${id}`);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const createEventType = async (data: Partial<EventType>) => {
    try {
        const response = await api.post('/event-types', data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const updateEventType = async (id: number | string, data: Partial<EventType>) => {
    try {
        const response = await api.put(`/event-types/${id}`, data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const deleteEventType = async (id: number | string) => {
    try {
        await api.delete(`/event-types/${id}`);
        return true;
    } catch (error) {
        handleApiError(error);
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
        // Meetings shown on mobile are bookings (from GET /bookings) — updates/deletes
        // must go through /bookings/{id}, not /meetings/{id} (a different resource).
        const response = await api.put(`/bookings/${id}`, data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const deleteMeeting = async (id: number | string) => {
    try {
        // Despite the DELETE verb, the backend marks the booking status='cancelled'
        // rather than removing the row, so it stays visible in listings/history.
        const response = await api.delete(`/bookings/${id}`);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const rescheduleMeeting = async (id: number | string, date: string, time: string, duration: number) => {
    try {
        const response = await api.patch(`/bookings/${id}/reschedule`, { date, time, duration });
        return response.data;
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

// ==========================================
// WhatsApp Cloud API Inbox
// ==========================================

export const getLeadsWithLatestMessages = async (page: number = 1, limit: number = 20, search: string = '') => {
    try {
        const response = await api.get('/conversations', { params: { page, limit, search } });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getConversationMessages = async (conversationId: string | number, page: number = 1, limit: number = 20) => {
    try {
        const response = await api.get(`/conversations/${conversationId}/messages`, {
            params: { page, limit }
        });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const sendChatMessage = async (data: { receiver_id: string | number, message: string }) => {
    try {
        const response = await api.post('/send-message', data);
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

// ==========================================
// Evolution API Inbox
// ==========================================

export const getEvolutionConversations = async (page: number = 1, limit: number = 20, search: string = '') => {
    try {
        const response = await api.get('/evolution/inbox/conversations', { params: { page, limit, search } });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const getEvolutionMessages = async (conversationId: number, page: number = 1, limit: number = 20) => {
    try {
        const response = await api.get(`/evolution/inbox/conversations/${conversationId}/messages`, { params: { page, limit } });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export const sendEvolutionMessage = async (conversationId: number, message: string) => {
    try {
        const response = await api.post('/evolution/inbox/messages/send', {
            conversation_id: conversationId,
            message,
        });
        return response.data;
    } catch (error) {
        handleApiError(error);
    }
};

export default api;
