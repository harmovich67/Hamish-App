// صندوق خطأ الـ AI: رسالة مفهومة + أزرار مناسبة لنوع الخطأ (الهوم، اسأل هامش…).
import { router } from 'expo-router';
import { Linking, View } from 'react-native';
import { messageFor, reasonShort } from '../lib/aierr';
import { useStore } from '../store/store';
import { Dashed } from './cards';
import { Btn } from './sketch';
import { T } from './text';

/** أكواد الأخطاء القديمة (صفحات اتحفظت قبل التحديث) → نوع الخطأ */
export const kindFromCode = (code, error) => {
  if (error === 'no_key' || code === -1) return 'nokey';
  if (code === 429) return 'quota';
  if (code >= 500) return 'busy';
  if (code === 404) return 'nomodel';
  if (code === 400 || code === 403) return 'badkey';
  return 'other';
};

const STUDIO = 'https://aistudio.google.com/projects';
const KEYS = 'https://aistudio.google.com/apikey';

export function AiErrorBox({ kind, message, tried = [], prefix, busy, onRetry, style }) {
  const hasKey2 = useStore((s) => s.ai.hasKey2);
  const text = kind === 'nokey' ? message : messageFor(kind, { n: new Set(tried.map((t) => t.model).filter(Boolean)).size, backup: hasKey2, raw: message });
  const retry = onRetry ? <Btn key="retry" title="جرّب دلوقتي" icon="refresh" small variant="ghost" busy={busy} onPress={onRetry} /> : null;
  const me = (title = 'افتح «أنا»') => <Btn key="me" title={title} icon="sparkle" small variant="primary" onPress={() => router.push('/me')} />;
  let actions;
  if (kind === 'nokey') actions = [<Btn key="k" title="هات مفتاح مجاني" icon="external" small variant="ghost" onPress={() => Linking.openURL(KEYS)} />, me('حط مفتاحي دلوقتي')];
  else if (['badkey', 'nomodel', 'denied'].includes(kind)) actions = [me()];
  else if (kind === 'credits') actions = [<Btn key="s" title="اشحن من AI Studio" icon="external" small variant="ghost" onPress={() => Linking.openURL(STUDIO)} />, hasKey2 ? null : me('مفتاح احتياطي'), retry];
  else if (kind === 'quota_day') actions = [hasKey2 ? null : me('مفتاح احتياطي'), retry];
  else actions = [retry];
  const lines = tried.filter((t) => t.model).slice(0, 4);
  return (
    <Dashed style={style}>
      <T v="note" c="redPen" style={{ fontSize: 15.5, lineHeight: 29 }}>{prefix ? `${text} ${prefix}` : text}</T>
      {lines.length ? (
        <T v="tiny" c="pencil" ltr={false} style={{ lineHeight: 20 }}>
          {lines.map((t) => `${t.model} — ${reasonShort(t.kind)}`).join('\n')}
        </T>
      ) : null}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-start', paddingTop: 8 }}>{actions.filter(Boolean)}</View>
    </Dashed>
  );
}
