import { Bed, Book, Coins, Droplets, Footprints, Hands, Heart, Moon, Star, Sun, Users, Utensils, type LucideIcon } from '@/components/common/icons';
import type { I18n } from '@/i18n';

import type { HabitIcon } from './presets';
import type { Habit } from './slice';

export const HABIT_ICONS: Record<HabitIcon, LucideIcon> = {
  star: Star, book: Book, hands: Hands, moon: Moon, sun: Sun, heart: Heart, coins: Coins, water: Droplets, walk: Footprints, food: Utensils, users: Users, bed: Bed,
};

/** The person's own wording, or the ready-made name in the current language. */
export const habitName = (habit: Habit, { t }: I18n) => habit.title || (habit.preset ? t(`habit.${habit.preset}`) : '');
