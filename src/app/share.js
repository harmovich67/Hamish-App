// قصاصة واردة: حاجة جاية من «مشاركة» في أي تطبيق (أو رابط بتلصقه) → احفظها، اعملها كارت، سجّلها، أو اسأل عنها.
import { router, useLocalSearchParams } from 'expo-router';
import { useIncomingShare } from 'expo-sharing';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { firstUrl, logBug, makeCard, normalize, saveToGazette } from '../lib/clip';
import { Dashed } from '../ui/cards';
import { Back } from '../ui/nav';
import { Page } from '../ui/paper';
import { Btn } from '../ui/sketch';
import { Field, T } from '../ui/text';

function Receiver({ onClip }) {
  const { sharedPayloads, clearSharedPayloads } = useIncomingShare();
  useEffect(() => {
    if (!sharedPayloads?.length) return;
    let text = '';
    let url = '';
    for (const p of sharedPayloads) {
      const v = String(p.value || '');
      if (!v) continue;
      if (p.shareType === 'url' || /^https?:\/\//i.test(v.trim())) url = url || v.trim();
      else if (String(p.mimeType || 'text/plain').startsWith('text/') || p.shareType === 'text') text = text ? `${text}\n${v}` : v;
    }
    if (text || url) onClip({ text, url });
  }, [sharedPayloads]); // eslint-disable-line react-hooks/exhaustive-deps
  return <View />;
}

export default function Share() {
  const params = useLocalSearchParams();
  const [title, setTitle] = useState(String(params.title || ''));
  const [url, setUrl] = useState(String(params.url || ''));
  const [text, setText] = useState(String(params.text || ''));
  const [done, setDone] = useState('');

  const apply = ({ text: tx = '', url: u = '', title: ti = '' }) => {
    const c = normalize({ title: ti, url: u, text: tx });
    setTitle(c.title === c.url ? '' : c.title);
    setUrl(c.url);
    setText(c.text);
    haptic('success');
  };
  useEffect(() => {
    if (params.text && !params.url) apply({ text: String(params.text), title: String(params.title || '') });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const clip = { title, url, text };
  const has = !!(title.trim() || url.trim() || text.trim());
  const looksCode = text.split('\n').length >= 3 && !firstUrl(text);

  const run = (fn) => {
    if (!has) return toast('الصق رابط أو نص الأول ✍️', 'error');
    fn();
  };
  const toGazette = () => run(() => {
    const r = saveToGazette(clip);
    sfx('pencil');
    toast(r.message, r.ok ? 'success' : 'error');
    if (r.ok) setDone('gazette');
  });
  const toCard = () => run(() => {
    const [msg, kind] = makeCard(clip);
    toast(msg, kind);
    if (kind !== 'error') setDone('card');
  });
  const toBug = () => run(() => {
    if (logBug(clip)) { toast('اتسجّلت في كشكول الأخطاء 🐞 (وبقت كارت مراجعة)'); setDone('bug'); }
  });
  const toAsk = () => run(() => {
    const body = [title && `العنوان: ${title}`, url && `الرابط: ${url}`, text].filter(Boolean).join('\n');
    router.push({ pathname: '/ask', params: { mode: 'explain', q: `اقرأ واشرحلي الموضوع ده:\n${body.slice(0, 1500)}` } });
  });

  return (
    <Page seed="share">
      {Platform.OS !== 'web' ? <Receiver onClip={apply} /> : null}
      <Back label="الجريدة" to="/gazette" />
      <T v="h1">قصاصة واردة ✂</T>
      <T v="note" c="inkSoft">أي مقال أو كود أو رابط تشاركه لهامش بيجيلك هنا — اختار تعمل بيه إيه.</T>

      <View style={{ marginTop: 14 }}>
        <Field label="العنوان" value={title} onChangeText={setTitle} maxLength={200} />
        <Field label="الرابط" value={url} onChangeText={setUrl} ltr maxLength={600} placeholder="https://…" keyboardType="url" />
        <Field label="النص أو الملاحظة" value={text} onChangeText={setText} multiline maxLength={3000} minHeight={120} />
      </View>

      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
        <Btn title="احفظها في الجريدة" icon="bookmark" variant="primary" onPress={toGazette} />
        <Btn title="اعملها كارت مراجعة" icon="cards" variant="ghost" onPress={toCard} />
        <Btn title="سجّلها في كشكول الأخطاء" icon="bug" variant="ghost" onPress={toBug} />
        <Btn title="اشرحلي يا هامش" icon="chat" variant="ghost" onPress={toAsk} />
        {looksCode ? <Btn title="صحّحه بالقلم الأحمر" icon="pen-red" variant="red" onPress={() => router.push('/code-review?shared=1')} /> : null}
      </View>

      {done ? (
        <Dashed color="greenPen">
          <T v="note" c="greenPen" style={{ fontSize: 15.5 }}>تمام ✓ {done === 'gazette' ? 'القصاصة بقت في «قصاصاتي» في الجريدة.' : done === 'card' ? 'الكارت هيظهرلك في المراجعة.' : 'اتسجّلت.'}</T>
          <View style={{ alignItems: 'flex-end', paddingTop: 8 }}>
            <Btn title={done === 'gazette' ? 'افتح قصاصاتي' : 'تمام'} small variant="ghost" onPress={() => (done === 'gazette' ? router.replace('/gazette') : setDone(''))} />
          </View>
        </Dashed>
      ) : null}
    </Page>
  );
}
