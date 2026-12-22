// تصنيف أخطاء Gemini + رسايل مفهومة بالمصري (بيستخدمها lib/gemini.js والشاشات).

/** kind: nokey | badkey | credits | quota_day | quota | busy | nomodel | denied | unsupported | network | timeout | other */
export function classify(status, msg = '', details = []) {
  const m = String(msg || '');
  const d = JSON.stringify(details || []);
  if (status === 402 || /prepayment credits|credits are depleted|prepay/i.test(m)) return 'credits';
  if (status === 429 || /RESOURCE_EXHAUSTED|exceeded your current quota/i.test(m)) return /PerDay|per day|daily/i.test(`${m} ${d}`) ? 'quota_day' : 'quota';
  if (status === 401 || (status === 400 && /api[ _]?key/i.test(m)) || (status === 403 && /api[ _]?key|leaked|suspended|has been disabled|denied access|consumer/i.test(m))) return 'badkey';
  if (status === 403) return 'denied';
  if (status === 404) return 'nomodel';
  if (status === 400) return 'unsupported';
  if (status >= 500 || /overloaded|unavailable/i.test(m)) return 'busy';
  return 'other';
}

/** كام ثانية نستنى قبل ما نجرّب الموديل ده تاني */
export function coolSeconds(kind, msg = '', details = []) {
  const blob = `${msg} ${JSON.stringify(details || [])}`;
  const m = /retry in ([\d.]+)s/i.exec(blob) || /"retryDelay":"([\d.]+)s"/.exec(blob);
  const hinted = m ? Math.ceil(Number(m[1])) + 2 : 0;
  switch (kind) {
    case 'quota': return Math.min(Math.max(hinted || 30, 15), 60);
    case 'quota_day': return Math.min(Math.max(hinted || 600, 300), 1800);
    case 'busy': return 20;
    case 'nomodel': case 'denied': return 3600;
    default: return 0;
  }
}

export function messageFor(kind, { n = 0, backup = false, raw = '' } = {}) {
  const hint = backup ? '' : ' أو حط مفتاح احتياطي من مشروع تاني من صفحة «أنا»';
  switch (kind) {
    case 'nokey': return 'حط مفتاح Gemini من صفحة «أنا» عشان هامش يشتغل.';
    case 'badkey': return 'مفتاح Gemini مش شغال (غلط أو اتقفل) — راجعه أو بدّله من صفحة «أنا».';
    case 'credits': return `رصيد Gemini (الـ credits) خلص${n > 1 ? ` — جرّبت ${n} موديلات والرصيد واقف على مستوى الحساب كله` : ''}. اشحن الرصيد من Google AI Studio${hint}.`;
    case 'quota_day': return `كل الموديلات المتاحة وصلت لحد الاستخدام اليومي${n > 1 ? ` (جرّبت ${n})` : ''} — بيتجدد الصبح بتوقيت مصر تقريباً${backup ? '' : '، أو حط مفتاح احتياطي من صفحة «أنا»'}.`;
    case 'quota': return 'الموديلات وصلت لحد الاستخدام في الدقيقة — استنى شوية وهامش هيجرّب تاني تلقائياً.';
    case 'busy': return `سيرفر Gemini مضغوط دلوقتي${n > 1 ? ` (جرّبت ${n} موديلات)` : ''} — جرّب كمان شوية.`;
    case 'nomodel': return 'الموديلات دي مش متاحة لمفتاحك — دوس «حدّث أسماء الموديلات» من صفحة «أنا».';
    case 'denied': return 'مفتاحك مش مسموح له بالموديلات دي — راجع الـ API من Google AI Studio.';
    case 'unsupported': return 'Gemini رفض الطلب ده — جرّب تاني.';
    case 'network': return 'مفيش نت — هامش مستني الشبكة ترجع.';
    case 'timeout': return 'الرد اتأخر أوي — جرّب تاني.';
    default: return raw || 'حصلت مشكلة مع Gemini.';
  }
}

/** سبب مختصر بيتقال في إشعار "نقلت لموديل تاني" */
export function reasonShort(kind) {
  return ({
    credits: 'الرصيد خلص',
    quota: 'وصل لحد الاستخدام',
    quota_day: 'وصل لحد الاستخدام اليومي',
    busy: 'السيرفر مضغوط',
    nomodel: 'مش متاح',
    denied: 'مش مسموح',
    unsupported: 'مش بيدعم الطلب',
  })[kind] || 'وقف';
}

const RANK = { badkey: 8, credits: 7, quota_day: 6, quota: 5, busy: 4, nomodel: 3, denied: 3, unsupported: 2, other: 1, timeout: 0, network: 0, nokey: 9 };
export const moreImportant = (a, b) => (!a || (RANK[b?.kind] ?? 0) > (RANK[a.kind] ?? 0) ? b : a);
