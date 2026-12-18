// رف الكشاكيل
import { router } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { toast } from '../lib/events';
import { createNotebook, progressOf, suggestions } from '../lib/notebooks';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { PAD_END, PAD_START } from '../theme/tokens';
import { Dashed, Sticky } from '../ui/cards';
import { NotebookCover, Writing } from '../ui/extras';
import { Page } from '../ui/paper';
import { Btn, InkTitle, MNote, Sticker, STICKER_TONES } from '../ui/sketch';
import { Field, T } from '../ui/text';
import { arNum } from '../lib/ar';
import { entryCount } from '../lib/wiki';

function Shelf({ list, lessons }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const inner = Math.min(width, 700) - PAD_START - PAD_END;
  const col = (inner - 22) / 2;
  const rows = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
  return rows.map((row) => (
    <View key={row[0].id} style={{ marginBottom: 22 }}>
      <View style={{ flexDirection: 'row-reverse', gap: 22, paddingHorizontal: 4, alignItems: 'flex-end' }}>
        {row.map((nb) => {
          const p = progressOf(nb, lessons);
          return (
            <View key={nb.id} style={{ width: col - 4 }}>
              <NotebookCover nb={nb} done={p.done} total={p.total} onPress={() => router.push(`/notebook/${nb.id}`)} />
            </View>
          );
        })}
      </View>
      <View style={{ height: 14, marginTop: -1, borderRadius: 3, backgroundColor: '#8a6a4a', borderBottomWidth: 6, borderBottomColor: '#5b432e', boxShadow: `0px 8px 12px -6px ${t.shadow}` }} />
    </View>
  ));
}

export default function Books() {
  const { list, lessons } = useStore((s) => s.notebooks);
  const stack = useStore((s) => s.profile.stack);
  const hasKey = useStore((s) => s.ai.hasKey);
  const [topic, setTopic] = useState('');
  const [busy, setBusy] = useState(false);
  const active = list.filter((n) => n.status !== 'done');
  const done = list.filter((n) => n.status === 'done');

  const create = async (value) => {
    const wanted = value.trim();
    if (!wanted) return toast('اكتب الموضوع الأول ✍️', 'error');
    if (!hasKey) return toast('عشان هامش يعملك كشاكيل حط مفتاح Gemini من صفحة «أنا».', 'error');
    if (busy) return;
    setBusy(true);
    try {
      const id = await createNotebook(wanted);
      setTopic('');
      router.push(`/notebook/${id}`);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page seed="books">
      <T v="h1">الكشاكيل</T>
      <T v="note" c="inkSoft">كل كشكول = موضوع كامل بفصوله ودروسه، متفصّل على قدك.</T>

      <Sticky tape color="stickyBlue" tilt={-1} onPress={() => router.push('/wiki')} label="افتح موسوعة هامش" style={{ marginTop: 18 }}>
        <T v="h2">📚 موسوعة هامش</T>
        <T v="note">{`${arNum(entryCount())} مصطلح بالعامية بأمثلة ونصايح إنترفيو — بتفتح فوراً حتى من غير نت.`}</T>
        <T v="small" c="inkBlue">دوّر، اتصفح الأقسام، وشوف تظليلاتك ←</T>
      </Sticky>

      <View style={{ marginTop: 24 }}>
        <MNote top={4}>✚</MNote>
        <InkTitle>كشكول جديد</InkTitle>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 12, paddingTop: 4 }}>
          <Field style={{ flex: 1, marginBottom: 0 }} value={topic} onChangeText={setTopic} placeholder="عايز أتعلم... (Rust، Redis)" maxLength={200} returnKeyType="go" onSubmitEditing={() => create(topic)} accessibilityLabel="موضوع الكشكول الجديد" />
          <Btn title="اعمله" icon="sparkle" variant="primary" busy={busy} onPress={() => create(topic)} />
        </View>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingTop: 16 }}>
          {suggestions(stack).map((s, i) => <Sticker key={s} label={s} tone={STICKER_TONES[i % 4]} selected={topic === s} onPress={() => { setTopic(s); create(s); }} />)}
        </View>
        {!hasKey ? (
          <Dashed>
            <T v="note" c="redPen" style={{ fontSize: 15.5, lineHeight: 29 }}>عشان هامش يعملك كشاكيل لازم تحط مفتاح Gemini.</T>
            <View style={{ alignItems: 'flex-end', paddingTop: 8 }}><Btn title="حط المفتاح" small variant="primary" onPress={() => router.push('/me')} /></View>
          </Dashed>
        ) : null}
        {busy ? <Writing label="هامش بيرسم فهرس الكشكول" sub="ممكن ياخد نص دقيقة" /> : null}
      </View>

      <View style={{ marginTop: 28 }}>
        <InkTitle color="inkBlue">على الرف</InkTitle>
        <View style={{ paddingTop: 16 }}>
          {active.length ? <Shelf list={active} lessons={lessons} /> : (
            <Sticky tape tilt={-2}><T v="note" center>الرف فاضي لسه — اختار موضوع من فوق وابدأ أول كشكول ✏️</T></Sticky>
          )}
        </View>
      </View>

      {done.length ? (
        <View style={{ marginTop: 16 }}>
          <InkTitle color="greenPen">كشاكيل خلّصتها 🏆</InkTitle>
          <View style={{ paddingTop: 16 }}><Shelf list={done} lessons={lessons} /></View>
        </View>
      ) : null}
    </Page>
  );
}
