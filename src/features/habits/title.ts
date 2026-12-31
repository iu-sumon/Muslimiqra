import type { I18n } from '@/i18n';

import type { Habit } from './slice';

/** The person's own wording, or the ready-made name in the current language. */
export const habitName = (habit: Habit, { t }: I18n) => habit.title || (habit.preset ? t(`habit.${habit.preset}`) : '');
