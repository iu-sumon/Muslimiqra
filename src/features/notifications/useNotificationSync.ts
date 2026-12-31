import { useEffect } from 'react';
import { AppState } from 'react-native';
import { router, type Href } from 'expo-router';

import { habitsInitial } from '@/features/habits/slice';
import { useAppSelector } from '@/store/hooks';

import { onNotificationOpened, syncNotifications } from './service';

const SETTLE_MS = 800;

/** Keeps scheduled notifications in step with settings, and tops them up whenever the app is opened. */
export function useNotificationSync() {
  const notifications = useAppSelector((s) => s.notifications);
  const location = useAppSelector((s) => s.prayer.location);
  const calculation = useAppSelector((s) => s.prayer.calculation);
  const settings = useAppSelector((s) => s.settings);
  const calendar = useAppSelector((s) => s.calendar);
  // Without a reminder on any habit, ticking one off changes nothing here.
  const habits = useAppSelector((s) => (s.habits.list.some((h) => h.remindAt !== null) ? s.habits : habitsInitial));

  useEffect(() => {
    const sync = () => void syncNotifications({ notifications, settings, prayer: { location, calculation }, habits, calendar });
    const timer = setTimeout(sync, SETTLE_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [notifications, location, calculation, settings, habits, calendar]);

  useEffect(() => onNotificationOpened((url) => router.push(url as Href)), []);
}
