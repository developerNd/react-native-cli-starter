export interface MeetingActionVisibility {
    isCancelled: boolean;
    isPast?: boolean;
    hasPhone: boolean;
    hasMeetingLink: boolean;
}

export type MeetingActionKey = 'details' | 'join' | 'call' | 'whatsapp' | 'reassign' | 'reschedule' | 'cancel';

/**
 * Which quick-action items should show up for a given meeting. "View Details" is
 * always available; Join/Reassign/Reschedule/Cancel only make sense for a meeting
 * that hasn't already happened and isn't cancelled; Call/WhatsApp only need a phone
 * number on file.
 */
export const getVisibleMeetingActions = ({
    isCancelled, isPast = false, hasPhone, hasMeetingLink,
}: MeetingActionVisibility): MeetingActionKey[] => {
    const keys: MeetingActionKey[] = ['details'];

    if (hasMeetingLink && !isCancelled && !isPast) keys.push('join');
    if (hasPhone) keys.push('call', 'whatsapp');
    if (!isCancelled && !isPast) keys.push('reassign', 'reschedule', 'cancel');

    return keys;
};
