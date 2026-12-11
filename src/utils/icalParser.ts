export interface CalendarEvent {
  uid: string;
  start: string; // YYYY-MM-DD (check-in day)
  end: string;   // YYYY-MM-DD (check-out day)
  summary: string;
  description?: string;
}

export interface IcalSyncResult {
  success: boolean;
  events: CalendarEvent[];
  blockedDates: string[]; // List of YYYY-MM-DD that are booked nights
  totalBlockedNights: number;
  lastSync: string; // ISO string
  error?: string;
}

/**
 * Format Date object to YYYY-MM-DD (using UTC to prevent timezone shifts)
 */
export function formatToDateStr(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Add days to YYYY-MM-DD string
 */
export function addDays(dateStr: string, days: number): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return formatToDateStr(date);
}

/**
 * Parses raw iCalendar (ICS) text into events and blocked date strings
 */
export function parseIcalString(icsText: string): { events: CalendarEvent[]; blockedDates: string[] } {
  const events: CalendarEvent[] = [];
  const blockedDatesSet = new Set<string>();

  if (!icsText || typeof icsText !== 'string') {
    return { events, blockedDates: [] };
  }

  // Normalize newlines and unfold folded lines (RFC 5545)
  const cleanIcs = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = cleanIcs.split(/\r\n|\n|\r/);

  let inEvent = false;
  let currentEvent: Partial<CalendarEvent> & { cancelled?: boolean } = {};

  const parseDateValue = (val: string): string => {
    // Format could be: 20260824 or 20260824T120000Z or VALUE=DATE:20260824
    const cleanVal = val.replace(/^.*:/, '').trim();
    if (cleanVal.length >= 8) {
      const y = cleanVal.substring(0, 4);
      const m = cleanVal.substring(4, 6);
      const d = cleanVal.substring(6, 8);
      return `${y}-${m}-${d}`;
    }
    return '';
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      inEvent = true;
      currentEvent = {};
    } else if (trimmed === 'END:VEVENT') {
      inEvent = false;
      // İptal edilmiş rezervasyonlar takvimi bloklamaz
      if (currentEvent.cancelled) continue;
      if (currentEvent.start && currentEvent.end) {
        const eventItem: CalendarEvent = {
          uid: currentEvent.uid || `event-${events.length}`,
          start: currentEvent.start,
          end: currentEvent.end,
          summary: currentEvent.summary || 'Reserved',
          description: currentEvent.description,
        };
        events.push(eventItem);

        // In iCal, DTEND is exclusive (checkout day). Booked nights are start <= date < end
        let cur = eventItem.start;
        while (cur < eventItem.end) {
          blockedDatesSet.add(cur);
          cur = addDays(cur, 1);
        }
      }
    } else if (inEvent) {
      if (trimmed.startsWith('DTSTART')) {
        currentEvent.start = parseDateValue(trimmed);
      } else if (trimmed.startsWith('DTEND')) {
        currentEvent.end = parseDateValue(trimmed);
      } else if (trimmed.startsWith('SUMMARY:')) {
        currentEvent.summary = trimmed.substring(8).trim();
      } else if (trimmed.startsWith('UID:')) {
        currentEvent.uid = trimmed.substring(4).trim();
      } else if (trimmed.startsWith('DESCRIPTION:')) {
        currentEvent.description = trimmed.substring(12).trim();
      } else if (/^STATUS(;[^:]*)?:\s*CANCELLED\s*$/i.test(trimmed)) {
        currentEvent.cancelled = true;
      }
    }
  }

  const blockedDates = Array.from(blockedDatesSet).sort();
  return { events, blockedDates };
}

/** Takvim kaynakları — gerçek iCal linkleri SADECE sunucudaki ical-config.php içindedir. */
export type CalendarSource = 'airbnb' | 'booking';

export const DEFAULT_CALENDAR_SOURCES: CalendarSource[] = ['airbnb', 'booking'];

