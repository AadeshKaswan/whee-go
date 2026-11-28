/**
 * Strict Asia/Kolkata (IST, UTC+05:30) date & time utilities.
 * Guarantees consistent IST display across all browsers regardless of OS timezone.
 */

export const IST_TIMEZONE = 'Asia/Kolkata';
const IST_OFFSET_MINUTES = 330; // +05:30

export function formatISTDate(isoUtc: string | Date): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatISTTime(isoUtc: string | Date): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  if (Number.isNaN(date.getTime())) return 'Invalid Time';
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)} IST`;
}

export function formatISTDateTime(isoUtc: string | Date): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  if (Number.isNaN(date.getTime())) return 'Invalid DateTime';
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)} IST`;
}

export function formatISTFullBanner(now: Date = new Date()): string {
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now)} · IST`;
}

/**
 * Returns YYYY-MM-DD in IST for date inputs and filtering.
 */
export function getISTDateString(isoUtc: string | Date = new Date()): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Returns HH:mm in 24-hour IST for time inputs.
 */
export function getISTTimeString(isoUtc: string | Date = new Date()): string {
  const date = typeof isoUtc === 'string' ? new Date(isoUtc) : isoUtc;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '09';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return `${hour}:${minute}`;
}

/**
 * Converts a YYYY-MM-DD and HH:mm input (interpreted strictly as Asia/Kolkata IST)
 * into a UTC ISO string suitable for PostgreSQL TIMESTAMPTZ storage.
 */
export function istInputsToUtcIso(dateStr: string, timeStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  if ([year, month, day, hour, minute].some((n) => Number.isNaN(n))) {
    throw new Error('Invalid IST date or time format');
  }
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0, 0) - IST_OFFSET_MINUTES * 60_000;
  return new Date(utcMs).toISOString();
}

export interface CountdownBreakdown {
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  progressPercent: number;
  formatted: string;
}

/**
 * Computes remaining countdown until confirmationDeadlineUtc.
 * Progress percent represents remaining time vs total duration window.
 */
export function getCountdownBreakdown(
  confirmationDeadlineUtc: string,
  createdAtUtc?: string,
  nowMs: number = Date.now()
): CountdownBreakdown {
  const deadlineMs = new Date(confirmationDeadlineUtc).getTime();
  const remainingMs = Math.max(0, deadlineMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const isExpired = remainingMs <= 0;

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let progressPercent = 0;
  if (!isExpired) {
    const startMs = createdAtUtc ? new Date(createdAtUtc).getTime() : deadlineMs - 30 * 60_000;
    const totalWindow = Math.max(60_000, deadlineMs - startMs);
    progressPercent = Math.min(100, Math.max(4, Math.round((remainingMs / totalWindow) * 100)));
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  const formatted = isExpired
    ? 'Expired'
    : hours > 0
      ? `${hours}h ${pad(minutes)}m ${pad(seconds)}s`
      : `${pad(minutes)}m ${pad(seconds)}s`;

  return {
    totalSeconds,
    hours,
    minutes,
    seconds,
    isExpired,
    progressPercent,
    formatted,
  };
}
