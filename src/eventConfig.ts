// Easy-to-edit event time, timeline, dress code & Google Apps Script configuration

export const START_TIME = '10 AM';
export const START_TIME_DISPLAY = '10:00 AM';
export const END_TIME = '2:30 PM';

// Countdown target in IST (UTC+05:30)
export const COUNTDOWN_TARGET_ISO = '2026-12-26T10:00:00+05:30';
export const COUNTDOWN_TARGET_MS = new Date(COUNTDOWN_TARGET_ISO).getTime();

// Calendar (.ics) local start/end in Asia/Kolkata
export const EVENT_TIMEZONE = 'Asia/Kolkata';
export const ICS_START_LOCAL = '20261226T100000';
export const ICS_END_LOCAL = '20261226T143000';

// Optional Google Apps Script Web App URL for the Message Wall
// Can also be set via VITE_APPS_SCRIPT_URL in .env
export const APPS_SCRIPT_URL = (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() || '';

export interface TimelineItem {
  time: string;
  title: string;
}

// Easy-to-edit schedule array
export const TIMELINE: TimelineItem[] = [
  { time: '10:00 AM', title: 'Arrival & Welcome' },
  { time: '10:30 AM', title: 'Opening Ceremony & Speeches' },
  { time: '11:15 AM', title: 'Performances & Entertainment' },
  { time: '12:30 PM', title: 'Lunch & Fun Games' },
  { time: '1:30 PM', title: 'Mr. & Ms. Farewell Announcement' },
  { time: '2:00 PM', title: 'Memories, Photos & Goodbyes' },
];

export const DRESS_CODE_SWATCHES = ['#3a1670', '#8b5cf6', '#c9a7ff', '#e9ddff'] as const;

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, COUNTDOWN_TARGET_MS - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function buildCalendarIcs(): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Batch 2026-27//Farewell Party//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE',
    `TZID:${EVENT_TIMEZONE}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `DTSTART;TZID=${EVENT_TIMEZONE}:${ICS_START_LOCAL}`,
    `DTEND;TZID=${EVENT_TIMEZONE}:${ICS_END_LOCAL}`,
    'SUMMARY:Farewell Party - Batch 2026-27',
    "DESCRIPTION:Over? No, just a new beginning differently. Come, let's make the last memories unforgettable.",
    'LOCATION:Orchids Central School of Excellence',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildWhatsAppShareUrl(): string {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  return `https://wa.me/?text=${encodeURIComponent(
    `You're invited to the Farewell Party · Batch 2026-27!\n📅 Date: 26 December 2026\n🕚 Time: ${START_TIME}-${END_TIME}\n📍 Venue: Orchids Central School of Excellence\nOpen your 3D invite: ${url}`
  )}`;
}
