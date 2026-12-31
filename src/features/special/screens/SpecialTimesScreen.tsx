import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppText, Card, Screen, SectionHeader } from '@/components/common';
import { useNow } from '@/hooks/useTicker';
import { useI18n, type TranslationKey } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, ThemeOverride, useTheme } from '@/theme';

import { Tahajjud } from '../components/Tahajjud';
import { getSpecialTimes, isWithin, type SpecialTimes, type Window } from '../windows';

export function SpecialTimesScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const now = useNow(60_000);
  const { brand } = useTheme();
  const times = getSpecialTimes(location, calculation, now);
  return (
    <Screen title={t('special.title')} subtitle={i18n.pick(location)}>
      <LinearGradient colors={brand.skies.isha} style={styles.sky}>
        <ThemeOverride mode="sky">
          <Night times={times} now={now} />
        </ThemeOverride>
      </LinearGradient>

      <Tahajjud lastThird={times.lastThird} />

      <SectionHeader title={t('special.good')} />
      <Card style={styles.list}>
        <TimeRow window={times.lastThird} now={now} title="special.lastThird" body="special.lastThirdBody" source="special.lastThirdRef" />
        <TimeRow window={times.duha} now={now} title="special.duha" body="special.duhaBody" source="special.duhaRef" last />
      </Card>

      <SectionHeader title={t('special.avoid')} />
      <Card style={styles.list}>
        <AppText style={styles.intro}>{t('special.avoidBody')}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('special.avoidRef')}
        </AppText>
        <TimeRow window={times.sunrise} now={now} title="special.sunrise" />
        <TimeRow window={times.zenith} now={now} title="special.zenith" />
        <TimeRow window={times.sunset} now={now} title="special.sunset" body="special.sunsetBody" source="special.sunsetRef" last />
      </Card>
      <AppText variant="caption" color="textSecondary">
        {t('special.note')}
      </AppText>
    </Screen>
  );
}

function Night({ times, now }: { times: SpecialTimes; now: Date }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const { night, midnight, lastThird } = times;
  const progress = (now.getTime() - night.from.getTime()) / (night.to.getTime() - night.from.getTime());
  const points = [
    { label: t('prayer.maghrib'), at: night.from },
    { label: t('special.midnight'), at: midnight },
    { label: t('special.lastThirdShort'), at: lastThird.from },
    { label: t('prayer.fajr'), at: night.to },
  ];
  return (
    <>
      <View>
        <AppText variant="caption" color="textSecondary">
          {t('special.lastThirdStarts')}
        </AppText>
        <AppText variant="display">{i18n.time(lastThird.from, tz)}</AppText>
      </View>
      <View style={styles.bar}>
        <View style={[styles.firstPart, { backgroundColor: colors.track }]} />
        <View style={[styles.lastPart, { backgroundColor: colors.accent }]} />
        {progress >= 0 && progress <= 1 ? <View style={[styles.marker, { left: `${progress * 100}%` }]} /> : null}
      </View>
      <View style={styles.points}>
        {points.map((p) => (
          <View key={p.label} style={styles.point}>
            <AppText variant="caption" color="textSecondary">
              {p.label}
            </AppText>
            <AppText variant="label">{i18n.timeWithPeriod(p.at, tz)}</AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" color="textSecondary">
        {t('special.midnightBody')}
      </AppText>
    </>
  );
}

interface TimeRowProps {
  window: Window;
  now: Date;
  title: TranslationKey;
  body?: TranslationKey;
  source?: TranslationKey;
  last?: boolean;
}

function TimeRow({ window, now, title, body, source, last }: TimeRowProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const tz = useAppSelector((s) => s.prayer.location.tz);
  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}>
      <View style={styles.rowTop}>
        <AppText variant="title" style={styles.flex}>
          {t(title)}
        </AppText>
        {isWithin(window, now) ? (
          <View style={[styles.now, { backgroundColor: colors.accent }]}>
            <AppText variant="caption" color="onAccent">
              {t('special.now')}
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText variant="label" color="accentText">
        {t('special.range', { from: i18n.timeWithPeriod(window.from, tz), to: i18n.timeWithPeriod(window.to, tz) })}
      </AppText>
      {body ? <AppText>{t(body)}</AppText> : null}
      {source ? (
        <AppText variant="caption" color="textSecondary">
          {t(source)}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sky: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg },
  bar: { flexDirection: 'row', gap: 2, height: 12 },
  firstPart: { flex: 2, borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
  lastPart: { flex: 1, borderTopRightRadius: 6, borderBottomRightRadius: 6 },
  marker: { position: 'absolute', top: -4, width: 20, height: 20, marginLeft: -10, borderRadius: 10, borderWidth: 3, borderColor: palette.night, backgroundColor: palette.white },
  points: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  point: { width: '50%' },
  list: { paddingVertical: spacing.xs },
  intro: { paddingTop: spacing.md },
  row: { paddingVertical: spacing.lg, gap: 2 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  now: { borderRadius: radius.pill, paddingHorizontal: spacing.md },
});
