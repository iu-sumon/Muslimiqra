import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText, BottomSheet, IconButton, MAX_WIDTH, RadioList } from '@/components/common';
import { Close, Pause, Play, Repeat, SkipBack, SkipForward, Timer } from '@/components/common/icons';
import { getSurahMeta } from '@/content';
import { useI18n } from '@/i18n';
import { useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { RECITERS } from '../constants';
import { skip, sleepAfter, stop, togglePlay, toggleRepeat, useRecitation } from '../recitation';

const SLEEP = [0, 10, 20, 30, 45, 60] as const;

export function PlayerBar({ bottom }: { bottom: number }) {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const reciterId = useAppSelector((s) => s.quran.prefs.reciterId);
  const state = useRecitation();
  const [sleeping, setSleeping] = useState(false);
  const [minutes, setMinutes] = useState(0);
  if (!state) return null;

  const surah = getSurahMeta(state.surah);
  const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  // The phone's own clock, since the listener is where the phone is.
  const clock = (at: number) => i18n.timeWithPeriod(new Date(at), null);
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom }]}>
      <View style={[styles.bar, { backgroundColor: colors.elevated, borderColor: colors.border }]}>
        <View style={styles.info}>
          <AppText variant="label" numberOfLines={1}>
            {t('quran.ayahRef', { surah: i18n.pick(surah), ayah: `${state.surah}:${state.ayah}` })}
          </AppText>
          <AppText variant="caption" numberOfLines={2} color={state.failed ? 'danger' : 'textSecondary'} accessibilityLiveRegion="polite">
            {state.failed
              ? t('quran.audioOffline')
              : [state.range ? t('track.rangeOn', state.range) : i18n.pick(reciter), state.sleepAt && t('track.sleepOn', { time: clock(state.sleepAt) })].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        <IconButton icon={Close} size={40} label={t('quran.stop')} onPress={stop} />
        <View style={styles.controls}>
          <IconButton icon={Repeat} label={t(state.repeat ? 'quran.repeatOn' : 'quran.repeatOff')} onPress={toggleRepeat} tone={state.repeat ? 'accent' : 'plain'} size={40} />
          <IconButton icon={SkipBack} label={t('quran.previous')} onPress={() => skip(-1)} disabled={state.ayah <= 1} />
          {state.loading ? (
            <View style={[styles.busy, { backgroundColor: colors.accent }]}>
              <ActivityIndicator color={colors.onAccent} accessibilityLabel={t('common.loading')} />
            </View>
          ) : (
            <IconButton icon={state.playing ? Pause : Play} label={t(state.playing ? 'quran.pause' : 'quran.play')} onPress={togglePlay} tone="accent" size={52} />
          )}
          <IconButton icon={SkipForward} label={t('quran.next')} onPress={() => skip(1)} disabled={state.ayah >= surah.count} />
          <IconButton icon={Timer} label={state.sleepAt ? `${t('track.sleep')}: ${t('track.sleepOn', { time: clock(state.sleepAt) })}` : t('track.sleep')} onPress={() => setSleeping(true)} tone={state.sleepAt ? 'accent' : 'plain'} size={40} />
        </View>
      </View>
      <BottomSheet visible={sleeping} onClose={() => setSleeping(false)} title={t('track.sleep')}>
        <RadioList
          options={SLEEP.map((value) => ({ value: value as number, label: value ? t('track.sleepMinutes', { n: value }) : t('track.sleepOff') }))}
          value={state.sleepAt ? minutes : 0}
          onChange={(n) => {
            setMinutes(n);
            sleepAfter(n || null);
            setSleeping(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, paddingHorizontal: spacing.md, alignItems: 'center' },
  bar: {
    width: '100%',
    maxWidth: MAX_WIDTH - 40,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
  },
  info: { flex: 1 },
  controls: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  busy: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
