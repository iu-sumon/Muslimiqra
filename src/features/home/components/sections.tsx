import { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, ArabicText, Card, Checkbox, EmptyState, IconButton, ListRow, SectionHeader, SegmentedControl } from '@/components/common';
import { BadgeCheck, Blocks, Book, Calendar, ChevronRight, Clock, GraduationCap, Hands, History, Layers, MapPinned, Moon, PersonStanding, Salad, Scroll, Share, Sprout } from '@/components/common/icons';
import { articles, getHadiths, getSurahMeta, getVerse } from '@/content';
import { DAILY_VERSES } from '@/content/quranicDuas';
import { AMAL_IDS, toggleAmal, type AmalId } from '@/features/amal/slice';
import { sunnahFastOn, upcomingEvents } from '@/features/calendar/utils/events';
import { getDailyDua, getEntry } from '@/features/dua/data';
import { usePrayerMoment, useToday } from '@/features/prayer/hooks';
import { PRAYERS } from '@/features/prayer/types';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n, type I18n, type TranslationKey } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';
import { addDays, toEpochDay, weekdayOf, type DateKey } from '@/utils/date';
import { toHijri } from '@/utils/hijri';

import { MenuTile } from './MainMenu';
import { lineIcon, type MenuIcon } from './MenuIcons';

const AMAL_LINKS: Record<AmalId, Href> = {
  morning: '/dua/morning',
  evening: '/dua/evening',
  quran: '/quran',
  durood: '/tasbih',
  istighfar: '/tasbih',
  dua: '/dua',
};

