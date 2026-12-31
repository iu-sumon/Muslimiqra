import { Briefcase, Family, Globe, Heart, MessageCircle, Shirt, Utensils, Wallet, type LucideIcon } from '@/components/common/icons';

import type { TopicId } from './data';

export const TOPIC_ICONS: Record<TopicId, LucideIcon> = { food: Utensils, earning: Briefcase, spending: Wallet, clothing: Shirt, speech: MessageCircle, family: Family, body: Heart, world: Globe };
