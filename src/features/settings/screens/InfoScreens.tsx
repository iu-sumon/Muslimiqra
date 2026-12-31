import { Image, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';

import { AppText, Card, ListRow, Logo, Screen, SectionHeader } from '@/components/common';
import { Book, Clock, Hands, Offline, Pin, Scroll, Star, Shield, Words } from '@/components/common/icons';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

export function PrivacyScreen() {
  const { t } = useI18n();
  return (
    <Screen title={t('settings.privacy')}>
      <Card style={styles.list}>
        <ListRow icon={Shield} title={t('privacy.local')} subtitle={t('privacy.localBody')} />
        <ListRow icon={Pin} title={t('privacy.location')} subtitle={t('privacy.locationBody')} />
        <ListRow icon={Offline} title={t('privacy.network')} subtitle={t('privacy.networkBody')} last />
      </Card>
    </Screen>
  );
}

export function AboutScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Screen title={t('settings.about')} subtitle={t('about.version', { n: Constants.expoConfig?.version ?? '' })}>
      <View style={styles.app}>
        <Logo size={112} />
        <AppText variant="h1" align="center">
          {t('common.appName')}
        </AppText>
        <AppText color="textSecondary" align="center">
          {t('about.body')}
        </AppText>
      </View>
      <SectionHeader title={t('about.developer')} />
      <Card style={styles.developer}>
        {/* The name beside it says who this is. */}
        <Image source={require('@assets/developer.jpg')} aria-hidden style={[styles.photo, { borderColor: colors.accent }]} />
        <View accessible style={styles.flex}>
          <AppText variant="title">{t('about.developerName')}</AppText>
          <AppText color="accentText">{t('about.developerRole')}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('about.developerCompany')}
          </AppText>
        </View>
      </Card>
      <SectionHeader title={t('about.sources')} />
      <Card style={styles.list}>
        <ListRow icon={Book} title={t('about.quranText')} subtitle={t('about.quranTextBody')} />
        <ListRow icon={Words} title={t('about.translations')} subtitle={t('about.translationsBody')} />
        <ListRow icon={Hands} title={t('about.duas')} subtitle={t('about.duasBody')} />
        <ListRow icon={Scroll} title={t('about.hadithSource')} subtitle={t('about.hadithBody')} />
        <ListRow icon={Star} title={t('about.namesAudio')} subtitle={t('about.namesAudioBody')} />
        <ListRow icon={Clock} title={t('about.times')} subtitle={t('about.timesBody')} />
        <ListRow icon={Pin} title={t('about.cities')} subtitle={t('about.citiesBody')} last />
      </Card>
      <AppText variant="caption" color="textSecondary">
        {t('about.disclaimer')}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  app: { alignItems: 'center', gap: spacing.sm },
  list: { paddingVertical: spacing.xs },
  developer: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  photo: { width: 84, height: 84, borderRadius: 42, borderWidth: 2 },
});
