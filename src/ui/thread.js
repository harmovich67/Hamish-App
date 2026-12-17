// "الخيط الأحمر": بادج صغير + سطر شرح بيربط سؤال/خبر بحاجة سجّلتها قبل كده.
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { T } from './text';

export function RedPill({ label = '📎 خيط أحمر' }) {
  const t = useTheme();
  return (
    <View accessibilityLabel="خيط أحمر: مرتبط بحاجة سجّلتها قبل كده" style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: t.redPen, borderRadius: 999, paddingHorizontal: 8, backgroundColor: t.dark ? 'rgba(255,120,160,0.16)' : 'rgba(255,179,199,0.42)' }}>
      <T v="tiny" c="redPen" style={{ fontFamily: F.hand, fontSize: 12, lineHeight: 20 }}>{label}</T>
    </View>
  );
}

/** href: مسار داخلي زي /code-review?id=.. أو /journal */
export function ThreadCallout({ thread }) {
  if (!thread) return null;
  return (
    <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 10 }}>
      <RedPill />
      <T v="small" style={{ flexShrink: 1 }}>
        مرتبط بـ{' '}
        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }} onPress={() => thread.href && router.push(thread.href)}>{thread.label}</T>
        : «{thread.snippet}»
      </T>
    </View>
  );
}

/** كارت "الخيط الأحمر" في صفحة النهارده */
export function ThreadCard({ th }) {
  const t = useTheme();
  return (
    <View style={{ padding: 12, paddingRight: 14, borderRadius: 4, borderRightWidth: 3, borderColor: t.redPen, backgroundColor: t.paperWhite, marginBottom: 10, boxShadow: `0px 6px 14px -10px ${t.shadow}` }}>
      <T v="small">
        من{' '}
        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }} onPress={() => th.from_href && router.push(th.from_href)}>{th.from_label}</T>
        : «{th.from_snippet}»
      </T>
      <Pressable accessibilityRole="link" hitSlop={6} onPress={() => router.push(th.to_href)} style={{ minHeight: 34, justifyContent: 'center' }}>
        <T v="bold" style={{ fontSize: 15.5, lineHeight: 26 }}>{th.to_kind}: <T v="bold" c="inkBlue" style={{ fontSize: 15.5, textDecorationLine: 'underline' }}>{th.to_title}</T></T>
      </Pressable>
    </View>
  );
}