export const DailyAmal = memo(function DailyAmal() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const today = useToday();
  const done = useAppSelector((s) => s.amal.log[today]);
  const count = done?.length ?? 0;

  return (
    <ProgressCard title={t('home.amal')} detail={t('home.amalDone', { done: count, total: AMAL_IDS.length })} value={count / AMAL_IDS.length}>
      <View style={styles.amalGrid}>
        {AMAL_IDS.map((id) => {
          const checked = !!done?.includes(id);
          return (
            <View key={id} style={[styles.amal, { backgroundColor: colors.elevated }]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={t(`amal.${id}`)}
                hitSlop={{ left: 10, top: 12, bottom: 12, right: 4 }}
                onPress={() => {
                  if (checked) haptics.tap();
                  else haptics.success();
                  dispatch(toggleAmal({ date: today, id }));
                }}
              >
                <Checkbox checked={checked} size={24} />
              </Pressable>
              <Pressable accessibilityRole="link" onPress={() => router.navigate(AMAL_LINKS[id])} style={styles.amalLabel}>
                <AppText variant="label" color={checked ? 'textSecondary' : 'text'}>
                  {t(`amal.${id}`)}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </ProgressCard>
  );
});

/** What the main menu leaves out. */
const SHORTCUTS: { href: Href; icon: MenuIcon; label: TranslationKey }[] = [
  { href: '/ramadan', icon: lineIcon(Moon), label: 'ramadan.short' },
  { href: '/calendar', icon: lineIcon(Calendar), label: 'calendar.short' },
  { href: '/monthly', icon: lineIcon(Clock), label: 'home.timetable' },
  { href: '/prayer-guide', icon: lineIcon(PersonStanding), label: 'guide.title' },
  { href: '/mosques', icon: lineIcon(MapPinned), label: 'mosque.title' },
  { href: '/kalima', icon: lineIcon(BadgeCheck), label: 'kalima.title' },
  { href: '/hadith', icon: lineIcon(Scroll), label: 'home.hadith' },
  { href: '/qaza', icon: lineIcon(Layers), label: 'home.qaza' },
  { href: '/kids', icon: lineIcon(Blocks), label: 'kids.title' },
  { href: '/habits', icon: lineIcon(Sprout), label: 'habits.title' },
  { href: '/lifestyle', icon: lineIcon(Salad), label: 'lifestyle.title' },
  { href: '/learning', icon: lineIcon(GraduationCap), label: 'learning.title' },
];

export const Shortcuts = memo(function Shortcuts() {
  const { t } = useI18n();
  return (
    <Card style={styles.shortcuts}>
      <AppText variant="h2" accessibilityRole="header" style={styles.shortcutsTitle}>
        {t('home.shortcuts')}
      </AppText>
      <View style={styles.grid}>
        {SHORTCUTS.map(({ href, icon, label }) => (
          <MenuTile key={label} href={href} label={t(label)} icon={icon} />
        ))}
      </View>
    </Card>
  );
});

export const ContinueReading = memo(function ContinueReading() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const last = useAppSelector((s) => s.quran.lastRead);
  const surah = getSurahMeta(last?.surah ?? 1);
  const href: Href = last ? `/quran/${last.surah}?ayah=${last.ayah}` : '/quran/1';
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => pressed && styles.pressed}>
      <View style={[styles.continue, { backgroundColor: colors.accent }]}>
        <View style={styles.flex}>
          <AppText variant="label" style={{ color: colors.onAccent, opacity: 0.75 }}>
            {t(last ? 'home.continueReading' : 'home.startReading')}
          </AppText>
          <AppText variant="h2" style={{ color: colors.onAccent }}>
            {last ? t('quran.ayahRef', { surah: i18n.pick(surah), ayah: `${last.surah}:${last.ayah}` }) : i18n.pick(surah)}
          </AppText>
          {last ? null : (
            <AppText variant="caption" style={{ color: colors.onAccent }}>
              {t('home.startReadingBody')}
            </AppText>
          )}
        </View>
        <ChevronRight size={24} color={colors.onAccent} />
      </View>
    </Pressable>
  );
});

type InspirationTab = 'verse' | 'hadith' | 'dua' | 'reminder';

interface Inspiration {
  arabic?: string;
  text: string;
  source: string;
  href?: Href;
}

const EXCERPT = 260;
/** Cuts at a word. Shortened text always ends in an ellipsis and links to the full version. */
const excerpt = (text: string) => (text.length <= EXCERPT ? text : `${text.slice(0, text.lastIndexOf(' ', EXCERPT))}…`);

function getReminder(i18n: I18n, today: DateKey, offset: number): Inspiration {
  const { t } = i18n;
  const fast = sunnahFastOn(today, offset);
  const from = (id: 'arafah' | 'ashura' | 'whiteDays' | 'monday' | 'friday') => ({ text: t(`reminders.${id}`), source: t(`reminders.${id}Ref`) });
  if (toHijri(today, offset).month === 9) return { text: t('reminders.ramadan'), source: '', href: '/ramadan' };
  if (fast === 'arafah' || fast === 'ashura' || fast === 'whiteDays') return from(fast);
  if (weekdayOf(today) === 5) return from('friday');
  if (fast) return from('monday');
  const event = upcomingEvents(addDays(today, 1), offset, 1)[0];
  const days = event ? toEpochDay(event.date) - toEpochDay(today) : 0;
  return { text: event ? t('reminders.upcoming', { event: t(`events.${event.id}`), n: days }) : '', source: '', href: '/calendar' };
}

function getInspiration(tab: InspirationTab, i18n: I18n, today: DateKey, offset: number): Inspiration {
  const { t, num } = i18n;
  const seed = toEpochDay(today);
  if (tab === 'reminder') return getReminder(i18n, today, offset);
  if (tab === 'verse') {
    const [surah, ayah] = DAILY_VERSES[seed % DAILY_VERSES.length] ?? [1, 1];
    const verse = getVerse(surah, ayah);
    return {
      arabic: verse.ar,
      text: i18n.pick(verse),
      source: t('quran.ayahRef', { surah: i18n.pick(getSurahMeta(surah)), ayah: `${surah}:${ayah}` }),
      href: `/quran/${surah}?ayah=${ayah}`,
    };
  }
  if (tab === 'dua') {
    const dua = getDailyDua(seed);
    return { arabic: dua.ar, text: i18n.pick(dua), source: dua.verse ? `${i18n.pick(getSurahMeta(dua.verse[0]))} ${num(dua.verse.join(':'))}` : '', href: '/dua/quranic' };
  }
  const hadiths = getHadiths();
  const hadith = hadiths[seed % hadiths.length]!;
  return { text: i18n.pick(hadith), source: t('hadith.source', { n: hadith.id }), href: `/hadith?id=${hadith.id}` };
}

export const DailyInspiration = memo(function DailyInspiration() {
  const i18n = useI18n();
  const { t } = i18n;
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const [tab, setTab] = useState<InspirationTab>('verse');
  const item = useMemo(() => getInspiration(tab, i18n, today, offset), [tab, i18n, today, offset]);
  const { href } = item;
  const options = (['verse', 'hadith', 'dua', 'reminder'] as const).map((value) => ({ value, label: t(`home.${value}`) }));

  return (
    <View style={styles.stack}>
      <SectionHeader title={t('home.inspiration')} />
      <SegmentedControl label={t('home.inspiration')} options={options} value={tab} onChange={setTab} />
      <Card style={styles.inspiration}>
        {item.arabic ? <ArabicText size={25}>{item.arabic}</ArabicText> : null}
        <AppText>{excerpt(item.text)}</AppText>
        <View style={styles.inspirationFooter}>
          <View style={styles.flex}>
            {item.source ? (
              <AppText variant="caption" color="textSecondary">
                {item.source}
              </AppText>
            ) : null}
            {href ? (
              <Pressable accessibilityRole="link" hitSlop={10} onPress={() => router.push(href)}>
                <AppText variant="label" color="accentText">
                  {t('home.readFull')}
                </AppText>
              </Pressable>
            ) : null}
          </View>
          <IconButton icon={Share} label={t('common.share')} tone="surface" onPress={() => shareText([item.arabic, item.text, item.source].filter(Boolean).join('\n\n'))} />
        </View>
      </Card>
    </View>
  );
});

export const PrayerConsistency = memo(function PrayerConsistency() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const log = useAppSelector((s) => s.prayer.log);
  const { today } = usePrayerMoment();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const total = days.length * PRAYERS.length;
  const done = days.reduce((sum, day) => sum + (log[day]?.length ?? 0), 0);

  return (
    <Card style={styles.stack}>
      <View>
        <AppText variant="h2" accessibilityRole="header">
          {t('home.consistency')}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {t('home.consistencyBody', { done, total })}
        </AppText>
      </View>
      <View style={styles.week}>
        {days.map((day) => (
          <View key={day} accessible accessibilityLabel={`${i18n.weekday(day)}: ${i18n.num(log[day]?.length ?? 0)}/${i18n.num(5)}`} style={styles.weekDay}>
            {PRAYERS.map((p) => (
              <View key={p} style={[styles.mark, { backgroundColor: log[day]?.includes(p) ? colors.accent : colors.track }]} />
            ))}
            <AppText variant="caption" maxFontSizeMultiplier={1.2} color={day === today ? 'accentText' : 'textSecondary'} style={styles.weekLabel}>
              {i18n.weekday(day, true)}
            </AppText>
          </View>
        ))}
      </View>
    </Card>
  );
});

