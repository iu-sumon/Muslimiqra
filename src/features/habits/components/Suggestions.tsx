import { View } from 'react-native';

import { AppText, ListRow } from '@/components/common';
import { Check, Plus } from '@/components/common/icons';
import { useHaptics } from '@/hooks/useHaptics';
import { useI18n } from '@/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';
import type { DateKey } from '@/utils/date';

import { HABIT_ICONS } from '../names';
import { PRESET_GROUPS, PRESETS } from '../presets';
import { addPreset } from '../slice';

const GROUPS = Object.keys(PRESET_GROUPS) as (keyof typeof PRESET_GROUPS)[];

/** Ready-made habits. One tap adds one. */
export function Suggestions({ today }: { today: DateKey }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const haptics = useHaptics();
  const dispatch = useAppDispatch();
  const list = useAppSelector((s) => s.habits.list);
  return GROUPS.map((group) => (
    <View key={group}>
      <AppText variant="title" accessibilityRole="header">
        {t(`habits.${group}`)}
      </AppText>
      {PRESET_GROUPS[group].map((id, i, all) => {
        const added = list.some((h) => h.preset === id);
        return (
          <ListRow
            key={id}
            icon={HABIT_ICONS[PRESETS[id].icon]}
            title={t(`habit.${id}`)}
            subtitle={added ? t('habits.added') : undefined}
            right={added ? <Check size={20} color={colors.accentText} /> : <Plus size={20} color={colors.accentText} />}
            onPress={
              added
                ? undefined
                : () => {
                    haptics.success();
                    dispatch(addPreset({ preset: id, today }));
                  }
            }
            last={i === all.length - 1}
          />
        );
      })}
    </View>
  ));
}
