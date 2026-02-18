import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';

// For physical devices, use your machine's IP address instead of localhost
const API_BASE_URL = 'http://192.168.150.102:8000/api';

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

const handleApiError = (error: any) => {
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<any>;
        if (axiosError.response?.status === 422) {
            const messages = Object.values(axiosError.response.data.errors || {})
                .flat()
                .join('\n');
            throw new Error(messages || axiosError.response.data.message || 'Validation error');
        }
        throw new Error(axiosError.response?.data?.message || 'An error occurred');
    }
    throw error;
};

export interface User {
    id: string;
    name: string;
    email: string;
}

export interface Lead {
    id: number;
    name: string;
    email: string;
    phone: string;
    company?: string;
    title?: string;
    stage: string;
    status: 'Hot' | 'Warm' | 'Cold' | 'New' | 'Qualified' | 'Contacted' | 'Nurturing';
    source: string;
    assigned_to?: string;
    last_contact?: string;
    created_at: string;
    updated_at: string;
    initials?: string;
    color?: string;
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
        const response = await api.post('/login', { email, password });
        const token = response.data.token || response.data.access_token;
        if (token) {
            await AsyncStorage.setItem('token', token);
        }
        return response.data;
    } catch (error) {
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



export default api;
