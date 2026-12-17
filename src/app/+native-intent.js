// لما تعمل "مشاركة" لكود من أي تطبيق → يفتح القلم الأحمر
export function redirectSystemPath({ path }) {
  try {
    if (String(path).includes('expo-sharing')) return '/code-review?shared=1';
    return path;
  } catch {
    return '/';
  }
}
