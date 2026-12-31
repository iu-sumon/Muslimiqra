import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, BottomSheet, Card, IconButton, ListRow, PrimaryButton, SectionHeader, Stepper } from '@/components/common';
import { Landmark, MapPinned, Minus, Plus, Reset } from '@/components/common/icons';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { dateKeyOf, weekdayOf, zonedParts } from '@/utils/date';

import { nextJamaat } from '../jamaat';
import { mosqueName } from '../names';
import { JAMAATS, setJamaat, type JamaatName, type SavedMosque } from '../slice';

const STEP = 5;
const DAY_MINUTES = 24 * 60;
/** Where the stepper starts, near the usual hour of each congregation. */
const START: Record<JamaatName, number> = { fajr: 330, dhuhr: 810, asr: 990, maghrib: 1095, isha: 1200, jumuah: 810 };

/** The person's own mosques with the congregation times they copied from the board. Works offline. */
export function SavedMosques({ onDirections }: { onDirections: (mosque: SavedMosque) => void }) {
  const i18n = useI18n();
  const { t } = i18n;
  const saved = useAppSelector((s) => s.mosque.saved);
  const tz = useAppSelector((s) => s.prayer.location.tz);
  const now = useNow(60_000);
  const [openId, setOpenId] = useState<string | null>(null);
  const { hour, minute } = zonedParts(now, tz);
  const weekday = weekdayOf(dateKeyOf(now, tz));
  const open = saved.find((m) => m.id === openId);
  if (!saved.length) return null;
  return (
    <View style={styles.group}>
      <SectionHeader title={t('track.savedMosques')} />
      <Card style={styles.list}>
        {saved.map((m, i) => {
          const next = nextJamaat(m.jamaat, hour * 60 + minute, weekday);
          return (
            <ListRow
              key={m.id}
              icon={Landmark}
              title={mosqueName(m, i18n)}
              subtitle={next ? t('track.jamaatNext', { name: t(`prayer.${next.name}`), time: i18n.clock(next.at) }) : t('track.jamaatNone')}
              onPress={() => setOpenId(m.id)}
              last={i === saved.length - 1}
            />
          );
        })}
      </Card>
      <BottomSheet visible={!!open} onClose={() => setOpenId(null)} title={open ? mosqueName(open, i18n) : ''}>
        {open ? (
          <>
            <AppText color="textSecondary">{t('track.jamaatBody')}</AppText>
            <View>
              {JAMAATS.map((name) => (
                <TimeRow key={name} id={open.id} name={name} at={open.jamaat[name]} />
              ))}
            </View>
            <PrimaryButton icon={MapPinned} label={t('track.directions')} onPress={() => onDirections(open)} />
          </>
        ) : null}
      </BottomSheet>
    </View>
  );
}

function TimeRow({ id, name, at }: { id: string; name: JamaatName; at: number | undefined }) {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const label = t(`prayer.${name}`);
  return (
    <View style={styles.row}>
      <AppText variant="label" style={styles.flex}>
        {label}
      </AppText>
      {at === undefined ? null : <IconButton icon={Reset} size={40} label={t('track.clearTime', { name: label })} onPress={() => dispatch(setJamaat({ id, name, at: null }))} />}
      <Stepper
        value={at === undefined ? t('track.notSet') : i18n.clock(at)}
        decreaseIcon={Minus}
        increaseIcon={Plus}
        decreaseLabel={`${label}: ${t('common.decrease')}`}
        increaseLabel={`${label}: ${t('common.increase')}`}
        onChange={(by) => dispatch(setJamaat({ id, name, at: at === undefined ? START[name] : (at + by * STEP + DAY_MINUTES) % DAY_MINUTES }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 },
});
