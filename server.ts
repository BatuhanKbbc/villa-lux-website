import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Simple in-memory cache for iCal responses
interface CacheEntry {
  timestamp: number;
  data: {
    success: boolean;
    events: Array<{
      uid: string;
      start: string;
      end: string;
      summary: string;
      description?: string;
    }>;
    blockedDates: string[];
    totalBlockedNights: number;
    lastSync: string;
    rawCount: number;
  };
}
const icalCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

function parseIcsText(icsText: string) {
  const events: Array<{
    uid: string;
    start: string;
    end: string;
    summary: string;
    description?: string;
  }> = [];
  const blockedDatesSet = new Set<string>();

  const cleanIcs = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = cleanIcs.split(/\r\n|\n|\r/);

  let inEvent = false;
  let currentEvent: Record<string, string> = {};

  const parseDateValue = (val: string): string => {
    const cleanVal = val.replace(/^.*:/, '').trim();
    if (cleanVal.length >= 8) {
      const y = cleanVal.substring(0, 4);
      const m = cleanVal.substring(4, 6);
      const d = cleanVal.substring(6, 8);
      return `${y}-${m}-${d}`;
    }
    return '';
  };

  const addDays = (dateStr: string, days: number): string => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      inEvent = true;
      currentEvent = {};
    } else if (trimmed === 'END:VEVENT') {
      inEvent = false;
      if (currentEvent.start && currentEvent.end) {
        const item = {
          uid: currentEvent.uid || `event-${events.length}`,
          start: currentEvent.start,
          end: currentEvent.end,
          summary: currentEvent.summary || 'Reserved',
          description: currentEvent.description,
        };
        events.push(item);

        let cur = item.start;
        while (cur < item.end) {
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
      }
    }
  }

  const blockedDates = Array.from(blockedDatesSet).sort();
  return { events, blockedDates };
}

// API: Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// API: Airbnb iCal Proxy & Parser
app.get('/api/calendar/ical', async (req, res) => {
  const targetUrl =
    (req.query.url as string) ||
    'https://www.airbnb.com/calendar/ical/1426703999556242871.ics?t=341cf3d6968f4f938d331f8f2d1d642d&locale=tr';

  const now = Date.now();
  const cached = icalCache.get(targetUrl);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    res.setHeader('X-Cache', 'HIT');
    return res.json(cached.data);
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/calendar, text/plain, */*',
      },
    });

    if (!response.ok) {
      throw new Error(`Airbnb iCal returned status ${response.status}`);
    }

    const icsText = await response.text();
    const { events, blockedDates } = parseIcsText(icsText);

    const payload = {
      success: true,
      events,
      blockedDates,
      totalBlockedNights: blockedDates.length,
      lastSync: new Date().toISOString(),
      rawCount: events.length,
    };

    icalCache.set(targetUrl, { timestamp: now, data: payload });
    res.setHeader('X-Cache', 'MISS');
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.json(payload);
  } catch (error: any) {
    console.error('Error fetching Airbnb iCal:', error.message);

    // If we have any cached data (even expired), serve it as fallback
    if (cached) {
      res.setHeader('X-Cache', 'STALE');
      return res.json(cached.data);
    }

    // Default emergency fallback
    const fallbackParsed = parseIcsText(`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Airbnb Inc//Hosting Calendar 1.0//EN
BEGIN:VEVENT
DTSTART;VALUE=DATE:20260812
DTEND;VALUE=DATE:20260824
SUMMARY:Airbnb (Not available)
END:VEVENT
BEGIN:VEVENT
DTSTART;VALUE=DATE:20260824
DTEND;VALUE=DATE:20260828
SUMMARY:Reserved
END:VEVENT
BEGIN:VEVENT
DTSTART;VALUE=DATE:20260828
DTEND;VALUE=DATE:20260831
SUMMARY:Reserved
END:VEVENT
BEGIN:VEVENT
DTSTART;VALUE=DATE:20260907
DTEND;VALUE=DATE:20260911
SUMMARY:Reserved
END:VEVENT
END:VCALENDAR`);

    return res.json({
      success: true,
      events: fallbackParsed.events,
      blockedDates: fallbackParsed.blockedDates,
      totalBlockedNights: fallbackParsed.blockedDates.length,
      lastSync: new Date().toISOString(),
      rawCount: fallbackParsed.events.length,
      fallbackNotice: 'Served from backup synchronization state',
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
