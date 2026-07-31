import { describe, it, expect } from '@jest/globals';
import {
    getEventTypeBookingUrl, formatEventTypeSubtitle, formatAvailabilitySummary, WEB_APP_URL,
} from '../eventTypeFormat';
import { EventType, EventTypeScheduling } from '../api';

const baseEventType: EventType = {
    id: 42,
    title: 'Discovery Call',
    duration: 30,
    active: true,
};

describe('getEventTypeBookingUrl', () => {
    it('uses the slug when present, falling back to id otherwise', () => {
        expect(getEventTypeBookingUrl({ ...baseEventType, slug: 'discovery-call' }, 'Jane Doe'))
            .toBe(`${WEB_APP_URL}/jane-doe/discovery-call`);
        expect(getEventTypeBookingUrl({ ...baseEventType, slug: undefined }, 'Jane Doe'))
            .toBe(`${WEB_APP_URL}/jane-doe/42`);
    });

    it('omits the username segment when no owner name is given', () => {
        expect(getEventTypeBookingUrl({ ...baseEventType, slug: 'discovery-call' }))
            .toBe(`${WEB_APP_URL}/discovery-call`);
    });

    it('slugifies the owner name (lowercase, spaces to hyphens)', () => {
        expect(getEventTypeBookingUrl({ ...baseEventType, slug: 'call' }, '  John   Q Public  '))
            .toBe(`${WEB_APP_URL}/john-q-public/call`);
    });
});

describe('formatEventTypeSubtitle', () => {
    it('labels one-on-one vs group events', () => {
        expect(formatEventTypeSubtitle({ ...baseEventType, type: 'one_on_one', duration: 30 })).toBe('One-on-one · 30 mins');
        expect(formatEventTypeSubtitle({ ...baseEventType, type: 'group', duration: 45 })).toBe('Group · 45 mins');
    });
});

describe('formatAvailabilitySummary', () => {
    const weekdaySlots: EventTypeScheduling = {
        bufferBefore: 0, bufferAfter: 0, minimumNotice: 24, dailyLimit: 0, weeklyLimit: 0,
        dateRange: 60, timezone: 'UTC',
        timeSlots: [{ id: 't1', startTime: '09:00', endTime: '17:00', daysOfWeek: [1, 2, 3, 4, 5] }],
    };

    it('reports no availability when there are no weekly slots and no overrides', () => {
        expect(formatAvailabilitySummary({ ...weekdaySlots, timeSlots: [] })).toBe('No availability set');
    });

    it('reports custom-dates-only when there are no weekly slots but overrides exist', () => {
        const scheduling = {
            ...weekdaySlots,
            timeSlots: [],
            specificDates: [{ id: 'o1', date: '2026-08-01', startTime: '10:00', endTime: '11:00' }],
        };
        expect(formatAvailabilitySummary(scheduling)).toBe('Custom dates only (+1 date override)');
    });

    it('recognizes a plain Mon-Fri weekday pattern', () => {
        expect(formatAvailabilitySummary(weekdaySlots)).toBe('Weekdays, 9 AM - 5 PM');
    });

    it('recognizes every day of the week', () => {
        const everyday: EventTypeScheduling = {
            ...weekdaySlots,
            timeSlots: [{ id: 't1', startTime: '09:00', endTime: '17:00', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }],
        };
        expect(formatAvailabilitySummary(everyday)).toBe('Every day, 9 AM - 5 PM');
    });

    it('lists out a custom subset of days by name', () => {
        const tuesThurs: EventTypeScheduling = {
            ...weekdaySlots,
            timeSlots: [{ id: 't1', startTime: '13:30', endTime: '15:00', daysOfWeek: [2, 4] }],
        };
        expect(formatAvailabilitySummary(tuesThurs)).toBe('Tue, Thu, 1:30 PM - 3 PM');
    });

    it('falls back to "Custom hours" when different days have different time ranges', () => {
        const mixed: EventTypeScheduling = {
            ...weekdaySlots,
            timeSlots: [
                { id: 't1', startTime: '09:00', endTime: '12:00', daysOfWeek: [1] },
                { id: 't2', startTime: '14:00', endTime: '17:00', daysOfWeek: [2] },
            ],
        };
        expect(formatAvailabilitySummary(mixed)).toBe('Custom hours');
    });

    it('appends a date-override count suffix, pluralized, to any of the above', () => {
        const withOverrides = {
            ...weekdaySlots,
            specificDates: [
                { id: 'o1', date: '2026-08-01', startTime: '10:00', endTime: '11:00' },
                { id: 'o2', date: '2026-08-02', startTime: '10:00', endTime: '11:00' },
            ],
        };
        expect(formatAvailabilitySummary(withOverrides)).toBe('Weekdays, 9 AM - 5 PM (+2 date overrides)');
    });

    it('counts overrides by distinct date, not by range entry', () => {
        const twoRangesSameDate = {
            ...weekdaySlots,
            specificDates: [
                { id: 'o1', date: '2026-08-01', startTime: '10:00', endTime: '11:00' },
                { id: 'o2', date: '2026-08-01', startTime: '14:00', endTime: '15:00' },
            ],
        };
        expect(formatAvailabilitySummary(twoRangesSameDate)).toBe('Weekdays, 9 AM - 5 PM (+1 date override)');
    });
});
