/**
 * Schemas for saved data. Every field falls back to its default, so an old,
 * partial or damaged save (or an imported backup) can never crash the app.
 */
import { z } from 'zod';

import { AMAL_IDS, amalInitial } from '@/features/amal/slice';
import { duaInitial } from '@/features/dua/slice';
import { ICONS, PRESET_IDS } from '@/features/habits/presets';
import { habitsInitial, MAX_HABITS, MAX_TARGET } from '@/features/habits/slice';
import { hifzInitial, INTERVALS, passageId } from '@/features/hifz/slice';
import { insightsInitial } from '@/features/insights/slice';
import { khatmInitial } from '@/features/khatm/slice';
import { learnInitial, ROUNDS } from '@/features/learn/slice';
import { learningInitial } from '@/features/learning/slice';
import { notificationInitial, REMINDERS } from '@/features/notifications/slice';
import { prayerInitial } from '@/features/prayer/slice';
import { HIGH_LATITUDE_RULES, METHODS, PRAYERS, TIME_NAMES } from '@/features/prayer/types';
import { qazaInitial, QAZA_IDS } from '@/features/qaza/slice';
import { PAGE_COLORS, quranInitial } from '@/features/quran/slice';
import { fastingInitial, MAX_KHATMS, MAX_PEOPLE, PREPARATIONS, RAMADAN_TASKS } from '@/features/ramadan/slice';
import { HOME_SECTIONS, settingsInitial, THEME_MODES, type HomeSection } from '@/features/settings/slice';
import { tasbihInitial } from '@/features/tasbih/slice';
import { COLOR_THEMES } from '@/theme/brands';
import { zakatInitial, ZAKAT_FIELDS, type ZakatField } from '@/features/zakat/slice';

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const count = z.number().int().min(0).max(9_999_999);

function numbers<K extends string>(keys: readonly K[], defaults: Record<K, number>, value = count as z.ZodNumber) {
  return z
    .object(Object.fromEntries(keys.map((k) => [k, value.catch(defaults[k])])) as Record<K, z.ZodCatch<z.ZodNumber>>)
    .catch(defaults as never) as unknown as z.ZodType<Record<K, number>>;
}

function flags<K extends string>(keys: readonly K[], defaults: Record<K, boolean>) {
  return z
    .object(Object.fromEntries(keys.map((k) => [k, z.boolean().catch(defaults[k])])) as Record<K, z.ZodCatch<z.ZodBoolean>>)
    .catch(defaults as never) as unknown as z.ZodType<Record<K, boolean>>;
}

const position = z.object({
  surah: z.number().int().min(1).max(114),
  ayah: z.number().int().min(1).max(286),
  at: z.number(),
});

const savedHabit = z
  .object({
    id: z.string().min(1).max(60),
    preset: z.enum(PRESET_IDS).nullable().catch(null),
    title: z.string().max(60).catch(''),
    icon: z.enum(ICONS).catch('star'),
    days: z.array(z.number().int().min(0).max(6)).min(1),
    target: z.number().int().min(1).max(MAX_TARGET).catch(1),
    since: dateKey,
  })
  // A habit needs a name.
  .refine((h) => h.preset || h.title);

const s = settingsInitial;
const p = prayerInitial;
const q = quranInitial;
const n = notificationInitial;

