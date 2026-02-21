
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
        email?: string;
        stage?: string;
        status?: string;
        notes?: string;
    };
    questionnaire?: Array<{
        question: string;
        answer: string;
    }>;
}


export interface CreateMeetingDto {
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    location?: string;
    lead_id?: number;
}
