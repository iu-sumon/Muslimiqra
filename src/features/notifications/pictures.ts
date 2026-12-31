import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';

import { PRAYERS, type PrayerName } from '@/features/prayer/types';

const PICTURES: Record<PrayerName, number> = {
  fajr: require('../../../assets/notifications/fajr.png'),
  dhuhr: require('../../../assets/notifications/dhuhr.png'),
  asr: require('../../../assets/notifications/asr.png'),
  maghrib: require('../../../assets/notifications/maghrib.png'),
  isha: require('../../../assets/notifications/isha.png'),
};

export type PictureUris = Partial<Record<PrayerName, string>>;

let copied: Promise<PictureUris> | undefined;

/** Files with the picture of each prayer. Android reads them days later, when a notification appears, so they cannot stay in the cache. */
export function getPictures(): Promise<PictureUris> {
  copied ??= copyPictures();
  return copied;
}

async function copyPictures(): Promise<PictureUris> {
  const uris: PictureUris = {};
  for (const prayer of PRAYERS) {
    try {
      const asset = Asset.fromModule(PICTURES[prayer]);
      // In an installed Android app a picture counts as downloaded while it is only a resource name, which has no scheme. This makes it a file.
      if (!asset.localUri?.includes(':')) asset.downloaded = false;
      const { localUri } = await asset.downloadAsync();
      if (!localUri) continue;
      const file = new File(Paths.document, `alert-${prayer}.png`);
      await new File(localUri).copy(file, { overwrite: true });
      uris[prayer] = file.uri;
    } catch {
      // The notification still comes, without a picture.
    }
  }
  return uris;
}
