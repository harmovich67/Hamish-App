// كل بيانات الكشكول على الموبايل بس. كل جزء بيتحفظ في مفتاح لوحده عشان الحفظ يبقى خفيف.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const PREFIX = 'hamesh:v1:';

export const defaults = () => ({
  profile: {
    onboarded: false, name: '', field: 'backend', level: 2, stack: ['php', 'javascript'], goal: '',
    dailyMinutes: 30, studyTime: 'evening', signature: [], theme: 'system', sfx: false, haptics: true,
    reminders: false, remindHour: null, nDaily: true, nReview: true, nStreak: true, nInterview: false, challengeLevel: 2, createdAt: null,
  },
  progress: { xp: 0, streak: 0, bestStreak: 0, lastDay: null, leaveWeek: null, stickers: {}, activity: {}, newsDay: null, newsCount: 0, reviews: 0 },
  daily: { pages: {} },
  cards: { list: [] },
  notebooks: { list: [], lessons: {} },
  feeds: { custom: [], off: {}, items: [], lastFetch: 0, saved: {}, weekly: null, status: {} },
  chat: { messages: [] },
  journal: { days: {}, bugs: [], reflections: [] },
  reviews: { list: [] },
  me: { memory: [], plan: null, memoryDay: null, highlights: [] },
  interview: { progress: {}, extra: [], refreshAt: 0, xpDay: null, xpCount: 0, lang: 'ar' },
  scratch: { drawings: {}, reviews: [] },
  hunts: { list: [] },
  remind: { list: [] },
  wiki: { learned: {}, hl: {}, recent: [] },
  ai: { models: { pro: 'gemini-3.5-flash-lite', lite: 'gemini-3.5-flash-lite' }, auto: true, available: [], availableAt: 0, usage: {}, cool: {}, creditsUntil: {}, hasKey: false, hasKey2: false, active: null, lastFail: null },
});

let state = defaults();
let hydrated = false;
const listeners = new Set();
const dirty = new Set();
let timer = null;

const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export const getState = () => state;
export const isHydrated = () => hydrated;

export async function hydrate() {
  if (hydrated) return;
  const base = defaults();
  try {
    const keys = Object.keys(base);
    const pairs = await Promise.all(keys.map(async (k) => [k, await AsyncStorage.getItem(PREFIX + k)]));
    for (const [k, v] of pairs) {
      if (v) base[k] = { ...base[k], ...JSON.parse(v) };
    }
  } catch (e) {
    console.warn('hydrate failed', e);
  }
  // متخزّنش استراحات أو أخطاء قديمة تقفل الـ AI بعد إعادة فتح التطبيق
  base.ai = {
    ...base.ai,
    cool: {},
    creditsUntil: {},
    lastFail: base.ai.lastFail && Date.now() - base.ai.lastFail.at < 10 * 60000 ? base.ai.lastFail : null,
  };
  state = base;
  hydrated = true;
  emit();
}

export async function flush() {
  clearTimeout(timer);
  timer = null;
  const keys = [...dirty];
  dirty.clear();
  await Promise.all(keys.map((k) => AsyncStorage.setItem(PREFIX + k, JSON.stringify(state[k])).catch((e) => console.warn('save failed', k, e))));
}

/** تعديل جزء من الحالة: update('cards', s => ({ ...s, list })) */
export function update(slice, fn) {
  const next = typeof fn === 'function' ? fn(state[slice]) : { ...state[slice], ...fn };
  state = { ...state, [slice]: next };
  dirty.add(slice);
  if (!timer) timer = setTimeout(flush, 250);
  emit();
  return next;
}

export async function replaceAll(data) {
  const base = defaults();
  for (const k of Object.keys(base)) if (data && typeof data[k] === 'object') base[k] = { ...base[k], ...data[k] };
  state = base;
  Object.keys(base).forEach((k) => dirty.add(k));
  await flush();
  emit();
}

export function useStore(selector) {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
