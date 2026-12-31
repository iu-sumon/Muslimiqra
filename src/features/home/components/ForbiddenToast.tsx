import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, IconButton, MAX_WIDTH, TAB_BAR_SPACE } from '@/components/common';
import { Close, Warning } from '@/components/common/icons';
import type { useForbiddenNow } from '@/features/special/useForbiddenNow';
import { useNow } from '@/hooks/useTicker';
import { useI18n } from '@/i18n';
import { forbiddenBrand, forbiddenRed, ForbiddenTheme, palette, radius, spacing, ThemeOverride } from '@/theme';

const SHOWN_MS = 9000;
const MINUTE = 60_000;

/** Says that prayer is forbidden now. Comes up when the time begins or the app is opened during it, and goes away by itself. */
export function ForbiddenToast({ active }: { active: ReturnType<typeof useForbiddenNow> }) {
  const focused = useIsFocused();
  const key = active ? `${active.name} ${active.to.getTime()}` : null;
  const [seen, setSeen] = useState<string | null>(null);
  const last = useRef(AppState.currentState);
  const visible = !!active && focused && seen !== key;

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setSeen(key), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [visible, key]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && last.current === 'background') setSeen(null);
      if (state !== 'inactive') last.current = state;
    });
    return () => subscription.remove();
  }, []);

  if (!visible) return null;
  return (
    <ForbiddenTheme on>
      <ThemeOverride mode="sky">
        <Message name={active.name} to={active.to} onClose={() => setSeen(key)} />
      </ThemeOverride>
    </ForbiddenTheme>
  );
}

function Message({ name, to, onClose }: { name: string; to: Date; onClose: () => void }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  // Forbidden times end on a whole minute.
  const minutes = Math.max(1, Math.ceil((to.getTime() - useNow(MINUTE).getTime()) / MINUTE));
  return (
    <View style={[styles.place, { bottom: insets.bottom + TAB_BAR_SPACE + spacing.sm }]}>
      <Animated.View entering={FadeInDown.duration(260)} exiting={FadeOutDown.duration(200)} accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.toast}>
        <View style={styles.icon}>
          <Warning size={20} color={palette.white} />
        </View>
        <AppText variant="label" style={styles.text}>
          {name === 'sunset' ? t('home.forbiddenToastAsr') : t('home.forbiddenToast', { n: minutes })}
        </AppText>
        <IconButton icon={Close} size={36} label={t('common.close')} onPress={onClose} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: spacing.lg, pointerEvents: 'box-none' },
  toast: {
    width: '100%',
    maxWidth: MAX_WIDTH - spacing.lg * 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    backgroundColor: forbiddenBrand.shade,
    boxShadow: '0 10px 28px rgba(20,0,0,0.4)',
  },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: forbiddenRed },
  text: { flex: 1, color: palette.white },
});
