import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ProgressCard } from '@/components/cards/ProgressCard';
import { AppText, Card, Checkbox, ListRow, PrimaryButton, Screen, SectionHeader, SegmentedControl } from '@/components/common';
import { Book, Calendar, Counter, Hands, Reset, Warning } from '@/components/common/icons';
import { upcomingEvents } from '@/features/calendar/utils/events';
import { getByKey } from '@/features/dua/data';
import { useToday } from '@/features/prayer/hooks';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import { toEpochDay } from '@/utils/date';

import { Trip } from '../components/Trip';
import { DuaSheet } from '../components/DuaSheet';
import { HAJJ, IHRAM_LIMITS, PREPARE, UMRAH, type Rite } from '../data/rites';
import { clearRites, toggleRite } from '../slice';

type Tab = 'umrah' | 'hajj' | 'prep';

export function HajjScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const haptics = useHaptics();
  const today = useToday();
  const offset = useAppSelector((s) => s.settings.hijriOffset);
  const done = useAppSelector((s) => s.learn.rites);
  const [tab, setTab] = useState<Tab>('umrah');
  const [dua, setDua] = useState<string | null>(null);

  const ids = (tab === 'prep' ? PREPARE : tab === 'hajj' ? HAJJ : UMRAH).map((x) => x.id);
  const count = ids.filter((id) => done.includes(id)).length;
  const next = upcomingEvents(today, offset, 20).find((e) => e.id === 'hajj');
  const days = next ? toEpochDay(next.date) - toEpochDay(today) : 0;
  const toggle = (id: string) => {
    if (done.includes(id)) haptics.tap();
    else haptics.success();
    dispatch(toggleRite(id));
  };

  return (
    <Screen title={t('hajj.title')} subtitle={t('hajj.short')}>
      <SegmentedControl
        label={t('hajj.title')}
        options={[
          { value: 'umrah', label: t('hajj.umrah') },
          { value: 'hajj', label: t('hajj.hajj') },
          { value: 'prep', label: t('hajj.prepare') },
        ]}
        value={tab}
        onChange={setTab}
      />
      <ProgressCard title={t('hajj.progress', { done: count, total: ids.length })} detail={t(tab === 'umrah' ? 'hajj.umrahBody' : tab === 'hajj' ? 'hajj.hajjBody' : 'hajj.prepareBody')} value={count / ids.length} />

      {tab === 'hajj' && next ? (
        <Card style={styles.list}>
          <ListRow icon={Calendar} title={days ? t('hajj.countdown', { n: days }) : t('hajj.startsToday')} subtitle={t('hajj.countdownBody', { date: i18n.date(next.date) })} last />
        </Card>
      ) : null}

      {tab === 'prep' ? <Trip /> : null}
      {tab === 'prep' ? (
        <Card style={styles.list}>
          {PREPARE.map((item, i) => (
            <CheckRow key={item.id} title={i18n.pick(item.text)} checked={done.includes(item.id)} onPress={() => toggle(item.id)} last={i === PREPARE.length - 1} />
          ))}
        </Card>
      ) : (
        (tab === 'hajj' ? HAJJ : UMRAH).map((rite) => <RiteCard key={rite.id} rite={rite} checked={done.includes(rite.id)} onToggle={() => toggle(rite.id)} onDua={setDua} />)
      )}

      {tab === 'prep' ? null : (
        <Card style={styles.list}>
          <ListRow icon={Counter} title={t('hajj.counter')} subtitle={t('hajj.counterBody')} onPress={() => router.push('/hajj/counter')} last />
        </Card>
      )}

      {tab === 'hajj' ? (
        <>
          <SectionHeader title={t('hajj.types')} />
          <Card style={styles.card}>
            {(['tamattu', 'qiran', 'ifrad'] as const).map((type) => (
              <View key={type}>
                <AppText variant="title">{t(`hajj.${type}`)}</AppText>
                <AppText color="textSecondary">{t(`hajj.${type}Body`)}</AppText>
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <SectionHeader title={t('hajj.limits')} />
      <Card style={styles.card}>
        {IHRAM_LIMITS.map((limit) => (
          <View key={limit.en} style={styles.limit}>
            <Bullet />
            <AppText style={styles.flex}>{i18n.pick(limit)}</AppText>
          </View>
        ))}
        <AppText variant="caption" color="textSecondary">
          {t('hajj.limitsRef')}
        </AppText>
      </Card>

      <SectionHeader title={t('hajj.women')} />
      <Card style={styles.card}>
        <AppText>{t('hajj.womenBody')}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('hajj.womenRef')}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText>{t('hajj.reward')}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t('hajj.rewardRef')}
        </AppText>
      </Card>
      <Card style={styles.list}>
        <ListRow icon={Warning} title={t('hajj.differ')} subtitle={t('hajj.differBody')} last />
      </Card>
      <PrimaryButton kind="soft" icon={Reset} label={t('hajj.clear')} disabled={!count} onPress={() => dispatch(clearRites(`${tab}.`))} />
      <DuaSheet duaKey={dua} onClose={() => setDua(null)} />
    </Screen>
  );
}

function Bullet() {
  const { colors } = useTheme();
  return <View style={[styles.bullet, { backgroundColor: colors.accentText }]} />;
}

interface CheckRowProps {
  title: string;
  caption?: string;
  checked: boolean;
  onPress: () => void;
  last?: boolean;
}

function CheckRow({ title, caption, checked, onPress, last }: CheckRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.check, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }, pressed && styles.pressed]}
    >
      <View style={styles.flex}>
        {caption ? (
          <AppText variant="caption" color="accentText">
            {caption}
          </AppText>
        ) : null}
        <AppText variant={caption === undefined ? 'label' : 'h2'}>{title}</AppText>
      </View>
      <Checkbox checked={checked} />
    </Pressable>
  );
}

