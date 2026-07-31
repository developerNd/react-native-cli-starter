import { describe, it, expect } from '@jest/globals';
import { formatTime12h } from '../TimePickerSheet';

describe('formatTime12h', () => {
    it('formats a plain morning time', () => {
        expect(formatTime12h('09:00')).toBe('9:00 AM');
    });

    it('formats a plain afternoon time', () => {
        expect(formatTime12h('13:05')).toBe('1:05 PM');
    });

    it('formats midnight as 12 AM', () => {
        expect(formatTime12h('00:00')).toBe('12:00 AM');
    });

    it('formats noon as 12 PM', () => {
        expect(formatTime12h('12:00')).toBe('12:00 PM');
    });

    it('formats the last minute of the day', () => {
        expect(formatTime12h('23:59')).toBe('11:59 PM');
    });

    it('returns a placeholder for an empty/undefined value', () => {
        expect(formatTime12h(undefined)).toBe('--:--');
        expect(formatTime12h('')).toBe('--:--');
    });
});
