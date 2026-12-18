// لقطة شاشة لـ View (بطاقات المشاركة ومسودّة الرسم) + مشاركة الصورة.
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { PixelRatio, Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** بيرجّع uri/base64 أو null لو فشل. width/height بالـ dp. */
export async function snapshot(ref, { result = 'tmpfile', pxWidth, pxHeight } = {}) {
  try {
    const opts = { format: 'png', quality: 1, result };
    if (pxWidth && pxHeight) {
      opts.width = pxWidth / PixelRatio.get();
      opts.height = pxHeight / PixelRatio.get();
    }
    return await captureRef(ref, opts);
  } catch (e) {
    console.warn('capture failed', e?.message);
    return null;
  }
}

/** native: شيت المشاركة (منه بيتحفظ في المعرض). web: تنزيل الملف. */
export async function shareImage(uri, name = 'hamesh.png', title = 'هامش') {
  if (!uri) return false;
  try {
    if (Platform.OS === 'web') {
      const a = document.createElement('a');
      a.href = uri.startsWith('data:') || uri.startsWith('blob:') ? uri : `data:image/png;base64,${uri}`;
      a.download = name;
      a.click();
      return true;
    }
    if (!(await Sharing.isAvailableAsync())) return false;
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: title });
    return true;
  } catch (e) {
    console.warn('share failed', e?.message);
    return false;
  }
}

const ALBUM = 'Hamesh';

/** بيحفظ الصورة في معرض الموبايل (ألبوم Hamesh). web: تنزيل الملف. بيرجّع { ok, reason? } */
export async function saveToGallery(uri, name = 'hamesh.png') {
  if (!uri) return { ok: false, reason: 'nouri' };
  if (Platform.OS === 'web') return { ok: await shareImage(uri, name), web: true };
  try {
    const perm = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
    if (!perm.granted) return { ok: false, reason: 'denied' };
    const asset = await MediaLibrary.Asset.create(uri);
    try {
      const album = await MediaLibrary.Album.get(ALBUM);
      if (album) await album.add(asset);
      else await MediaLibrary.Album.create(ALBUM, [asset]);
    } catch (e) {
      console.warn('album failed', e?.message); // الصورة اتحفظت في المعرض حتى لو الألبوم فشل
    }
    return { ok: true };
  } catch (e) {
    console.warn('save failed', e?.message);
    return { ok: false, reason: 'error' };
  }
}