function RiteCard({ rite, checked, onToggle, onDua }: { rite: Rite; checked: boolean; onToggle: () => void; onDua: (key: string) => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const index = [...UMRAH, ...HAJJ].filter((r) => r.id.split('.')[0] === rite.id.split('.')[0]).findIndex((r) => r.id === rite.id) + 1;
  return (
    <Card style={styles.card}>
      <CheckRow title={`${num(index)}. ${i18n.pick(rite.title)}`} caption={rite.day ? i18n.pick(rite.day) : ''} checked={checked} onPress={onToggle} last />
      {i18n.pick(rite.steps).map((step) => (
        <View key={step} style={styles.limit}>
          <Bullet />
          <AppText style={styles.flex}>{step}</AppText>
        </View>
      ))}
      <AppText variant="caption" color="textSecondary">
        {t('common.source')}: {i18n.pick(rite.source)}
      </AppText>
      {rite.duas || rite.verse || rite.counter ? (
        <View>
          {rite.duas?.map((key) => (
            <ListRow key={key} icon={Hands} title={t('hajj.openDua')} subtitle={shorten(i18n.pick(getByKey(key) ?? { bn: '', en: '' }))} onPress={() => onDua(key)} last={!rite.verse && !rite.counter} />
          ))}
          {rite.verse ? <ListRow icon={Book} title={t('hajj.openVerse', { ref: rite.verse.join(':') })} onPress={() => router.push(`/quran/${rite.verse?.[0]}?ayah=${rite.verse?.[1]}`)} last={!rite.counter} /> : null}
          {rite.counter ? <ListRow icon={Counter} title={t('hajj.counter')} onPress={() => router.push(`/hajj/counter?kind=${rite.counter}`)} last /> : null}
        </View>
      ) : null}
    </Card>
  );
}

/** Cuts at a space, so no Bangla letter is ever split. */
const shorten = (text: string, limit = 70) => (text.length <= limit ? text : `${text.slice(0, text.lastIndexOf(' ', limit))}…`);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  card: { gap: spacing.md },
  list: { paddingVertical: spacing.xs },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm },
  limit: { flexDirection: 'row', gap: spacing.md },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 11 },
});