/**
 * Fetches multiple iCal sources (e.g. Airbnb + Booking.com) in parallel and merges
 * their blocked dates and events into a single result. A date is considered blocked
 * if ANY of the sources reports it as blocked — this prevents double-bookings across
 * platforms. If a source fails, the others still count; if all fail, `success: false`
 * is returned so the UI can warn the guest instead of showing stale data.
 *
 * Güvenlik: İstemci artık hiçbir iCal linki bilmez; proxy'ye sadece villa kimliği ve
 * kaynak adı gönderilir (`/ical-proxy.php?villa=villa-lux&source=airbnb`).
 */
export async function fetchMergedCalendars(
  villaId: string = 'villa-lux',
  sources: CalendarSource[] = DEFAULT_CALENDAR_SOURCES,
): Promise<IcalSyncResult> {
  const nowIso = new Date().toISOString();
  const results = await Promise.all(sources.map((s) => fetchCalendarSource(villaId, s)));

  const blockedSet = new Set<string>();
  const mergedEvents: CalendarEvent[] = [];
  let anySuccess = false;

  for (const r of results) {
    if (r.success) {
      anySuccess = true;
      r.blockedDates.forEach((d) => blockedSet.add(d));
      mergedEvents.push(...r.events);
    }
  }

  if (!anySuccess) {
    // Hiçbir kaynağa ulaşılamadı. Eskiden burada gömülü (eskimiş) bir takvim dönüyordu;
    // bu, dolu günleri müsait gösterebildiği için kaldırıldı. Artık başarısızlık açıkça
    // bildiriliyor ve takvim bileşeni misafire uyarı gösteriyor.
    return {
      success: false,
      events: [],
      blockedDates: [],
      totalBlockedNights: 0,
      lastSync: nowIso,
      error: 'all_sources_failed',
    };
  }

  const blockedDates = Array.from(blockedSet).sort();

  return {
    success: true,
    events: mergedEvents,
    blockedDates,
    totalBlockedNights: blockedDates.length,
    lastSync: nowIso,
  };
}

/**
 * Tek bir takvim kaynağını sunucu tarafındaki PHP proxy üzerinden çeker ve ayrıştırır.
 * Başarısız olursa `success: false` döner.
 */
export async function fetchCalendarSource(villaId: string, source: CalendarSource): Promise<IcalSyncResult> {
  const nowIso = new Date().toISOString();
  try {
    const params = new URLSearchParams({ villa: villaId, source });
    const res = await fetch(`/ical-proxy.php?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      if (text.includes('BEGIN:VCALENDAR')) {
        const parsed = parseIcalString(text);
        return {
          success: true,
          events: parsed.events,
          blockedDates: parsed.blockedDates,
          totalBlockedNights: parsed.blockedDates.length,
          lastSync: nowIso,
        };
      }
    }
  } catch (err) {
    console.warn(`iCal proxy fetch failed (${source})`, err);
  }

  return { success: false, events: [], blockedDates: [], totalBlockedNights: 0, lastSync: nowIso, error: 'fetch_failed' };
}

/**
 * Get today's date in YYYY-MM-DD format
 */
export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Check if a date string is strictly in the past (before today)
 */
export function isDatePast(dateStr: string): boolean {
  if (!dateStr) return false;
  const today = getTodayDateStr();
  return dateStr < today;
}

/**
 * Check if a date string is in blocked list or in the past
 */
export function isDateBlocked(dateStr: string, blockedDates: string[], includePast = true): boolean {
  if (!dateStr) return false;
  if (includePast && isDatePast(dateStr)) return true;
  return blockedDates.includes(dateStr);
}

/**
 * Check if any date in [checkIn, checkOut) is blocked or past
 */
export function isRangeBlocked(checkIn: string, checkOut: string, blockedDates: string[], includePast = true): boolean {
  if (!checkIn || !checkOut || checkIn >= checkOut) return false;
  let cur = checkIn;
  while (cur < checkOut) {
    if (isDateBlocked(cur, blockedDates, includePast)) {
      return true;
    }
    cur = addDays(cur, 1);
  }
  return false;
}
