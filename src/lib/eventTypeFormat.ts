import { EventType, EventTypeScheduling } from './api';

export const WEB_APP_URL = 'https://app.leadbajaar.com';

export const getEventTypeBookingUrl = (eventType: EventType, ownerName?: string) => {
    const identifier = eventType.slug || eventType.id;
    const username = (ownerName || '').toLowerCase().trim().replace(/\s+/g, '-');
    if (!username) return `${WEB_APP_URL}/${identifier}`;
    return `${WEB_APP_URL}/${username}/${identifier}`;
};

export const formatEventTypeSubtitle = (eventType: EventType) => {
    const typeLabel = eventType.type === 'group' ? 'Group' : 'One-on-one';
    return `${typeLabel} · ${eventType.duration} mins`;
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatHour = (t?: string) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    if (Number.isNaN(h)) return t;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return m ? `${h12}:${String(m).padStart(2, '0')} ${period}` : `${h12} ${period}`;
};

export const formatAvailabilitySummary = (scheduling?: EventTypeScheduling): string => {
    const slots = scheduling?.timeSlots || [];
    const overrideCount = new Set((scheduling?.specificDates || []).map(o => o.date)).size;
    const overrideSuffix = overrideCount > 0 ? ` (+${overrideCount} date override${overrideCount > 1 ? 's' : ''})` : '';

    if (slots.length === 0) {
        return overrideCount > 0 ? `Custom dates only${overrideSuffix}` : 'No availability set';
    }

    const byTime: Record<string, number[]> = {};
    slots.forEach(s => {
        const key = `${s.startTime}-${s.endTime}`;
        byTime[key] = byTime[key] || [];
        (s.daysOfWeek || []).forEach(d => byTime[key].push(d));
    });

    const keys = Object.keys(byTime);
    if (keys.length !== 1) return `Custom hours${overrideSuffix}`;

    const days = [...new Set(byTime[keys[0]])].sort();
    const [start, end] = keys[0].split('-');
    const isWeekdays = days.length === 5 && [1, 2, 3, 4, 5].every(d => days.includes(d));
    const isEveryday = days.length === 7;
    const dayLabel = isWeekdays ? 'Weekdays' : isEveryday ? 'Every day' : days.map(d => DAY_LABELS[d]).join(', ');

    return `${dayLabel}, ${formatHour(start)} - ${formatHour(end)}${overrideSuffix}`;
};
