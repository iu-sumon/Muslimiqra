import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText, Checkbox, IconButton, MAX_WIDTH, PrimaryButton, SegmentedControl } from '@/components/common';
import { ChevronLeft } from '@/components/common/icons';
import { ClockSwitcher, LANGUAGES } from '@/components/forms/switchers';
import { CityPicker } from '@/features/prayer/components/CityPicker';
import { Sky } from '@/features/prayer/components/Sky';
import { usePrayerMoment } from '@/features/prayer/hooks';
import { updateCalculation } from '@/features/prayer/slice';
import { TIME_NAMES, type AsrRule } from '@/features/prayer/types';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { palette, radius, spacing, useTheme } from '@/theme';

import { updateSettings } from '../slice';

const STEPS = 3;

/** First run: language, place, then a check of the resulting times. Everything is already filled in. */
export function WelcomeScreen() {
  const { t } = useI18n();
  const { colors, isDark, brand } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step === 0) return;
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep(step - 1);
      return true;
    });
    return () => handler.remove();
  }, [step]);

  const next = () => {
    if (step < STEPS - 1) return setStep(step + 1);
    dispatch(updateSettings({ onboarded: true }));
    router.replace('/');
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <StatusBar style={(step === 0 ? brand.skyIsDark : isDark) ? 'light' : 'dark'} />
      {step === 0 ? <LanguageStep /> : null}
      {step > 0 ? (
        <View style={[styles.head, { paddingTop: insets.top + spacing.sm }]}>
          <IconButton icon={ChevronLeft} tone="surface" label={t('common.back')} onPress={() => setStep(step - 1)} />
          <AppText variant="h2" accessibilityRole="header" style={styles.flex}>
            {t(step === 1 ? 'welcome.placeTitle' : 'welcome.readyTitle')}
          </AppText>
        </View>
      ) : null}
      {step === 1 ? <CityPicker onChosen={next} /> : null}
      {step === 2 ? <TimesStep /> : null}

      <View style={[styles.foot, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View accessible accessibilityLabel={t('welcome.step', { n: step + 1, total: STEPS })} style={styles.dots}>
          {Array.from({ length: STEPS }, (_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotNow, { backgroundColor: i === step ? colors.accent : colors.track }]} />
          ))}
        </View>
        <PrimaryButton label={t(step === STEPS - 1 ? 'welcome.start' : 'welcome.continue')} onPress={next} />
      </View>
    </View>
  );
}

function LanguageStep() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  return (
    <ScrollView style={styles.fill} contentContainerStyle={styles.grow}>
      <Sky style={[styles.intro, { paddingTop: insets.top + spacing.huge }]}>
        <Mark />
        <IntroText />
      </Sky>
      <View style={styles.column}>
        <View>
          <AppText variant="h2" accessibilityRole="header">
            {t('welcome.languageTitle')}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('welcome.languageBody')}
          </AppText>
        </View>
        <View accessibilityRole="radiogroup" style={styles.languages}>
          {LANGUAGES.map((l) => {
            const selected = l.value === lang;
            return (
              <Pressable
                key={l.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={l.label}
                onPress={() => dispatch(updateSettings({ language: l.value }))}
                style={[styles.language, { backgroundColor: colors.surface, borderColor: selected ? colors.accent : 'transparent' }]}
              >
                <AppText variant="title" style={styles.flex}>
                  {l.label}
                </AppText>
                <Checkbox checked={selected} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

function IntroText() {
  const { t } = useI18n();
  return (
    <View>
      <AppText variant="h1" align="center">
        {t('home.greeting')}
      </AppText>
      <AppText color="textSecondary" align="center">
        {t('about.body')}
      </AppText>
    </View>
  );
}

/** The app mark: the day's arc over a crescent. */
function Mark() {
  const ink = useTheme().colors.text;
  return (
    <Svg width={168} height={112} viewBox="0 0 168 112">
      <Path d="M 12 92 A 72 72 0 0 1 156 92" stroke={ink} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Path d="M 12 92 A 72 72 0 0 1 120 29.65" stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Circle cx={120} cy={29.65} r={11} fill={palette.gold} />
      <Path d="M 98 98 A 27 27 0 1 1 92.6 51.2 A 22 22 0 1 0 98 98 Z" fill={ink} />
    </Svg>
  );
}

function TimesStep() {
  const i18n = useI18n();
  const { t } = i18n;
  const dispatch = useAppDispatch();
  const { location, calculation } = useAppSelector((s) => s.prayer);
  const { times } = usePrayerMoment();
  const asr: { value: AsrRule; label: string }[] = [
    { value: 'hanafi', label: t('prayer.hanafi') },
    { value: 'shafi', label: t('prayer.shafi') },
  ];
  return (
    <ScrollView style={styles.fill} contentContainerStyle={styles.column}>
      <AppText color="textSecondary">{t('welcome.readyBody')}</AppText>
      <Sky style={styles.preview}>
        <AppText variant="h2">{i18n.pick(location)}</AppText>
        <AppText variant="caption" color="textSecondary">
          {t(`methods.${calculation.method}`)}
        </AppText>
        <View style={styles.times}>
          {TIME_NAMES.map((name) => (
            <View key={name} accessible style={styles.time}>
              <AppText variant="caption" color="textSecondary">
                {t(`prayer.${name}`)}
              </AppText>
              <AppText variant="title">{i18n.timeWithPeriod(times[name], location.tz)}</AppText>
            </View>
          ))}
        </View>
      </Sky>
      <AppText variant="label">{t('prayer.asrRule')}</AppText>
      <SegmentedControl label={t('prayer.asrRule')} options={asr} value={calculation.asr} onChange={(value) => dispatch(updateCalculation({ asr: value }))} />
      <AppText variant="label">{t('settings.clock')}</AppText>
      <ClockSwitcher />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  column: { padding: spacing.lg, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  intro: { flexGrow: 1, minHeight: 340, alignItems: 'center', justifyContent: 'center', gap: spacing.xl, padding: spacing.xxl, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  languages: { gap: spacing.sm },
  language: { flexDirection: 'row', alignItems: 'center', minHeight: 60, borderRadius: radius.md, borderWidth: 2, paddingHorizontal: spacing.lg },
  preview: { borderRadius: radius.xl, padding: spacing.xl },
  times: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, marginTop: spacing.lg },
  time: { width: '33.33%' },
  foot: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotNow: { width: 24 },
});
