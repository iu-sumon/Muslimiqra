import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

const fileName = () => `muslimiqra-${new Date().toISOString().slice(0, 10)}.json`;

/** Hands the backup to the share sheet, or downloads it on the web. */
export async function saveBackupFile(json: string): Promise<void> {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName();
    link.click();
    URL.revokeObjectURL(url);
    return;
  }
  const [{ File, Paths }, Sharing] = await Promise.all([import('expo-file-system'), import('expo-sharing')]);
  const file = new File(Paths.cache, fileName());
  file.create({ overwrite: true });
  await file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

/** Returns the text of a file the user picks, or null if they cancel. */
export async function pickBackupFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', 'application/octet-stream'], copyToCacheDirectory: true });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  if (Platform.OS === 'web') return asset.file ? asset.file.text() : null;
  const { File } = await import('expo-file-system');
  return new File(asset.uri).text();
}
