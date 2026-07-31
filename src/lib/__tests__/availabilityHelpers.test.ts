import { describe, it, expect } from '@jest/globals';
import { getSelectedDays, isSameHoursMode } from '../availabilityHelpers';
import { EventTypeScheduling } from '../api';

const scheduling = (timeSlots: EventTypeScheduling['timeSlots']): EventTypeScheduling => ({
    bufferBefore: 0, bufferAfter: 0, minimumNotice: 24, dailyLimit: 0, weeklyLimit: 0,
    dateRange: 60, timezone: 'UTC', timeSlots,
});

describe('getSelectedDays', () => {
    it('returns an empty array when there are no time slots', () => {
        expect(getSelectedDays(scheduling([]))).toEqual([]);
    });

    it('unions days across multiple time ranges without duplicates', () => {
        const s = scheduling([
            { id: 't1', startTime: '09:00', endTime: '12:00', daysOfWeek: [1, 3] },
            { id: 't2', startTime: '14:00', endTime: '17:00', daysOfWeek: [3, 5] },
        ]);
        expect(getSelectedDays(s)).toEqual([1, 3, 5]);
    });

    it('sorts the result', () => {
        const s = scheduling([{ id: 't1', startTime: '09:00', endTime: '17:00', daysOfWeek: [5, 1, 3] }]);
        expect(getSelectedDays(s)).toEqual([1, 3, 5]);
    });
});

describe('isSameHoursMode', () => {
    it('is true when there are no selected days (nothing to disagree on)', () => {
        expect(isSameHoursMode(scheduling([]))).toBe(true);
    });

    it('is true when a single range covers every selected day', () => {
        const s = scheduling([{ id: 't1', startTime: '09:00', endTime: '17:00', daysOfWeek: [1, 2, 3, 4, 5] }]);
        expect(isSameHoursMode(s)).toBe(true);
    });

    it('is true when multiple ranges on the same day all carry the full day set (e.g. lunch-split hours)', () => {
        const s = scheduling([
            { id: 't1', startTime: '09:00', endTime: '12:00', daysOfWeek: [1, 2] },
            { id: 't2', startTime: '13:00', endTime: '17:00', daysOfWeek: [1, 2] },
        ]);
        expect(isSameHoursMode(s)).toBe(true);
    });

    it('is false when different days have different hours', () => {
        const s = scheduling([
            { id: 't1', startTime: '09:00', endTime: '12:00', daysOfWeek: [1] },
            { id: 't2', startTime: '14:00', endTime: '17:00', daysOfWeek: [2] },
        ]);
        expect(isSameHoursMode(s)).toBe(false);
    });
});
