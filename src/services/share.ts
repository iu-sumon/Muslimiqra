import { Share } from 'react-native';

/** Dismissing the share sheet, or a browser without sharing, is not an error worth showing. */
export const shareText = (message: string) => void Share.share({ message }).catch(() => undefined);
