import { StyleSheet } from 'react-native';

import { AppText, ArabicText, Card, ListRow, RadioList, Screen, SectionHeader, SegmentedControl, Stepper, SwitchRow } from '@/components/common';
import { Minus, Plus } from '@/components/common/icons';
import { getVerse } from '@/content';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { LOCAL_TRANSLATION, RECITERS, TAFSIRS, TRANSLATIONS } from '../constants';
import { stop } from '../recitation';
import { updateQuranPrefs } from '../slice';

const SAMPLE = [94, 5] as const;

export function ReadingSettingsScreen() {
  const i18n = useI18n();
  const { t, num, lang } = i18n;
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.quran.prefs);
  const sample = getVerse(...SAMPLE);
  const tafsirKey = lang === 'bn' ? 'tafsirBn' : 'tafsirEn';
  const sizeRow = (key: 'arabicSize' | 'translationSize', min: number, max: number, step: number, last?: boolean) => (
    <ListRow
      title={t(`quran.${key}`)}
      last={last}
      right={
        <Stepper
          value={num(prefs[key])}
          decreaseIcon={Minus}
          increaseIcon={Plus}
          decreaseLabel={`${t(`quran.${key}`)}: ${t('common.decrease')}`}
          increaseLabel={`${t(`quran.${key}`)}: ${t('common.increase')}`}
          canDecrease={prefs[key] > min}
          canIncrease={prefs[key] < max}
          onChange={(by) => dispatch(updateQuranPrefs({ [key]: prefs[key] + by * step }))}
        />
      }
    />
  );
  const translations = [
    { value: 'local' as 'local' | number, label: t('quran.localTranslation', { name: LOCAL_TRANSLATION[lang] }) },
    ...TRANSLATIONS.filter((x) => x.lang === lang).map((x) => ({ value: x.id as 'local' | number, label: x.name })),
  ];
  const selected = translations.some((x) => x.value === prefs.translationId) ? prefs.translationId : 'local';

  return (
    <Screen title={t('quran.settings')}>
      <Card style={styles.sample}>
        <ArabicText size={prefs.arabicSize}>{sample.ar}</ArabicText>
        {prefs.showTranslation ? (
          <AppText style={{ fontSize: prefs.translationSize, lineHeight: prefs.translationSize * 1.8 }}>{i18n.pick(sample)}</AppText>
        ) : null}
      </Card>
      <Card style={styles.list}>
        {sizeRow('arabicSize', 20, 48, 2)}
        {sizeRow('translationSize', 12, 28, 1)}
        <SwitchRow title={t('quran.showTranslation')} value={prefs.showTranslation} onChange={(showTranslation) => dispatch(updateQuranPrefs({ showTranslation }))} />
        <SwitchRow
          title={t('quran.showTransliteration')}
          value={prefs.showTransliteration}
          onChange={(showTransliteration) => dispatch(updateQuranPrefs({ showTransliteration }))}
          last
        />
      </Card>
      <SectionHeader title={t('quran.readerTheme')} />
      <SegmentedControl
        label={t('quran.readerTheme')}
        options={[
          { value: 'app', label: t('quran.themeApp') },
          { value: 'light', label: t('quran.themeLight') },
          { value: 'dark', label: t('quran.themeDark') },
        ]}
        value={prefs.readerTheme}
        onChange={(readerTheme) => dispatch(updateQuranPrefs({ readerTheme }))}
      />
      <SectionHeader title={t('quran.reciter')} />
      <Card style={styles.list}>
        <RadioList
          options={RECITERS.map((r) => ({ value: r.id as number, label: i18n.pick(r) as string }))}
          value={prefs.reciterId}
          onChange={(reciterId) => {
            stop();
            dispatch(updateQuranPrefs({ reciterId }));
          }}
        />
      </Card>
      <SectionHeader title={t('quran.translation')} />
      <Card style={styles.list}>
        <RadioList options={translations} value={selected} onChange={(translationId) => dispatch(updateQuranPrefs({ translationId }))} />
      </Card>
      <SectionHeader title={t('quran.tafsirSource')} />
      <Card style={styles.list}>
        <RadioList options={TAFSIRS[lang].map((x) => ({ value: x.id as number, label: x.name }))} value={prefs[tafsirKey]} onChange={(id) => dispatch(updateQuranPrefs({ [tafsirKey]: id }))} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ sample: { gap: spacing.md }, list: { paddingVertical: spacing.xs } });
