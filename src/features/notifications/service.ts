import { Platform } from 'react-native';

import { getI18n } from '@/i18n';

import { getPictures } from './pictures';
import { type PlannerState, planNotifications } from './planner';

export const notificationsSupported = Platform.OS === 'android' || Platform.OS === 'ios';

type NotificationsModule = typeof import('expo-notifications');
let loaded: NotificationsModule | null | undefined;

/** Loaded on demand: the module is missing on web and limited in Expo Go. */
function getModule(): NotificationsModule | null {
  if (loaded !== undefined) return loaded;
  loaded = null;
  if (notificationsSupported) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded only where the native module exists
      loaded = require('expo-notifications') as NotificationsModule;
      loaded.setNotificationHandler({
        handleNotification: () =>
          Promise.resolve({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
      });
    } catch {
      loaded = null;
    }
  }
  return loaded;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const N = getModule();
  if (!N) return false;
  const current = await N.getPermissionsAsync();
  return current.granted || (current.canAskAgain && (await N.requestPermissionsAsync()).granted);
}

export async function hasExactAlarmPermission(): Promise<boolean> {
  const N = getModule();
  return !N || Platform.OS !== 'android' || (await N.getExactAlarmPermissionsAsync()).granted;
}

export async function requestExactAlarmPermission(): Promise<boolean> {
  const N = getModule();
  return !!N && (await N.requestExactAlarmPermissionsAsync()).granted;
}

/** Well under Android's limit of 500 alarms for one app. */
const ANDROID_LIMIT = 200;

let queue: Promise<void> = Promise.resolve();
let latest = 0;

/** Replaces everything scheduled with a fresh plan. Calls run in order, and outdated ones are skipped. */
export function syncNotifications(state: PlannerState): Promise<void> {
  const ticket = ++latest;
  queue = queue.then(() => (ticket === latest ? apply(state, () => ticket !== latest) : undefined)).catch(() => undefined);
  return queue;
}

async function apply(state: PlannerState, outdated: () => boolean) {
  const N = getModule();
  if (!N) return;
  await N.cancelAllScheduledNotificationsAsync();
  const plan = planNotifications(state, new Date(), Platform.OS === 'android' ? ANDROID_LIMIT : undefined);
  if (!plan.length || !(await N.getPermissionsAsync()).granted) return;

  if (Platform.OS === 'android') {
    const { t } = getI18n(state.settings.language, state.settings.hour24);
    await N.setNotificationChannelAsync('prayer', {
      name: t('notify.channelPrayer'),
      importance: N.AndroidImportance.HIGH,
      vibrationPattern: [0, 300, 200, 300],
    });
    await N.setNotificationChannelAsync('reminder', {
      name: t('notify.channelReminder'),
      importance: N.AndroidImportance.DEFAULT,
    });
  }
  const pictures = await getPictures();
  for (const item of plan) {
    if (outdated()) return;
    await N.scheduleNotificationAsync({
      content: { title: item.title, body: item.body, sound: true, data: { url: item.url }, image: item.prayer && pictures[item.prayer] },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: item.at, channelId: item.channel },
    });
  }
}

/** Calls back with the in-app link when a notification is opened, including the one that launched the app. */
export function onNotificationOpened(open: (url: string) => void): () => void {
  const N = getModule();
  if (!N) return () => undefined;
  const handle = (response: { notification: { request: { content: { data?: Record<string, unknown> } } } } | null) => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url === 'string') open(url);
  };
  handle(N.getLastNotificationResponse());
  N.clearLastNotificationResponse();
  const subscription = N.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
