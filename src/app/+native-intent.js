// لما تعمل "مشاركة" لأي حاجة من أي تطبيق → يفتح «قصاصة واردة» (ومنها تصحّح الكود بالقلم الأحمر)
// ولما تحدّد نص في أي تطبيق وتختار «اسأل هامش» → يفتح /ask بالنص ده.
export function redirectSystemPath({ path }) {
  try {
    const p = String(path);
    if (p.includes('expo-sharing')) return '/share?shared=1';
    const ask = /^hamesh:\/{2,3}ask(\?.*)?$/.exec(p);
    if (ask) return `/ask${ask[1] || ''}`;
    return path;
  } catch {
    return '/';
  }
}
