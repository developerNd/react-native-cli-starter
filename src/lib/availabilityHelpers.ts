import { EventTypeScheduling } from './api';

/** The union of every day-of-week that has at least one weekly time range. */
export const getSelectedDays = (scheduling: EventTypeScheduling): number[] => {
    const set = new Set<number>();
    (scheduling.timeSlots || []).forEach(s => s.daysOfWeek.forEach(d => set.add(d)));
    return [...set].sort();
};

/** True when every selected day shares the exact same set of time ranges (the "same hours for all days" toggle). */
export const isSameHoursMode = (scheduling: EventTypeScheduling): boolean => {
    const days = getSelectedDays(scheduling);
    if (days.length === 0) return true;
    return (scheduling.timeSlots || []).every(s => s.daysOfWeek.length === days.length && days.every(d => s.daysOfWeek.includes(d)));
};
