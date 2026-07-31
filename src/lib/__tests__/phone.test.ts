import { describe, it, expect } from '@jest/globals';
import { toCallablePhone } from '../phone';

describe('toCallablePhone', () => {
    it('prefixes a bare 10-digit number with +91', () => {
        expect(toCallablePhone('9876543210')).toBe('+919876543210');
    });

    it('strips a leading trunk 0 before prefixing', () => {
        expect(toCallablePhone('09876543210')).toBe('+919876543210');
    });

    it('does not duplicate 91 when the number already carries the country code without a +', () => {
        expect(toCallablePhone('919876543210')).toBe('+919876543210');
    });

    it('leaves an already-international number untouched', () => {
        expect(toCallablePhone('+919876543210')).toBe('+919876543210');
        expect(toCallablePhone('+1 415 555 0132')).toBe('+1 415 555 0132');
    });

    it('strips formatting characters before prefixing', () => {
        expect(toCallablePhone('98765-43210')).toBe('+919876543210');
        expect(toCallablePhone('(987) 654-3210')).toBe('+919876543210');
    });

    it('trims surrounding whitespace', () => {
        expect(toCallablePhone('  9876543210  ')).toBe('+919876543210');
    });
});
