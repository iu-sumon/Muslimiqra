import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, IconButton, ListRow, PrimaryButton, Screen, SegmentedControl } from '@/components/common';
import { Check, Hands, Share } from '@/components/common/icons';
import { CoveredVerse, type Cover } from '@/features/hifz/components/CoveredVerse';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';

import { DuaSheet } from '../components/DuaSheet';
import { KALIMAS } from '../data/kalimas';
import { toggleKalima } from '../slice';

export function KalimaScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const [dua, setDua] = useState<string | null>(null);
  const [cover, setCover] = useState<Cover>('none');
  const dispatch = useAppDispatch();
  const known = useAppSelector((s) => s.learn.kalimas);
  return (
    <Screen title={t('kalima.title')} subtitle={t('kalima.short')}>
      <Card>
        <AppText color="textSecondary">{t('kalima.note')}</AppText>
      </Card>
      <Card style={styles.card}>
        <View>
          <AppText variant="title">{t('track.kalimaCover')}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t(cover === 'none' ? 'track.knownCount' : 'track.coverHint', { n: known.length })}
          </AppText>
        </View>
        <SegmentedControl
          label={t('track.kalimaCover')}
          options={[
            { value: 'none', label: t('track.coverNone') },
            { value: 'half', label: t('track.coverHalf') },
            { value: 'all', label: t('track.coverAll') },
          ]}
          value={cover}
          onChange={setCover}
        />
      </Card>
      {KALIMAS.map((k) => (
        <Card key={k.id} style={styles.card}>
          <View style={styles.top}>
            <AppText variant="h2" color="accentText" accessibilityRole="header" style={styles.flex}>
              {num(k.id)}. {i18n.pick(k.name)}
            </AppText>
            <IconButton icon={Share} label={`${t('common.share')}: ${i18n.pick(k.name)}`} onPress={() => shareText([k.ar, i18n.pick(k.say), i18n.pick(k.meaning)].join('\n\n'))} />
          </View>
          <CoveredVerse key={cover} arabic={k.ar} size={27} cover={cover} />
          <View>
            <AppText variant="caption" color="textSecondary">
              {t('kalima.say')}
            </AppText>
            <AppText>{i18n.pick(k.say)}</AppText>
          </View>
          <View>
            <AppText variant="caption" color="textSecondary">
              {t('kalima.meaning')}
            </AppText>
            <AppText>{i18n.pick(k.meaning)}</AppText>
          </View>
          <View style={[styles.basis, { borderLeftColor: colors.accent }]}>
            <AppText variant="caption" color="textSecondary">
              {t('common.source')}: {i18n.pick(k.basis)}
            </AppText>
          </View>
          <PrimaryButton kind="soft" icon={known.includes(k.id) ? Check : undefined} label={known.includes(k.id) ? t('track.known') : t('names.mark')} onPress={() => dispatch(toggleKalima(k.id))} />
          {k.related ? <ListRow icon={Hands} title={t('kalima.related')} onPress={() => setDua(k.related ?? null)} last /> : null}
        </Card>
      ))}
      <DuaSheet duaKey={dua} title={t('kalima.related')} onClose={() => setDua(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center' },
  basis: { borderLeftWidth: 2, paddingLeft: spacing.md },
});
