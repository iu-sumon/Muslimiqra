import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, ArabicText, BottomSheet, Card, Screen } from '@/components/common';
import { getHadiths } from '@/content';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';

import { MANNERS } from '../data/kids';

export function MannersScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const [openId, setOpenId] = useState<number | null>(null);
  const hadith = openId ? getHadiths().find((h) => h.id === openId) : undefined;
  return (
    <Screen title={t('kids.manners')} subtitle={t('kids.mannersBody')}>
      {MANNERS.map((m) => (
        <Pressable key={m.hadith} accessibilityRole="button" onPress={() => setOpenId(m.hadith)} style={({ pressed }) => pressed && styles.pressed}>
          <Card style={styles.card}>
            <AppText style={styles.picture} maxFontSizeMultiplier={1.1}>
              {m.picture}
            </AppText>
            <View style={styles.flex}>
              <AppText variant="h2">{i18n.pick(m.title)}</AppText>
              <AppText>{i18n.pick(m.body)}</AppText>
              <AppText variant="caption" color="accentText">
                {t('kids.fromHadith', { n: m.hadith })}
              </AppText>
            </View>
          </Card>
        </Pressable>
      ))}
      <BottomSheet visible={!!hadith} onClose={() => setOpenId(null)} title={hadith ? t('hadith.number', { n: hadith.id }) : ''}>
        {hadith ? (
          <>
            <ArabicText size={23}>{hadith.ar}</ArabicText>
            <AppText selectable>{i18n.pick(hadith)}</AppText>
            <AppText variant="caption" color="textSecondary">
              {t('common.source')}: {t('hadith.source', { n: hadith.id })}
            </AppText>
          </>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  picture: { fontSize: 40, lineHeight: 56 },
});
