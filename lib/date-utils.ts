export function formatDate(dateString: string, yesterdayLabel: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const inputDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const timeStr = date.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (inputDate.getTime() === today.getTime()) {
    return timeStr;
  } else if (inputDate.getTime() === yesterday.getTime()) {
    return `${yesterdayLabel} ${timeStr}`;
  } else {
    return date.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
}
export interface TimeUnits {
  day: string;
  days: string;
  hour: string;
  hours: string;
  minute: string;
  minutes: string;
}
export function formatTimeRemaining(
  timeoutAt: string,
  expiredLabel: string,
  t: (key: string) => string,
): string {
  const units: TimeUnits = {
    day: t("common.day"),
    days: t("common.days"),
    hour: t("common.hour"),
    hours: t("common.hours"),
    minute: t("common.minute"),
    minutes: t("common.minutes"),
  };
  const now = new Date();
  const timeout = new Date(timeoutAt);
  const diffMs = timeout.getTime() - now.getTime();
  if (diffMs <= 0) return expiredLabel;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(
    (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  if (diffDays > 0) {
    const dayLabel = diffDays === 1 ? units.day : units.days;
    const parts = [`${diffDays} ${dayLabel}`];
    if (diffHours > 0) {
      const hourLabel = diffHours === 1 ? units.hour : units.hours;
      parts.push(`${diffHours} ${hourLabel}`);
    }
    return parts.join(" ");
  }
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (diffHours > 0) {
    const hourLabel = diffHours === 1 ? units.hour : units.hours;
    const parts = [`${diffHours} ${hourLabel}`];
    if (diffMinutes > 0) {
      const minLabel = diffMinutes === 1 ? units.minute : units.minutes;
      parts.push(`${diffMinutes} ${minLabel}`);
    }
    return parts.join(" ");
  }
  const minLabel = diffMinutes === 1 ? units.minute : units.minutes;
  return `${diffMinutes} ${minLabel}`;
}
export function formatTimeRemainingShort(
  timeoutAt: string,
  expiredLabel: string,
): string {
  const now = new Date();
  const timeout = new Date(timeoutAt);
  const diffMs = timeout.getTime() - now.getTime();
  if (diffMs <= 0) return expiredLabel;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return expiredLabel;
}
export function formatShortDate(dateString: string): string {
  const d = new Date(dateString);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}/${dd}`;
}
