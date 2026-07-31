import { describe, it, expect } from '@jest/globals';
import { getVisibleMeetingActions } from '../meetingActions';

describe('getVisibleMeetingActions', () => {
    it('always includes View Details, even with nothing else available', () => {
        expect(getVisibleMeetingActions({ isCancelled: false, hasPhone: false, hasMeetingLink: false }))
            .toEqual(['details', 'reassign', 'reschedule', 'cancel']);
    });

    it('shows only View Details for a cancelled meeting with no phone/link', () => {
        expect(getVisibleMeetingActions({ isCancelled: true, hasPhone: false, hasMeetingLink: false }))
            .toEqual(['details']);
    });

    it('shows the full set for an upcoming, active meeting with a phone and a link', () => {
        expect(getVisibleMeetingActions({ isCancelled: false, hasPhone: true, hasMeetingLink: true }))
            .toEqual(['details', 'join', 'call', 'whatsapp', 'reassign', 'reschedule', 'cancel']);
    });

    it('hides Call/WhatsApp when there is no phone number on file', () => {
        const keys = getVisibleMeetingActions({ isCancelled: false, hasPhone: false, hasMeetingLink: true });
        expect(keys).not.toContain('call');
        expect(keys).not.toContain('whatsapp');
    });

    it('hides Join/Reassign/Reschedule/Cancel for a cancelled meeting', () => {
        const keys = getVisibleMeetingActions({ isCancelled: true, hasPhone: true, hasMeetingLink: true });
        expect(keys).toEqual(['details', 'call', 'whatsapp']);
    });

    it('hides Join/Reassign/Reschedule/Cancel for a meeting that has already happened', () => {
        const keys = getVisibleMeetingActions({ isCancelled: false, isPast: true, hasPhone: true, hasMeetingLink: true });
        expect(keys).toEqual(['details', 'call', 'whatsapp']);
    });

    it('still allows Call/WhatsApp on a past meeting (contacting the lead is still useful)', () => {
        const keys = getVisibleMeetingActions({ isCancelled: false, isPast: true, hasPhone: true, hasMeetingLink: false });
        expect(keys).toContain('call');
        expect(keys).toContain('whatsapp');
    });

    it('never shows Join when there is no meeting link, regardless of other state', () => {
        const keys = getVisibleMeetingActions({ isCancelled: false, isPast: false, hasPhone: true, hasMeetingLink: false });
        expect(keys).not.toContain('join');
    });
});
