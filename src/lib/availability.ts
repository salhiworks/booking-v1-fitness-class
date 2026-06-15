import { format } from "date-fns";
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "./types";

/**
 * Build a Date by combining a YYYY-MM-DD date and an HH:mm[:ss] time
 * in local time (avoids timezone surprises).
 */
export function combineDateAndTime(dateISO: string, timeStr: string): Date {
  const [y, m, d] = dateISO.split("-").map((v) => parseInt(v, 10));
  const [hh, mm, ss] = timeStr.split(":").map((v) => parseInt(v, 10));
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, ss || 0, 0);
}

export function formatDateISO(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function formatTimeDB(d: Date): string {
  return format(d, "HH:mm:ss");
}

export function formatTimeLabel(d: Date): string {
  return format(d, "h:mm a");
}

/**
 * Generate available time slots for a particular date, service, business hours,
 * settings, blocked dates, and existing appointments. Returns empty list when
 * unavailable (blocked, closed, etc).
 */
export function generateTimeSlots(args: {
  date: Date;
  service: Service;
  hours: BusinessHour[];
  settings: BusinessSettings | null;
  blocked: BlockedDate[];
  appointments: Appointment[];
}): TimeSlot[] {
  const { date, service, hours, settings, blocked, appointments } = args;
  if (!service) return [];

  const dateISO = formatDateISO(date);

  // Blocked date?
  if (blocked.some((b) => b.blocked_date === dateISO)) return [];

  // Day-of-week business hours
  const weekday = date.getDay();
  const dayHours = hours.find((h) => h.weekday === weekday);
  if (!dayHours || !dayHours.is_open) return [];

  const dayOpen = combineDateAndTime(dateISO, dayHours.start_time);
  const dayClose = combineDateAndTime(dateISO, dayHours.end_time);

  const slotInterval = settings?.slot_interval_minutes ?? 30;
  const noticeHours = settings?.booking_notice_hours ?? 2;
  const duration = service.duration_minutes;

  const earliest = new Date(Date.now() + noticeHours * 60 * 60 * 1000);

  const intervalMs = slotInterval * 60 * 1000;
  const durationMs = duration * 60 * 1000;

  const activeAppts = appointments.filter(
    (a) => a.appointment_date === dateISO && a.status !== "cancelled"
  );
  const apptRanges = activeAppts.map((a) => {
    return {
      start: combineDateAndTime(a.appointment_date, a.start_time),
      end: combineDateAndTime(a.appointment_date, a.end_time),
    };
  });

  const out: TimeSlot[] = [];
  for (
    let t = dayOpen.getTime();
    t + durationMs <= dayClose.getTime();
    t += intervalMs
  ) {
    const start = new Date(t);
    const end = new Date(t + durationMs);

    if (start < earliest) continue;

    const overlaps = apptRanges.some(
      (r) => start < r.end && end > r.start
    );
    if (overlaps) continue;

    out.push({
      start,
      end,
      label: formatTimeLabel(start),
    });
  }
  return out;
}

export function isDateSelectable(args: {
  date: Date;
  hours: BusinessHour[];
  blocked: BlockedDate[];
}): boolean {
  const { date, hours, blocked } = args;
  const dateISO = formatDateISO(date);
  if (blocked.some((b) => b.blocked_date === dateISO)) return false;
  const dayHours = hours.find((h) => h.weekday === date.getDay());
  return !!(dayHours && dayHours.is_open);
}

export const WEEKDAYS: { value: number; short: string; long: string }[] = [
  { value: 0, short: "Sun", long: "Sunday" },
  { value: 1, short: "Mon", long: "Monday" },
  { value: 2, short: "Tue", long: "Tuesday" },
  { value: 3, short: "Wed", long: "Wednesday" },
  { value: 4, short: "Thu", long: "Thursday" },
  { value: 5, short: "Fri", long: "Friday" },
  { value: 6, short: "Sat", long: "Saturday" },
];
