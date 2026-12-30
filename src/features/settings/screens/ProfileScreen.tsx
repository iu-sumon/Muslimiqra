import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { AppText, BottomSheet, Card, ListRow, PrimaryButton, Screen, SectionHeader, SwitchRow } from '@/components/common';
import { Bell, Book, Calculator, ChevronRight, Database, Info, Layers, Pin, Shield, Sliders, User } from '@/components/common/icons';
import { ClockSwitcher, ColorSwitcher, LanguageSwitcher, ThemeSwitcher } from '@/components/forms/switchers';
import { TextField } from '@/components/forms/TextField';
import { useToday } from '@/features/prayer/hooks';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing, useTheme } from '@/theme';
import { addDays } from '@/utils/date';
import { firstLetter } from '@/utils/text';

import { updateSettings } from '../slice';

export function ProfileScreen() {
  const i18n = useI18n();
  const { t } = i18n;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { name, haptics } = useAppSelector((s) => s.settings);
  const location = useAppSelector((s) => s.prayer.location);
  const notificationsOn = useAppSelector((s) => s.notifications.enabled);
  const [editing, setEditing] = useState(false);

  return (
    <Screen root title={t('nav.profile')}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name ? `${name}. ${t('settings.editName')}` : t('settings.guest')}
        onPress={() => setEditing(true)}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card style={styles.profile}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            {name ? (
              <AppText variant="h1" maxFontSizeMultiplier={1.1} style={{ color: colors.onAccent }}>
                {firstLetter(name)}
              </AppText>
            ) : (
              <User size={26} color={colors.onAccent} />
            )}
          </View>
          <View style={styles.flex}>
            <AppText variant="h2">{name || t('settings.guest')}</AppText>
            <AppText variant="caption" color="textSecondary">
              {name ? t('settings.editName') : t('settings.namePlaceholder')}
            </AppText>
          </View>
          <ChevronRight size={20} color={colors.textSecondary} />
        </Card>
      </Pressable>
      <Stats />

      <SectionHeader title={t('settings.appearance')} />
      <Card style={styles.stack}>
        <AppText variant="label">{t('settings.language')}</AppText>
        <LanguageSwitcher />
        <AppText variant="label">{t('settings.color')}</AppText>
        <ColorSwitcher />
        <AppText variant="caption" color="textSecondary">
          {t('settings.colorNote')}
        </AppText>
        <AppText variant="label">{t('settings.theme')}</AppText>
        <ThemeSwitcher />
        <AppText variant="label">{t('settings.clock')}</AppText>
        <ClockSwitcher />
        <SwitchRow title={t('settings.haptics')} value={haptics} onChange={(v) => dispatch(updateSettings({ haptics: v }))} last />
      </Card>

      <SectionHeader title={t('settings.worship')} />
      <Card style={styles.list}>
        <ListRow icon={Bell} title={t('settings.notifications')} value={t(notificationsOn ? 'common.on' : 'common.off')} onPress={() => router.push('/settings/notifications')} />
        <ListRow icon={Pin} title={t('prayer.location')} value={i18n.pick(location)} onPress={() => router.push('/settings/location')} />
        <ListRow icon={Calculator} title={t('prayer.settings')} onPress={() => router.push('/settings/calculation')} />
        <ListRow icon={Book} title={t('quran.settings')} onPress={() => router.push('/settings/reading')} />
        <ListRow icon={Layers} title={t('qaza.title')} onPress={() => router.push('/qaza')} />
        <ListRow icon={Sliders} title={t('home.customize')} onPress={() => router.push('/settings/home')} last />
      </Card>

      <SectionHeader title={t('settings.dataSection')} />
      <Card style={styles.list}>
        <ListRow icon={Database} title={t('settings.backup')} onPress={() => router.push('/settings/backup')} />
        <ListRow icon={Shield} title={t('settings.privacy')} onPress={() => router.push('/settings/privacy')} />
        <ListRow icon={Info} title={t('settings.about')} onPress={() => router.push('/settings/about')} last />
      </Card>

      <BottomSheet visible={editing} onClose={() => setEditing(false)} title={t('settings.editName')}>
        <NameForm current={name} onDone={() => setEditing(false)} />
      </BottomSheet>
    </Screen>
  );
}

function Stats() {
  const i18n = useI18n();
  const { t, num } = i18n;
  const today = useToday();
  const log = useAppSelector((s) => s.prayer.log);
  const dhikr = useAppSelector((s) => s.tasbih.history[today]);
  const bookmarks = useAppSelector((s) => s.quran.bookmarks.length);
  const prayers = Array.from({ length: 7 }, (_, i) => log[addDays(today, -i)]?.length ?? 0).reduce((a, b) => a + b, 0);
  const stats = [
    { label: t('settings.statPrayers'), value: num(`${prayers}/35`) },
    { label: t('settings.statDhikr'), value: i18n.decimal(Object.values(dhikr ?? {}).reduce((a, b) => a + b, 0)) },
    { label: t('settings.statBookmarks'), value: num(bookmarks) },
  ];
  return (
    <View style={styles.stats}>
      {stats.map((s) => (
        <Card key={s.label} style={styles.stat}>
          <AppText variant="h2" color="accentText">
            {s.value}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {s.label}
          </AppText>
        </Card>
      ))}
    </View>
  );
}
const schema = z.object({ name: z.string().trim().max(40) });

function NameForm({ current, onDone }: { current: string; onDone: () => void }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: current } });
  const submit = handleSubmit(({ name }) => {
    dispatch(updateSettings({ name }));
    onDone();
  });
  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            label={t('settings.name')}
            placeholder={t('settings.namePlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            autoFocus
            autoComplete="name"
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
            error={formState.errors.name && t('settings.nameTooLong')}
          />
        )}
      />
      <PrimaryButton label={t('common.save')} onPress={() => void submit()} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, padding: spacing.md },
  stack: { gap: spacing.sm },
  list: { paddingVertical: spacing.xs },
});
