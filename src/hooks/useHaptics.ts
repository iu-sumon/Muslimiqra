import { useMemo } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

import { useAppSelector } from '@/store/hooks';

const ignore = () => undefined;

export function useHaptics() {
  const enabled = useAppSelector((s) => s.settings.haptics) && Platform.OS !== 'web';
  return useMemo(
    () => ({
      tap: () => void (enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore)),
      select: () => void (enabled && Haptics.selectionAsync().catch(ignore)),
      success: () => void (enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore)),
    }),
    [enabled],
  );
}
