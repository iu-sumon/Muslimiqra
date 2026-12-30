import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, ArabicText, Card, IconButton, ListRow, Screen } from '@/components/common';
import { Hands, Share } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { shareText } from '@/services/share';
import { spacing, useTheme } from '@/theme';

import { DuaSheet } from '../components/DuaSheet';
import { KALIMAS } from '../data/kalimas';

export function KalimaScreen() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const { colors } = useTheme();
  const [dua, setDua] = useState<string | null>(null);
  return (
    <Screen title={t('kalima.title')} subtitle={t('kalima.short')}>
      <Card>
        <AppText color="textSecondary">{t('kalima.note')}</AppText>
      </Card>
      {KALIMAS.map((k) => (
        <Card key={k.id} style={styles.card}>
          <View style={styles.top}>
            <AppText variant="h2" color="accentText" accessibilityRole="header" style={styles.flex}>
              {num(k.id)}. {i18n.pick(k.name)}
            </AppText>
            <IconButton icon={Share} label={`${t('common.share')}: ${i18n.pick(k.name)}`} onPress={() => shareText([k.ar, i18n.pick(k.say), i18n.pick(k.meaning)].join('\n\n'))} />
          </View>
          <ArabicText size={27}>{k.ar}</ArabicText>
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
