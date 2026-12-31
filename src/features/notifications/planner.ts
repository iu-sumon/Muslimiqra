import { nextOccurrence } from '@/features/calendar/utils/ownDays';
import { nextSunnahFast, upcomingEvents } from '@/features/calendar/utils/events';
import { habitName } from '@/features/habits/title';
import { isDone, isDue } from '@/features/habits/stats';
import { PRAYERS, type PrayerName } from '@/features/prayer/types';
import { getDayTimes } from '@/features/prayer/utils/times';
import { getI18n } from '@/i18n';
import type { RootState } from '@/store/rootReducer';
import { addDays, dateKeyOf, weekdayOf, zonedParts } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

export interface PlannedNotification {
  at: Date;
  title: string;
  body: string;
  channel: 'prayer' | 'reminder';
  url: string;
  /** Whose picture to show. */
  prayer?: PrayerName;
}

export interface PlannerState extends Pick<RootState, 'settings' | 'notifications'> {
  prayer: Pick<RootState['prayer'], 'location' | 'calculation'>;
  habits: Pick<RootState['habits'], 'list' | 'log'>;
  calendar: RootState['calendar'];
}

/** iOS keeps at most 64 pending notifications per app. Android allows several hundred. */
export const MAX_PENDING = 60;
const HORIZON_DAYS = 10;
const MINUTE = 60_000;
/** Minutes left for suhoor when its reminder comes. */
export const SUHOOR_LEAD = 45;

/** Works out the soonest notifications to hand to the system. Pure, so it can be tested. */
export function planNotifications(state: PlannerState, now: Date, limit = MAX_PENDING): PlannedNotification[] {
  const { notifications: n, prayer, settings } = state;
  if (!n.enabled) return [];

  const i18n = getI18n(settings.language, settings.hour24);
  const { t } = i18n;
  const { location, calculation } = prayer;
  const city = i18n.pick(location);
  const start = dateKeyOf(now, location.tz);
  const planned: PlannedNotification[] = [];
  const add = (at: Date, title: string, body: string, channel: PlannedNotification['channel'], url: string, prayer?: PrayerName) => {
    if (at > now) planned.push({ at, title, body, channel, url, prayer });
  };
  const at = (base: Date, minutes: number) => new Date(base.getTime() + minutes * MINUTE);

  for (let i = 0; i < HORIZON_DAYS; i++) {
    const day = addDays(start, i);
    const times = getDayTimes(location, calculation, day);
    for (const p of PRAYERS) {
      if (!n.prayers[p]) continue;
      const called = p === 'dhuhr' && weekdayOf(day) === 5 ? 'jumuah' : p;
      add(times[p], t(`alertTitles.${called}`), t(`alertTexts.${called}`), 'prayer', '/prayer', p);
      if (n.before > 0) {
        const body = t('notify.beforeBody', { city, time: i18n.timeWithPeriod(times[p], location.tz) });
        add(at(times[p], -n.before), t('notify.beforeTitle', { name: t(`prayer.${called}`), n: n.before }), body, 'prayer', '/prayer', p);
      }
    }

    const { reminders } = n;
    if (reminders.suhoor && toHijri(day, settings.hijriOffset).month === 9) {
      const text = t('notify.suhoorText', { n: SUHOOR_LEAD, time: i18n.timeWithPeriod(times.fajr, location.tz) });
      add(at(times.fajr, -SUHOOR_LEAD), t('notify.suhoorTitle'), text, 'reminder', '/ramadan');
    }
    if (reminders.tahajjud) {
      const third = (times.fajr.getTime() - getDayTimes(location, calculation, addDays(day, -1)).maghrib.getTime()) / 3;
      const time = n.tahajjudBefore ? at(times.fajr, -n.tahajjudBefore) : new Date(times.fajr.getTime() - third);
      add(time, t('notify.tahajjudTitle'), t('notify.tahajjudText', { time: i18n.timeWithPeriod(times.fajr, location.tz) }), 'reminder', '/special-times');
    }
    if (reminders.morning) add(at(times.fajr, 30), t('notify.morning'), t('notify.morningText'), 'reminder', '/dua/morning');
    if (reminders.evening) add(at(times.asr, 30), t('notify.evening'), t('notify.eveningText'), 'reminder', '/dua/evening');

    // Local midnight in the chosen city, derived from a known instant of the same day.
    const noon = times.dhuhr;
    const midnight = at(noon, -minutesOfDay(noon, location.tz));
    if (reminders.quran) add(at(midnight, n.quranAt), t('notify.quran'), t('notify.quranText'), 'reminder', '/quran');
    if (reminders.dua) add(at(midnight, n.duaAt), t('notify.dua'), t('notify.duaText'), 'reminder', '/dua');

    // Habits with the same time share one notification.
    const due = state.habits.list.filter((h) => h.remindAt !== null && isDue(h, day) && !isDone(state.habits.log, h, day));
    for (const minute of new Set(due.map((h) => h.remindAt ?? 0))) {
      const names = due.filter((h) => h.remindAt === minute).map((h) => habitName(h, i18n));
      add(at(midnight, minute), t('notify.habitTitle'), names.join(', '), 'reminder', '/habits');
    }

    const tomorrow = addDays(day, 1);
    const evening = at(times.maghrib, 45);
    if (reminders.fasting) {
      const fast = nextSunnahFast(tomorrow, settings.hijriOffset);
      if (fast?.date === tomorrow) {
        const suhoor = i18n.timeWithPeriod(getDayTimes(location, calculation, tomorrow).fajr, location.tz);
        const name = t(`sunnahFasts.${fast.id}`);
        add(evening, t('notify.fastTitle', { name }), t('notify.fastText', { time: suhoor }), 'reminder', '/ramadan');
      }
    }
    if (reminders.events) {
      const event = upcomingEvents(tomorrow, settings.hijriOffset, 1)[0];
      if (event?.date === tomorrow) {
        add(evening, t('notify.eventTitle', { name: t(`events.${event.id}`) }), t('notify.eventText'), 'reminder', '/calendar');
      }
    }
  }
  if (n.reminders.days) {
    for (const own of state.calendar.days) {
      const next = nextOccurrence(own, addDays(start, 1), settings.hijriOffset);
      if (!next || next > addDays(start, HORIZON_DAYS)) continue;
      const evening = at(getDayTimes(location, calculation, addDays(next, -1)).maghrib, 45);
      add(evening, t('notify.eventTitle', { name: own.title }), t('notify.dayText', { date: i18n.date(next) }), 'reminder', '/calendar');
    }
  }
  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, limit);
}

function minutesOfDay(date: Date, tz: string | null) {
  const { hour, minute } = zonedParts(date, tz);
  return hour * 60 + minute;
}
