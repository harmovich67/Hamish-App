// مفاتيح Gemini بتتخزن مشفّرة على الموبايل (SecureStore)، وعلى الويب في التخزين العادي.
// slot 0 = المفتاح الأساسي، slot 1 = المفتاح الاحتياطي (من مشروع/حساب تاني — بيشتغل لو رصيد الأساسي خلص).
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { dayKey } from './ar';
import { update } from '../store/store';

const KEYS = ['hamesh_gemini_key', 'hamesh_gemini_key_2'];
const web = Platform.OS === 'web';
const cache = [null, null];

export async function getKey(slot = 0) {
  if (cache[slot] !== null) return cache[slot];
  try {
    cache[slot] = (web ? await AsyncStorage.getItem(KEYS[slot]) : await SecureStore.getItemAsync(KEYS[slot])) || '';
  } catch {
    cache[slot] = '';
  }
  return cache[slot];
}

/** المفاتيح الموجودة بالترتيب (من غير تكرار): [{ slot, key }] */
export async function getKeys() {
  const out = [];
  for (const slot of [0, 1]) {
    const key = await getKey(slot);
    if (key && !out.some((k) => k.key === key)) out.push({ slot, key });
  }
  return out;
}

export async function setKey(value, slot = 0) {
  cache[slot] = (value || '').trim();
  if (cache[slot]) {
    if (web) await AsyncStorage.setItem(KEYS[slot], cache[slot]);
    else await SecureStore.setItemAsync(KEYS[slot], cache[slot]);
  } else if (web) await AsyncStorage.removeItem(KEYS[slot]);
  else await SecureStore.deleteItemAsync(KEYS[slot]);
  update('ai', slot
    ? { hasKey2: !!cache[slot], cool: {}, creditsUntil: {}, lastFail: null, keyRev: Date.now() }
    : { hasKey: !!cache[slot], available: [], availableAt: 0, active: null, cool: {}, creditsUntil: {}, lastFail: null, keyRev: Date.now() });
  // لو صفحة النهارده كانت متخزنة أوفلاين، نمسح خطأها عشان تتحدّث فوراً بالمفتاح الجديد
  if (cache[slot]) {
    const today = dayKey();
    update('daily', (d) => {
      const cur = d.pages?.[today];
      if (!cur || !cur.payload?.offline) return d;
      const pages = { ...d.pages };
      pages[today] = { ...cur, at: 0, error: 'no_key', errorCode: -1, errorKind: 'nokey' };
      return { ...d, pages };
    });
  }
}

export async function syncKeyFlag() {
  const [a, b] = await Promise.all([getKey(0), getKey(1)]);
  update('ai', { hasKey: !!a, hasKey2: !!b });
}
