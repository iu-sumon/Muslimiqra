import { Bed, Book, Coins, Droplets, Footprints, Hands, Heart, Moon, Star, Sun, Users, Utensils, type LucideIcon } from '@/components/common/icons';

import type { HabitIcon } from './presets';

export const HABIT_ICONS: Record<HabitIcon, LucideIcon> = {
  star: Star, book: Book, hands: Hands, moon: Moon, sun: Sun, heart: Heart, coins: Coins, water: Droplets, walk: Footprints, food: Utensils, users: Users, bed: Bed,
};

export { habitName } from './title';
