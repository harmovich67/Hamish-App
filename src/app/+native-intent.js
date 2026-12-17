// لما تعمل "مشاركة" لأي حاجة من أي تطبيق → يفتح «قصاصة واردة» (ومنها تصحّح الكود بالقلم الأحمر)
export function redirectSystemPath({ path }) {
  try {
    if (String(path).includes('expo-sharing')) return '/share?shared=1';
    return path;
  } catch {
    return '/';
  }
}
