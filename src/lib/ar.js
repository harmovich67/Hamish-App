export const arNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const pad = (n) => String(n).padStart(2, '0');

/** تاريخ محلي YYYY-MM-DD (مش UTC) */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dayKey(d); };
export const dayGap = (a, b) => Math.round((fromKey(b) - fromKey(a)) / 86400000);

export function arDate(key = dayKey(), weekday = true) {
  const d = fromKey(key);
  return `${weekday ? `${DAYS[d.getDay()]} ` : ''}${arNum(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  return `${y}-${pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7))}`;
}

export const dayOfYear = (d = new Date()) => Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000);

export function timeAgo(ts) {
  if (!ts) return '';
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 90) return 'دلوقتي';
  if (s < 3600) return `من ${arNum(Math.round(s / 60))} دقيقة`;
  if (s < 86400) return `من ${arNum(Math.round(s / 3600))} ساعة`;
  if (s < 172800) return 'امبارح';
  if (s < 86400 * 30) return `من ${arNum(Math.round(s / 86400))} يوم`;
  return arDate(dayKey(new Date(ts)), false);
}

export const hasArabic = (s) => /[\u0600-\u06FF]/.test(s);

/** رقم ثابت بين min و max من أي نص (عشان ميل الورق يبقى ثابت) */
export function seeded(seed, min = 0, max = 1) {
  let h = 2166136261;
  for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return min + ((h >>> 0) % 1000) / 999 * (max - min);
}
