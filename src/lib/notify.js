// إشعارات محلية (من غير سيرفر): صفحة النهارده · كروت المراجعة المستحقة · حماية الستريك · سؤال الإنترفيو.
// بنجدول ٧ أيام قدّام برسايل مختلفة، وبنعيد الحساب كل ما التطبيق يفتح أو يتقفل (عشان العدّاد يبقى حقيقي).
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getState } from '../store/store';
import { addDays, arNum, dayKey, fromKey } from './ar';
import { dailyPick } from './interview';
import { currentStreak } from './progress';

export const REMINDER_HOUR = { morning: 9, evening: 21 };
const DAYS_AHEAD = 7;

const CHANNELS = {
  daily: { name: 'صفحة النهارده', importance: 'DEFAULT' },
  review: { name: 'كروت المراجعة', importance: 'DEFAULT' },
  streak: { name: 'حماية الستريك', importance: 'HIGH' },
  interview: { name: 'سؤال الإنترفيو', importance: 'DEFAULT' },
  test: { name: 'تجربة', importance: 'DEFAULT' },
  remind: { name: 'فكّرني', importance: 'HIGH' },
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

const LINES = [
  'صفحة النهارده مستنياك ✏️',
  'دقيقتين مراجعة بتثبّت أسبوع تعب 🗂️',
  'متكسرش الستريك — اكتب سطر واحد 🔥',
  'في تحدي صغير جاهز ليك 🧩',
  'الجريدة نزلت… فنجان قهوة وبص عليها 📰',
  'يا صاحبي، الكشكول وحشته إيدك 📖',
  'خطوة صغيرة النهارده ناحية هدفك 🎯',
];

export const hourFor = (p) => (Number.isInteger(p.remindHour) ? p.remindHour : REMINDER_HOUR[p.studyTime] ?? 21);
export const fmtHour = (h) => `${arNum(h % 12 === 0 ? 12 : h % 12)} ${h < 12 ? 'الصبح' : h < 17 ? 'العصر' : 'بالليل'}`;

async function ensureChannels() {
  if (Platform.OS !== 'android') return;
  await Promise.all(Object.entries(CHANNELS).map(([id, c]) => Notifications.setNotificationChannelAsync(id, {
    name: c.name,
    importance: Notifications.AndroidImportance[c.importance],
    lightColor: '#C8102E',
    vibrationPattern: [0, 200, 120, 200],
  })));
}

/** حالة الإذن من غير ما نسأل */
export async function notificationsGranted() {
  if (Platform.OS === 'web') return true;
  try { return !!(await Notifications.getPermissionsAsync()).granted; } catch { return false; }
}

/** بيطلب الإذن لو لازم (على أندرويد ١٣+ لازم القنوات تتعمل الأول) */
export async function ensurePermission(ask = true) {
  if (Platform.OS === 'web') return true;
  await ensureChannels();
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted && ask) ({ granted } = await Notifications.requestPermissionsAsync());
  return !!granted;
}

const at = (key, hour, minute = 0) => {
  const d = fromKey(key);
  d.setHours(hour, minute, 0, 0);
  return d;
};

/** الخطة: [{ id, date, channel, title, body, url }] — دالة نقية عشان تتختبر */
export function buildPlan({ profile, progress, cards, now = new Date() }) {
  if (!profile.reminders) return [];
  const out = [];
  const today = dayKey(now);
  const hour = hourFor(profile);
  const who = profile.name ? `هامش · يا ${profile.name}` : 'هامش';
  const reviewHour = hour < 14 ? 17 : 13;
  for (let i = 0; i < DAYS_AHEAD; i += 1) {
    const day = addDays(today, i);
    const push = (kind, date, title, body, url, channel = kind) => {
      if (date.getTime() > now.getTime() + 60000) out.push({ id: `hamesh-${kind}-${day}`, date, channel, title, body, url });
    };
    if (profile.nDaily !== false) push('daily', at(day, hour), who, LINES[(fromKey(day).getDay() + i) % LINES.length], '/');
    if (profile.nReview !== false && i < 3) {
      const due = cards.filter((c) => c.due <= day).length;
      if (due > 0) push('review', at(day, reviewHour, 30), who, `عندك ${arNum(due)} كارت مستنيين مراجعة — ٥ دقايق وتخلصهم 🗂️`, '/review');
    }
    if (profile.nInterview) {
      const q = dailyPick(day);
      if (q) push('interview', at(day, 13, 0), '🎤 سؤال إنترفيو النهارده', String(q.q_ar).slice(0, 120), `/interview?open=${encodeURIComponent(q.id)}`);
    }
    if (profile.nStreak !== false && i === 0 && progress.lastDay !== today) {
      const streak = currentStreak(progress);
      const near = Math.abs(hour - 20) <= 1;
      if (streak >= 2 && !near) push('streak', at(day, 20, 30), `🔥 ستريكك ${arNum(streak)} يوم`, 'اكتب سطر واحد أو راجع كارت قبل ما اليوم يخلص ومتخسرش الستريك.', '/');
    }
  }
  return out;
}

/** بيلغي إشعارات الخطة التلقائية بس — تذكيرات «فكّرني» (id بيبدأ بـ remind-) بتفضل زي ما هي */
async function cancelAuto() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter((n) => !String(n.identifier).startsWith('remind-')).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => {})));
}

let chain = Promise.resolve();

/** بيلغي القديم ويجدول الخطة الجديدة. بيرجّع { ok, granted, count } */
export function syncNotifications({ ask = false } = {}) {
  chain = chain.catch(() => {}).then(async () => {
    if (Platform.OS === 'web') return { ok: true, granted: true, count: 0 };
    const { profile, progress, cards } = getState();
    await cancelAuto();
    if (!profile.reminders) return { ok: true, granted: await notificationsGranted(), count: 0 };
    const granted = await ensurePermission(ask);
    if (!granted) return { ok: false, granted: false, count: 0 };
    const plan = buildPlan({ profile, progress, cards: cards.list });
    await Promise.all(plan.map((n) => Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: { title: n.title, body: n.body, data: { url: n.url }, color: '#C8102E' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.date, channelId: n.channel },
    })));
    return { ok: true, granted: true, count: plan.length };
  });
  return chain;
}

/** توافق مع النداء القديم */
export async function scheduleReminders({ enabled }) {
  if (!enabled) {
    if (Platform.OS !== 'web') await cancelAuto();
    return true;
  }
  return (await syncNotifications({ ask: true })).granted;
}

/** إشعار تجربة بعد ٣ ثواني */
export async function testNotification(name) {
  if (Platform.OS === 'web') return false;
  const granted = await ensurePermission(true);
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: name ? `هامش · يا ${name}` : 'هامش', body: 'الإشعارات شغّالة ✓ دوس عليا يفتحلك صفحة النهارده.', data: { url: '/' }, color: '#C8102E' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: 'test' },
  });
  return true;
}

/** الرابط اللي الإشعار بيفتحه (أو null) */
export function urlFromResponse(response) {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return null;
  const url = response.notification?.request?.content?.data?.url;
  return typeof url === 'string' && url.startsWith('/') ? url : null;
}
