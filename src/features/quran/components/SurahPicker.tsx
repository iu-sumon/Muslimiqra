import { View } from 'react-native';
import { router } from 'expo-router';

import { BottomSheet } from '@/components/common';
import { surahs } from '@/content';
import { useI18n } from '@/i18n';

import { SurahRow } from './SurahRow';

/** Moves to another surah without going back to the list. */
export function SurahPicker({ visible, current, onClose }: { visible: boolean; current: number; onClose: () => void }) {
  const i18n = useI18n();
  const { t, num } = i18n;
  const choose = (id: number) => {
    onClose();
    if (id !== current) router.replace(`/quran/${id}`);
  };
  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('quran.chooseSurah')}>
      <View>
        {surahs.map((s) => (
          <SurahRow
            key={s.id}
            badge={num(s.id)}
            title={i18n.pick(s)}
            subtitle={`${i18n.pick({ bn: s.meaningBn, en: s.meaningEn })} • ${t('quran.ayahs', { n: s.count })}`}
            arabic={s.ar}
            selected={s.id === current}
            onPress={() => choose(s.id)}
          />
        ))}
      </View>
    </BottomSheet>
  );
}