export const schemas = {
  settings: z.object({
    language: z.enum(['bn', 'en']).catch(s.language),
    themeMode: z.enum(THEME_MODES).catch(s.themeMode),
    colorTheme: z.enum(COLOR_THEMES).catch(s.colorTheme),
    name: z.string().max(60).catch(s.name),
    haptics: z.boolean().catch(s.haptics),
    hour24: z.boolean().catch(s.hour24),
    onboarded: z.boolean().catch(s.onboarded),
    hijriOffset: z.number().int().min(-2).max(2).catch(s.hijriOffset),
    homeOrder: z
      .array(z.string())
      .catch([])
      // Keeps the saved order. A section added by a newer version goes after the one it follows by default.
      .transform((saved): HomeSection[] => {
        const known = saved.filter((x): x is HomeSection => (HOME_SECTIONS as readonly string[]).includes(x));
        const order = [...new Set(known)];
        HOME_SECTIONS.forEach((id, i) => {
          const before = HOME_SECTIONS[i - 1];
          if (!order.includes(id)) order.splice(before ? order.indexOf(before) + 1 : 0, 0, id);
        });
        return order;
      }),
    homeHidden: z.array(z.enum(HOME_SECTIONS)).catch(s.homeHidden),
  }),
  prayer: z.object({
    location: z
      .object({
        id: z.string(),
        en: z.string(),
        bn: z.string(),
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        tz: z.string().nullable(),
        cc: z.string(),
      })
      .catch(p.location),
    calculation: z
      .object({
        method: z.enum(METHODS).catch(p.calculation.method),
        asr: z.enum(['hanafi', 'shafi']).catch(p.calculation.asr),
        highLatitude: z.enum(HIGH_LATITUDE_RULES).catch(p.calculation.highLatitude),
        adjustments: numbers(TIME_NAMES, p.calculation.adjustments, z.number().int().min(-60).max(60)),
      })
      .catch(p.calculation),
    autoMethod: z.boolean().catch(p.autoMethod),
    log: z.record(dateKey, z.array(z.enum(PRAYERS))).catch(p.log),
  }),
  quran: z.object({
    bookmarks: z.array(position).catch(q.bookmarks),
    lastRead: position.nullable().catch(q.lastRead),
    history: z.array(position).catch(q.history),
    prefs: z
      .object({
        arabicSize: z.number().min(20).max(48).catch(q.prefs.arabicSize),
        translationSize: z.number().min(12).max(28).catch(q.prefs.translationSize),
        showTranslation: z.boolean().catch(q.prefs.showTranslation),
        showTransliteration: z.boolean().catch(q.prefs.showTransliteration),
        translationId: z.union([z.literal('local'), z.number().int()]).catch(q.prefs.translationId),
        tafsirBn: z.number().int().catch(q.prefs.tafsirBn),
        tafsirEn: z.number().int().catch(q.prefs.tafsirEn),
        reciterId: z.number().int().catch(q.prefs.reciterId),
        readerTheme: z.enum(['app', 'light', 'dark']).catch(q.prefs.readerTheme),
        readingPage: z.enum(PAGE_COLORS).catch(q.prefs.readingPage),
        readingTranslation: z.boolean().catch(q.prefs.readingTranslation),
      })
      .catch(q.prefs),
  }),
  dua: z.object({
    favorites: z.array(z.string()).catch(duaInitial.favorites),
    recent: z.array(z.string()).catch(duaInitial.recent),
  }),
  amal: z.object({ log: z.record(dateKey, z.array(z.enum(AMAL_IDS))).catch(amalInitial.log) }),
  tasbih: z.object({
    activeId: z.string().catch(tasbihInitial.activeId),
    counts: z.record(z.string(), count).catch(tasbihInitial.counts),
    targets: z.record(z.string(), count).catch(tasbihInitial.targets),
    custom: z
      .array(z.object({ id: z.string(), title: z.string(), arabic: z.string(), target: count }))
      .catch(tasbihInitial.custom),
    history: z.record(dateKey, z.record(z.string(), count)).catch(tasbihInitial.history),
  }),
  fasting: z.object({
    log: z.record(dateKey, z.enum(['kept', 'missed'])).catch(fastingInitial.log),
    tasks: z.record(dateKey, z.array(z.enum(RAMADAN_TASKS))).catch(fastingInitial.tasks),
    imsakMinutes: z.number().int().min(0).max(30).catch(fastingInitial.imsakMinutes),
    preparation: z.object({ year: z.number().int(), done: z.array(z.enum(PREPARATIONS)) }).catch(fastingInitial.preparation),
    nights: z.array(dateKey).catch(fastingInitial.nights),
    khatms: z.number().int().min(1).max(MAX_KHATMS).catch(fastingInitial.khatms),
    fitra: z
      .object({ people: z.number().int().min(1).max(MAX_PEOPLE), rate: z.string().regex(/^\d*\.?\d*$/).max(10) })
      .catch(fastingInitial.fitra),
  }),
  qaza: z.object({
    remaining: numbers(QAZA_IDS, qazaInitial.remaining),
    completed: numbers(QAZA_IDS, qazaInitial.completed),
    history: z.array(z.object({ id: z.enum(QAZA_IDS), date: dateKey, count })).catch(qazaInitial.history),
  }),
  notifications: z.object({
    enabled: z.boolean().catch(n.enabled),
    prayers: flags(PRAYERS, n.prayers),
    before: z.number().int().min(0).max(60).catch(n.before),
    reminders: flags(REMINDERS, n.reminders),
    quranAt: z.number().int().min(0).max(1439).catch(n.quranAt),
    duaAt: z.number().int().min(0).max(1439).catch(n.duaAt),
  }),
  khatm: z
    .object({
      start: dateKey.nullable().catch(null),
      end: dateKey.nullable().catch(null),
      page: z.number().int().min(0).max(604).catch(khatmInitial.page),
      finishedOn: dateKey.nullable().catch(null),
      log: z.record(dateKey, z.number().int().min(0).max(604)).catch(khatmInitial.log),
      completed: z.array(z.object({ start: dateKey, end: dateKey })).catch(khatmInitial.completed),
    })
    // A plan needs both dates.
    .transform((k) => (k.start && k.end ? k : { ...k, start: null, end: null, page: 0, finishedOn: null })),
  hifz: z.object({
    passages: z
      .array(
        z
          .object({
            surah: z.number().int().min(1).max(114),
            from: z.number().int().min(1).max(286),
            to: z.number().int().min(1).max(286),
            level: z.number().int().min(0).max(INTERVALS.length - 1).catch(0),
            due: dateKey,
            last: dateKey.nullable().catch(null),
          })
          .refine((x) => x.from <= x.to)
          .transform((x) => ({ id: passageId(x.surah, x.from, x.to), ...x })),
      )
      .catch(hifzInitial.passages),
  }),
  insights: z.object({ excused: z.array(dateKey).catch(insightsInitial.excused) }),
  zakat: z.object({
    values: z
      .object(Object.fromEntries(ZAKAT_FIELDS.map((f) => [f, z.string().regex(/^\d*\.?\d*$/).max(18).catch('')])) as Record<ZakatField, z.ZodCatch<z.ZodString>>)
      .catch(zakatInitial.values),
    basis: z.enum(['silver', 'gold']).catch(zakatInitial.basis),
    weights: z.enum(['tola', 'gram']).catch(zakatInitial.weights),
    unit: z.enum(['gram', 'bhori']).nullable().catch(zakatInitial.unit),
  }),
  learn: z.object({
    names: z.array(z.number().int().min(1).max(99)).catch(learnInitial.names),
    letters: z.array(z.number().int().min(1).max(28)).catch(learnInitial.letters),
    stars: count.catch(learnInitial.stars),
    rites: z.array(z.string().max(40)).catch(learnInitial.rites),
    rounds: numbers(['tawaf', 'sai'], learnInitial.rounds, z.number().int().min(0).max(ROUNDS)),
  }),
  habits: z.object({
    // One damaged habit is left out. The others stay.
    list: z
      .array(z.unknown())
      .catch(habitsInitial.list)
      .transform((saved) => {
        const good = saved.flatMap((x) => savedHabit.safeParse(x).data ?? []);
        return good.filter((h, i) => good.findIndex((o) => o.id === h.id) === i).slice(0, MAX_HABITS);
      }),
    log: z.record(dateKey, z.record(z.string(), z.number().int().min(1).max(MAX_TARGET))).catch(habitsInitial.log),
  }),
  learning: z.object({ done: z.array(z.string().max(40)).catch(learningInitial.done) }),
};

export type PersistedKey = keyof typeof schemas;
export const PERSISTED_KEYS = Object.keys(schemas) as PersistedKey[];

export const backupSchema = z.object({
  app: z.literal('day-of-muslims'),
  version: z.literal(1),
  exportedAt: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export function parseSlice(key: PersistedKey, value: unknown) {
  const result = schemas[key].safeParse(value ?? {});
  return result.success ? result.data : undefined;
}
