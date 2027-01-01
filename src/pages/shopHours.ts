import { useEffect, useState } from 'react';
import { site } from '../lib/site';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Weekday, minutes after midnight and date (yyyy-mm-dd) on the shop's clock. */
export function addisNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Addis_Ababa', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    weekday: SHORT.indexOf(get('weekday')),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
    date: `${get('year')}-${get('month')}-${get('day')}`,
  };
}

const clock = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
const hoursOn = (day: number) => site.hours.find((h) => (h.weekdays as readonly number[]).includes(day));

export function shopStatus(now = new Date()): { open: boolean; label: string; next: string } {
  const { weekday, minutes } = addisNow(now);
  const today = hoursOn(weekday);
  if (today && minutes >= today.open && minutes < today.close) {
    return { open: true, label: 'Open now', next: `Closes at ${clock(today.close)}` };
  }
  if (today && minutes < today.open) return { open: false, label: 'Closed now', next: `Opens today at ${clock(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const h = hoursOn((weekday + i) % 7);
    if (h) return { open: false, label: 'Closed now', next: `Opens ${i === 1 ? 'tomorrow' : DAYS[(weekday + i) % 7]} at ${clock(h.open)}` };
  }
  return { open: false, label: 'Closed now', next: '' };
}

/** Re-checks every half minute so a page left open stays right. */
export function useShopStatus() {
  const [status, setStatus] = useState(() => shopStatus());
  useEffect(() => {
    const id = window.setInterval(() => setStatus(shopStatus()), 30_000);
    return () => clearInterval(id);
  }, []);
  return status;
}
