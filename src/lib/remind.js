// «فكّرني» — تذكيرات بالتاريخ والوقت اللي تختاره. إشعار محلي على الموبايل (من غير سيرفر)،
// بيوصل حتى لو التطبيق مقفول، وتقدر تلغيه قبل معاده.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getState, uid, update } from '../store/store';
import { DAYS, MONTHS, addDays, arNum, dayKey, fromKey } from './ar';
import { ensurePermission, notificationsGranted } from './notify';

export const MIN_AHEAD = 15000; // أقل مدة قدّام (٤٥ ثانية تحت دي الموبايل ممكن يضيّع الإشعار)
export const MAX_PENDING = 60;
const KEEP_DONE_MS = 3 * 86400000;

export const pad2 = (n) => String(n).padStart(2, '0');

export function periodOf(h) {
  if (h < 4) return 'بالليل';
  if (h < 6) return 'الفجر';
  if (h < 12) return 'الصبح';
  if (h < 15) return 'الضهر';
  if (h < 18) return 'العصر';
  return 'بالليل';
}

export const fmtClock = (d) => {
  const h = d.getHours();
  return `${arNum(h % 12 === 0 ? 12 : h % 12)}:${arNum(pad2(d.getMinutes()))} ${periodOf(h)}`;
};

/** «النهارده» / «بكرة» / «الخميس ٢٤ ديسمبر» */
export function dayLabel(d, now = new Date()) {
  const k = dayKey(d);
  const today = dayKey(now);
  if (k === today) return 'النهارده';
  if (k === addDays(today, 1)) return 'بكرة';
  if (k === addDays(today, 2)) return 'بعد بكرة';
  return `${DAYS[d.getDay()]} ${arNum(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

export const whenLabel = (ts, now = new Date()) => {
  const d = new Date(ts);
  return `${dayLabel(d, now)} الساعة ${fmtClock(d)}`;
};

const unit = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${arNum(n)} ${few}` : `${arNum(n)} ${many}`);

