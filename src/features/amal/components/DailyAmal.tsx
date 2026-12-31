import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Ring } from '@/components/cards/Ring';
import { AppText, BottomSheet, Card, Checkbox, IconButton, ProgressBar } from '@/components/common';
import { Book, Hands, Heart, Leaf, Moon, Sliders, Sun, type LucideIcon } from '@/components/common/icons';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { radius, spacing, useTheme } from '@/theme';

import { amalProgress, UNITS, type AmalProgress } from '../progress';
import { toggleAmal, type AmalId } from '../slice';
import { AmalDetails } from './AmalDetails';
import { AmalTargets } from './AmalTargets';

const ICONS: Record<AmalId, LucideIcon> = { morning: Sun, evening: Moon, quran: Book, durood: Heart, istighfar: Leaf, dua: Hands };

/** Today's worship, each part with the person's own target. */
export const DailyAmal = memo(function DailyAmal() {
  const { t, num } = useI18n();
  const today = useToday();
  const amal = useAppSelector((s) => s.amal);
  const [sheet, setSheet] = useState<'targets' | 'details' | null>(null);
  // Stays set while the sheet slides away, so it does not empty on the way down.
  const [chosen, setChosen] = useState<AmalId>('morning');
  const items = amalProgress(amal, today);
  const done = items.filter((a) => a.done).length;
  const part = items.reduce((sum, a) => sum + a.part, 0) / items.length;
  const shown = items.find((a) => a.id === chosen);
  const close = () => setSheet(null);

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Ring value={part} size={58}>
          <AppText variant="label" maxFontSizeMultiplier={1.1}>
            {num(`${Math.floor(part * 100)}%`)}
          </AppText>
        </Ring>
        <View style={styles.flex}>
          <AppText variant="h2" accessibilityRole="header">
            {t('home.amal')}
          </AppText>
          <AppText variant="caption" color="textSecondary" accessibilityLiveRegion="polite">
            {done === items.length ? t('amal.allDone') : t('home.amalDone', { done, total: items.length })}
          </AppText>
        </View>
        <IconButton icon={Sliders} tone="surface" label={t('amal.setTargets')} onPress={() => setSheet('targets')} />
      </View>
      <View style={styles.grid}>
        {items.map((item) => (
          <AmalTile
            key={item.id}
            item={item}
            today={today}
            onOpen={() => {
              setChosen(item.id);
              setSheet('details');
            }}
          />
        ))}
      </View>
      <BottomSheet visible={sheet === 'targets'} onClose={close} title={t('amal.targets')}>
        <AmalTargets today={today} />
      </BottomSheet>
      <BottomSheet visible={sheet === 'details'} onClose={close} title={t(`amal.${chosen}`)}>
        {shown ? <AmalDetails key={shown.id} item={shown} today={today} onClose={close} /> : null}
      </BottomSheet>
    </Card>
  );
});

function AmalTile({ item, today, onOpen }: { item: AmalProgress; today: string; onOpen: () => void }) {
  const { t, num } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const { id, count, target, done } = item;
  const Icon = ICONS[id];
  const name = t(`amal.${id}`);
  // Ticked by hand means all of it, whatever was counted.
  const amount = t(`amal.${UNITS[id]}`, { n: `${num(done ? Math.max(count, target) : count)}/${num(target)}` });
  return (
    <View style={[styles.tile, { backgroundColor: done ? colors.accentSoft : colors.elevated }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${name}, ${amount}`} accessibilityHint={t('amal.hint')} onPress={onOpen} style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
        <View style={[styles.icon, { backgroundColor: done ? colors.accent : colors.surface }]}>
          <Icon size={19} color={done ? colors.onAccent : colors.accentText} />
        </View>
        <View style={styles.name}>
          <AppText variant="label">{name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {amount}
          </AppText>
        </View>
        <ProgressBar value={item.part} height={5} />
      </Pressable>
      <Pressable
        accessibilityRole="checkbox"
        aria-checked={done}
        accessibilityLabel={name}
        hitSlop={4}
        onPress={() => {
          // What was counted is only cleared from the details, so a stray tap cannot lose it.
          if (item.reached) return onOpen();
          if (done) haptics.tap();
          else haptics.success();
          dispatch(toggleAmal({ date: today, id }));
        }}
        style={styles.check}
      >
        <Checkbox checked={done} size={26} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexGrow: 1, flexBasis: '46%', borderRadius: radius.lg },
  open: { flex: 1, padding: spacing.md, gap: spacing.sm },
  pressed: { opacity: 0.7 },
  icon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  // Fills the tile, so the bars of a row stay level when one name takes two lines.
  name: { flex: 1 },
  check: { position: 'absolute', top: 6, right: 6, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
