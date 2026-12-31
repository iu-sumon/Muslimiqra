import type { Href } from 'expo-router';

import { articles, getHadiths, type Hadith } from '@/content';
import { LESSONS } from '@/features/learning/data';
import { TOPIC_IDS, TOPICS } from '@/features/lifestyle/data';
import { getI18n, type TranslationKey } from '@/i18n';

const PAGES: { href: Href; title: TranslationKey; body?: TranslationKey }[] = [
  { href: '/prayer-guide', title: 'guide.title', body: 'guide.short' },
  { href: '/mosques', title: 'mosque.title', body: 'mosque.short' },
  { href: '/names', title: 'names.title', body: 'names.short' },
  { href: '/hajj', title: 'hajj.title', body: 'hajj.short' },
  { href: '/pillars', title: 'pillars.title', body: 'pillars.short' },
  { href: '/kalima', title: 'kalima.title', body: 'kalima.short' },
  { href: '/kids', title: 'kids.title', body: 'kids.short' },
  { href: '/learning', title: 'learning.title', body: 'learning.short' },
  { href: '/learning/review', title: 'track.review' },
  { href: '/names/quiz', title: 'track.namesQuiz' },
  { href: '/lifestyle', title: 'lifestyle.title', body: 'lifestyle.short' },
  { href: '/lifestyle/ingredients', title: 'lifestyle.ingredients', body: 'lifestyle.ingredientsShort' },
  { href: '/habits', title: 'habits.title', body: 'habits.short' },
  { href: '/khatm', title: 'khatm.title', body: 'khatm.subtitle' },
  { href: '/hifz', title: 'hifz.title', body: 'hifz.short' },
  { href: '/insights', title: 'insights.title', body: 'insights.short' },
  { href: '/special-times', title: 'special.title', body: 'special.short' },
  { href: '/zakat', title: 'zakat.title', body: 'zakat.short' },
  { href: '/prayer', title: 'prayer.title' },
  { href: '/monthly', title: 'prayer.monthly' },
  { href: '/quran', title: 'quran.title' },
  { href: '/dua', title: 'dua.title', body: 'discover.duaBody' },
  { href: '/tasbih', title: 'tasbih.title', body: 'discover.tasbihBody' },
  { href: '/qibla', title: 'qibla.title', body: 'discover.qiblaBody' },
  { href: '/ramadan', title: 'ramadan.title', body: 'discover.ramadanBody' },
  { href: '/calendar', title: 'calendar.title', body: 'discover.calendarBody' },
  { href: '/qaza', title: 'qaza.title', body: 'discover.qazaBody' },
  { href: '/hadith', title: 'hadith.title', body: 'discover.hadithBody' },
  { href: '/profile', title: 'settings.title', body: 'settings.appearance' },
  { href: '/settings/calculation', title: 'prayer.settings', body: 'prayer.asrRule' },
  { href: '/settings/location', title: 'location.title' },
  { href: '/settings/notifications', title: 'settings.notifications' },
  { href: '/settings/reading', title: 'quran.settings', body: 'quran.reciter' },
  { href: '/settings/home', title: 'home.customize' },
  { href: '/settings/backup', title: 'settings.backup' },
  { href: '/settings/privacy', title: 'settings.privacy' },
  { href: '/settings/about', title: 'settings.about' },
];

export interface PageHit {
  href: Href;
  title: { bn: string; en: string };
  body?: { bn: string; en: string };
}

const both = (key: TranslationKey) => ({ bn: getI18n('bn', false).t(key), en: getI18n('en', false).t(key) });
let index: PageHit[] | undefined;
const getIndex = () =>
  (index ??= [
    ...PAGES.map((p) => ({ href: p.href, title: both(p.title), body: p.body && both(p.body) })),
    ...TOPIC_IDS.map((id) => ({ href: `/lifestyle/${id}` as Href, title: TOPICS[id].title, body: both('lifestyle.title') })),
    ...LESSONS.map(({ lesson, course }) => ({ href: `/learning/lesson/${lesson.id}` as Href, title: lesson.title, body: both(`learning.${course}`) })),
    ...articles.map((a) => ({ href: `/article/${a.id}` as Href, title: { bn: a.bn.title, en: a.en.title }, body: { bn: a.bn.summary, en: a.en.summary } })),
  ]);

/** Matches either language, so an English word finds a page while the app is in Bangla. */
export function findPages(query: string): PageHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return getIndex().filter(({ title, body }) => [title.bn, title.en, body?.bn, body?.en].some((text) => text?.toLowerCase().includes(q)));
}

export function findHadiths(query: string): Hadith[] {
  const q = query.trim().toLowerCase();
  return q.length < 2 ? [] : getHadiths().filter((h) => h.bn.includes(q) || h.en.toLowerCase().includes(q) || h.ar.includes(q));
}
