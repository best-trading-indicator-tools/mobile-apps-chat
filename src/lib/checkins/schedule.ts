import { DEFAULT_REVIEW_MENTOR, type AppMemory } from "../app-memory";

export const CHECKIN_STAGES = ["midpoint", "review", "overdue"] as const;
export type CheckinStage = (typeof CHECKIN_STAGES)[number];
export type CheckinChannel = "email" | "push";
export type CheckinSettings = {
  emailEnabled: boolean;
  pushEnabled: boolean;
  timeZone: string;
  quietStart: number;
  quietEnd: number;
};
export const DEFAULT_CHECKIN_SETTINGS: CheckinSettings = {
  emailEnabled: false,
  pushEnabled: false,
  timeZone: "UTC",
  quietStart: 21,
  quietEnd: 9,
};
/** A midpoint nudge only helps when the test runs long enough to have a middle. */
export const MIDPOINT_MIN_DAYS = 4;
/** The review-date message stays due for this many days before the single overdue follow-up. */
export const REVIEW_WINDOW_DAYS = 3;
/** After this many days past the review date the mentors stop asking. */
export const OVERDUE_LAST_DAY = 10;
/** Rolling 24-hour cap per account and channel, across all tests. */
export const DAILY_CHANNEL_LIMIT = 2;
export const MAX_CHECKIN_MENTORS = 3;

export function validTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_+/-]{1,64}$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** Calendar date and hour in the user's time zone. */
export function localParts(now: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: validTimeZone(timeZone) ? timeZone : "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24 };
}

/** Quiet hours wrap midnight when start > end (default 21:00–09:00). Equal values mean no quiet hours. */
export function inQuietHours(hour: number, quietStart: number, quietEnd: number) {
  if (quietStart === quietEnd) return false;
  return quietStart < quietEnd
    ? hour >= quietStart && hour < quietEnd
    : hour >= quietStart || hour < quietEnd;
}

const DAY = 86_400_000;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
export function addDays(date: string, days: number) {
  return new Date(Date.parse(date + "T00:00:00Z") + days * DAY).toISOString().slice(0, 10);
}
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / DAY);
}

export function midpointDate(record: Pick<AppMemory, "confirmedAt" | "reviewOn">, timeZone: string) {
  if (!record.reviewOn || !isoDate.test(record.reviewOn)) return;
  const start = localParts(new Date(record.confirmedAt), timeZone).date;
  const span = daysBetween(start, record.reviewOn);
  if (span < MIDPOINT_MIN_DAYS) return;
  return addDays(start, Math.floor(span / 2));
}

/** Only open experiments with a review date are followed up. Completed, stopped or deleted tests never are. */
export function followable(record: AppMemory | undefined): record is AppMemory & { reviewOn: string } {
  return !!record && record.kind === "experiment" && ["planned", "running"].includes(record.status)
    && !!record.reviewOn && isoDate.test(record.reviewOn);
}

/** The single stage due today, or nothing. Windows never overlap, so one test yields at most one message per channel per stage. */
export function dueStage(record: AppMemory | undefined, today: string, timeZone: string): CheckinStage | undefined {
  if (!followable(record)) return;
  const late = daysBetween(record.reviewOn, today);
  if (late >= REVIEW_WINDOW_DAYS) return late <= OVERDUE_LAST_DAY ? "overdue" : undefined;
  if (late >= 0) return "review";
  // A test already marked running has started, so the midpoint question is still useful.
  const midpoint = midpointDate(record, timeZone);
  return midpoint && today >= midpoint ? "midpoint" : undefined;
}

export type CheckinPlan = { stage: CheckinStage; channels: CheckinChannel[]; today: string };
export function planCheckin(input: {
  record: AppMemory | undefined;
  settings: CheckinSettings;
  test: { email: boolean; push: boolean; optedOut: boolean };
  now: Date;
}): CheckinPlan | undefined {
  const { record, settings, test, now } = input;
  if (test.optedOut) return;
  const channels = ([
    test.email && settings.emailEnabled ? "email" : null,
    test.push && settings.pushEnabled ? "push" : null,
  ] as const).filter((c): c is CheckinChannel => !!c);
  if (!channels.length) return;
  const { date, hour } = localParts(now, settings.timeZone);
  if (inQuietHours(hour, settings.quietStart, settings.quietEnd)) return;
  const stage = dueStage(record, date, settings.timeZone);
  return stage ? { stage, channels, today: date } : undefined;
}

/** Mentors of the chat where the test was tracked: the reply's author first, then the chat host and team. */
export function checkinMentors(record: Pick<AppMemory, "mentorSlug" | "replyOrigin">, team: string[] = [], fallback = DEFAULT_REVIEW_MENTOR) {
  const slugs = [record.mentorSlug, record.replyOrigin?.hostSlug, ...team]
    .filter((slug): slug is string => typeof slug === "string" && /^[a-z0-9-]{1,100}$/.test(slug));
  const unique = [...new Set(slugs)].slice(0, MAX_CHECKIN_MENTORS);
  return unique.length ? unique : [fallback];
}
