/**
 * Shared date formatting utilities.
 */

/**
 * Format a date string for display in list/detail views.
 * Shows time-only for today, "Yesterday HH:MM" for yesterday,
 * and DD/MM/YYYY for older dates.
 */
export function formatDate(dateString: string, yesterdayLabel: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const inputDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const timeStr = date.toLocaleString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
    });

    if (inputDate.getTime() === today.getTime()) {
        return timeStr;
    } else if (inputDate.getTime() === yesterday.getTime()) {
        return `${yesterdayLabel} ${timeStr}`;
    } else {
        return date.toLocaleDateString(undefined, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }
}

/**
 * Localized unit labels for time formatting.
 */
export interface TimeUnits {
    day: string;
    days: string;
    hour: string;
    hours: string;
    minute: string;
    minutes: string;
}

/**
 * Format remaining time until a date as a localized string (e.g., "2 days 5 hours", "3 saat 12 dakika").
 * Resolves time unit labels from the translation function directly.
 * Returns expiredLabel if the date is in the past.
 */
export function formatTimeRemaining(timeoutAt: string, expiredLabel: string, t: (key: string) => string): string {
    const units: TimeUnits = {
        day: t('common.day'),
        days: t('common.days'),
        hour: t('common.hour'),
        hours: t('common.hours'),
        minute: t('common.minute'),
        minutes: t('common.minutes'),
    };
    const now = new Date();
    const timeout = new Date(timeoutAt);
    const diffMs = timeout.getTime() - now.getTime();

    if (diffMs <= 0) return expiredLabel;

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays > 0) {
        const dayLabel = diffDays === 1 ? units.day : units.days;
        const parts = [`${diffDays} ${dayLabel}`];
        if (diffHours > 0) {
            const hourLabel = diffHours === 1 ? units.hour : units.hours;
            parts.push(`${diffHours} ${hourLabel}`);
        }
        return parts.join(' ');
    }
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (diffHours > 0) {
        const hourLabel = diffHours === 1 ? units.hour : units.hours;
        const parts = [`${diffHours} ${hourLabel}`];
        if (diffMinutes > 0) {
            const minLabel = diffMinutes === 1 ? units.minute : units.minutes;
            parts.push(`${diffMinutes} ${minLabel}`);
        }
        return parts.join(' ');
    }
    const minLabel = diffMinutes === 1 ? units.minute : units.minutes;
    return `${diffMinutes} ${minLabel}`;
}
