import { router } from 'expo-router';

import { SwitchRow } from '@/components/common';
import { AlarmClock } from '@/components/common/icons';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import { toggleReminder, type ReminderId } from '../slice';

/** Turns one reminder on where it is needed. Asks for permission on the notifications page when that is still missing. */
export function ReminderSwitch({ id, title, subtitle, last }: { id: ReminderId; title: string; subtitle?: string; last?: boolean }) {
  const dispatch = useAppDispatch();
  const enabled = useAppSelector((s) => s.notifications.enabled);
  const on = useAppSelector((s) => s.notifications.reminders[id]);
  return (
    <SwitchRow
      icon={AlarmClock}
      title={title}
      subtitle={subtitle}
      value={enabled && on}
      onChange={(next) => {
        if (on !== next) dispatch(toggleReminder(id));
        if (next && !enabled) router.push('/settings/notifications');
      }}
      last={last}
    />
  );
}
