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
 * Format remaining time until a date as a compact string (e.g., "2d 5h", "3h 12m", "45m").
 * Returns expiredLabel if the date is in the past.
 */
export function formatTimeRemaining(timeoutAt: string, expiredLabel: string): string {
    const now = new Date();
    const timeout = new Date(timeoutAt);
    const diffMs = timeout.getTime() - now.getTime();

    if (diffMs <= 0) return expiredLabel;

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays > 0) {
        return `${diffDays}d ${diffHours}h`;
    }
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (diffHours > 0) {
        return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
}
