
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
        stage?: string;
        status?: string;
        notes?: string;
    };
    questionnaire?: Array<{
        question: string;
        answer: string;
    }>;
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


export interface CreateMeetingDto {
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    location?: string;
    lead_id?: number;
}
