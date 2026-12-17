// تذكير يومي محلي (من غير سيرفر)
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const REMINDER_HOUR = { morning: 9, evening: 21 };
const CHANNEL = 'daily';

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

/** بيلغي القديم ويجدول ٧ تذكيرات أسبوعية برسايل مختلفة. بيرجّع false لو الإذن مرفوض */
export async function scheduleReminders({ enabled, studyTime, name }) {
  if (Platform.OS === 'web') return true;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return true;
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'تذكير المذاكرة', importance: Notifications.AndroidImportance.DEFAULT });
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
  if (!granted) return false;
  const hour = REMINDER_HOUR[studyTime] ?? 21;
  await Promise.all(LINES.map((body, i) => Notifications.scheduleNotificationAsync({
    content: { title: name ? `هامش · يا ${name}` : 'هامش', body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: i + 1, hour, minute: 0, channelId: CHANNEL },
  })));
  return true;
}