export const RecentlyViewed = memo(function RecentlyViewed() {
  const i18n = useI18n();
  const { t } = i18n;
  const history = useAppSelector((s) => s.quran.history);
  const recentDuas = useAppSelector((s) => s.dua.recent);
  const rows = [
    ...history.slice(0, 3).map((h) => ({
      key: `s${h.surah}`,
      icon: Book,
      title: i18n.pick(getSurahMeta(h.surah)),
      subtitle: i18n.num(`${h.surah}:${h.ayah}`),
      href: `/quran/${h.surah}?ayah=${h.ayah}` as Href,
    })),
    ...recentDuas.slice(0, 3).map((id) => ({ key: id, icon: Hands, title: getEntry(id, i18n), subtitle: t('dua.title'), href: `/dua/${id}` as Href })),
  ];
  return (
    <View>
      <SectionHeader title={t('home.recent')} />
      {rows.length === 0 ? (
        <EmptyState icon={History} body={t('home.recentEmpty')} />
      ) : (
        rows.map((r, i) => <ListRow key={r.key} icon={r.icon} title={r.title} subtitle={r.subtitle} onPress={() => router.push(r.href)} last={i === rows.length - 1} />)
      )}
    </View>
  );
});

export const FeaturedArticles = memo(function FeaturedArticles() {
  const i18n = useI18n();
  const today = useToday();
  const first = toEpochDay(today) % articles.length;
  const shown = [articles[first], articles[(first + 1) % articles.length]].filter((a) => a !== undefined);
  return (
    <View>
      <SectionHeader title={i18n.t('home.articles')} action={i18n.t('common.seeAll')} onAction={() => router.navigate('/discover')} />
      {shown.map((a, i) => (
        <ListRow key={a.id} icon={Scroll} title={i18n.pick(a).title} subtitle={i18n.pick(a).summary} onPress={() => router.push(`/article/${a.id}`)} last={i === shown.length - 1} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stack: { gap: spacing.md },
  pressed: { opacity: 0.8 },
  amalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  amal: { flexGrow: 1, flexBasis: '46%', flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.md, paddingHorizontal: spacing.md },
  amalLabel: { flex: 1, minHeight: 52, justifyContent: 'center', paddingVertical: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  shortcuts: { gap: spacing.lg, paddingHorizontal: spacing.sm },
  shortcutsTitle: { paddingHorizontal: spacing.sm },
  continue: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg, padding: spacing.xl },
  inspiration: { gap: spacing.md },
  inspirationFooter: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  week: { flexDirection: 'row' },
  weekDay: { flex: 1, alignItems: 'center', gap: 5 },
  mark: { width: 24, height: 9, borderRadius: 5 },
  weekLabel: { marginTop: 4 },
});