/** «بعد ١٠ دقايق» / «بعد ساعتين» / «من ٥ دقايق» */
export function inLabel(ts, now = Date.now()) {
  const diff = ts - now;
  const abs = Math.abs(diff);
  const pre = diff >= 0 ? 'بعد ' : 'من ';
  const sec = Math.round(abs / 1000);
  if (sec < 45) return diff >= 0 ? 'بعد لحظات' : 'دلوقتي';
  const min = Math.round(abs / 60000);
  if (min < 60) return pre + unit(min, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة');
  const hr = Math.round(abs / 3600000);
  if (hr < 24) return pre + unit(hr, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
  const days = Math.round(abs / 86400000);
  return pre + unit(days, 'يوم', 'يومين', 'أيام', 'يوم');
}

const atTime = (key, h, m = 0) => {
  const d = fromKey(key);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};

/** اختيارات سريعة. بترجّع [{ value, label, at }] وبتشيل اللي عدّى وقته */
export function quickOptions(now = Date.now()) {
  const nd = new Date(now);
  const today = dayKey(nd);
  const out = [
    { value: 'm10', label: 'بعد ١٠ دقايق', at: now + 10 * 60000 },
    { value: 'm30', label: 'بعد نص ساعة', at: now + 30 * 60000 },
    { value: 'h1', label: 'بعد ساعة', at: now + 3600000 },
    { value: 'h3', label: 'بعد ٣ ساعات', at: now + 3 * 3600000 },
  ];
  const tonight = atTime(today, 21, 0);
  if (tonight - now > 20 * 60000) out.push({ value: 'tonight', label: 'النهارده ٩ بالليل', at: tonight });
  out.push({ value: 'tomorrow', label: 'بكرة ٩ الصبح', at: atTime(addDays(today, 1), 9, 0) });
  return out;
}

/** التاريخ والوقت المخصوص: dayOffset (٠ = النهارده) + ساعة ١–١٢ + دقيقة + م/ص */
export function customAt({ dayOffset, hour12, minute, pm }, now = Date.now()) {
  const key = addDays(dayKey(new Date(now)), dayOffset);
  return atTime(key, (hour12 % 12) + (pm ? 12 : 0), minute);
}

/** نقطة بداية مريحة للاختيار المخصوص: بعد ساعة تقريباً مقرّبة لـ ٥ دقايق */
export function startCustom(now = Date.now()) {
  const d = new Date(now + 3600000);
  const m = Math.ceil(d.getMinutes() / 5) * 5;
  d.setMinutes(m, 0, 0);
  const h = d.getHours();
  return {
    dayOffset: Math.round((fromKey(dayKey(d)) - fromKey(dayKey(new Date(now)))) / 86400000),
    hour12: h % 12 === 0 ? 12 : h % 12,
    minute: d.getMinutes(),
    pm: h >= 12,
  };
}

export const pending = (list, now = Date.now()) => list.filter((r) => r.at > now).sort((a, b) => a.at - b.at);
export const finished = (list, now = Date.now()) => list.filter((r) => r.at <= now).sort((a, b) => b.at - a.at);

const content = (r) => ({
  title: '⏰ فكّرتك',
  body: r.title,
  data: { url: '/remind' },
  color: '#C8102E',
});
const trigger = (r) => ({ type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(r.at), channelId: 'remind' });

/** بيجدول تذكير جديد. بيرجّع { ok, reminder } أو { ok:false, reason: 'past' | 'denied' | 'limit' | 'error' } */
export async function addReminder({ title, at }) {
  const text = String(title || '').trim().slice(0, 140) || 'حاجة عايزك تفتكرها';
  if (!Number.isFinite(at) || at < Date.now() + MIN_AHEAD) return { ok: false, reason: 'past' };
  if (pending(getState().remind.list).length >= MAX_PENDING) return { ok: false, reason: 'limit' };
  const r = { id: `remind-${uid()}`, title: text, at: Math.round(at), created: Date.now() };
  if (Platform.OS !== 'web') {
    try {
      if (!(await ensurePermission(true))) return { ok: false, reason: 'denied' };
      await Notifications.scheduleNotificationAsync({ identifier: r.id, content: content(r), trigger: trigger(r) });
    } catch (e) {
      return { ok: false, reason: 'error' };
    }
  }
  update('remind', (s) => ({ ...s, list: [...s.list, r] }));
  return { ok: true, reminder: r };
}

export async function cancelReminder(id) {
  if (Platform.OS !== 'web') {
    try { await Notifications.cancelScheduledNotificationAsync(id); } catch { /* اتلغى قبل كده */ }
  }
  update('remind', (s) => ({ ...s, list: s.list.filter((r) => r.id !== id) }));
}

export function clearFinished() {
  const now = Date.now();
  update('remind', (s) => ({ ...s, list: s.list.filter((r) => r.at > now) }));
}

let syncing = Promise.resolve();

/** بيرجّع جدولة أي تذكير لسه معاده جاي ومش متجدول (بعد تحديث التطبيق أو ريستارت) وبينضّف القديم */
export function syncReminders() {
  syncing = syncing.catch(() => {}).then(async () => {
    const now = Date.now();
    update('remind', (s) => ({ ...s, list: s.list.filter((r) => r.at > now - KEEP_DONE_MS) }));
    if (Platform.OS === 'web') return;
    const future = getState().remind.list.filter((r) => r.at > now + MIN_AHEAD);
    if (!future.length || !(await notificationsGranted())) return;
    const have = new Set((await Notifications.getAllScheduledNotificationsAsync()).map((n) => n.identifier));
    for (const r of future) {
      if (!have.has(r.id)) {
        await Notifications.scheduleNotificationAsync({ identifier: r.id, content: content(r), trigger: trigger(r) }).catch(() => {});
      }
    }
  });
  return syncing;
}
