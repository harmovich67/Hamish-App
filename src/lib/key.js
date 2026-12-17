// مفتاح Gemini بيتخزن مشفّر على الموبايل (SecureStore)، وعلى الويب في التخزين العادي.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { update } from '../store/store';

const K = 'hamesh_gemini_key';
const web = Platform.OS === 'web';
let cache = null;

export async function getKey() {
  if (cache !== null) return cache;
  try {
    cache = (web ? await AsyncStorage.getItem(K) : await SecureStore.getItemAsync(K)) || '';
  } catch {
    cache = '';
  }
  return cache;
}

export async function setKey(value) {
  cache = (value || '').trim();
  if (cache) {
    if (web) await AsyncStorage.setItem(K, cache);
    else await SecureStore.setItemAsync(K, cache);
  } else if (web) await AsyncStorage.removeItem(K);
  else await SecureStore.deleteItemAsync(K);
  update('ai', { hasKey: !!cache, cool: {} });
}

export async function syncKeyFlag() {
  const k = await getKey();
  update('ai', { hasKey: !!k });
}
