// تصدير / استرجاع بيانات الكشكول كملف JSON (المفتاح مش بيتصدّر)
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { getState, replaceAll, update } from '../store/store';
import { dayKey } from './ar';

export async function exportData() {
  const { ai, ...data } = getState();
  const json = JSON.stringify({ app: 'hamesh', version: 1, exportedAt: new Date().toISOString(), data }, null, 2);
  const name = `hamesh-${dayKey()}.json`;
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'احفظ نسخة من كشكولك' });
}

/** بيرجّع false لو المستخدم لغى */
export async function importData() {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', 'application/octet-stream'] });
  if (picked.canceled) return false;
  let parsed;
  try {
    parsed = JSON.parse(await picked.result.text());
  } catch {
    throw new Error('الملف ده مش نسخة كشكول سليمة.');
  }
  if (parsed?.app !== 'hamesh' || !parsed.data?.profile) throw new Error('الملف ده مش نسخة كشكول سليمة.');
  const { ai } = getState();
  await replaceAll(parsed.data);
  update('ai', ai);
  return true;
}
