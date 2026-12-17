// يومياتي + كشكول الأخطاء
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { arDate, dayKey, timeAgo } from '../lib/ar';
import { reflect, saveBug, saveJournal } from '../lib/actions';
import { toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { Empty, ICard, Sticky, tiltFor } from '../ui/cards';
import { Writing } from '../ui/extras';
import { Icon } from '../ui/icons';
import { Page } from '../ui/paper';
import { Back } from '../ui/nav';
import { Btn, Highlight, InkTitle, MNote, Sticker } from '../ui/sketch';
import { Field, T } from '../ui/text';

const MOODS = [['😄', 'فلّ'], ['🙂', 'تمام'], ['😐', 'عادي'], ['😕', 'متلخبط'], ['😫', 'مضغوط']];

export default function Journal() {
  const t = useTheme();
  const { days, bugs, reflections } = useStore((s) => s.journal);
  const hasKey = useStore((s) => s.ai.hasKey);
  const today = dayKey();
  const [date, setDate] = useState(today);
  const isToday = date === today;
  const entry = days[date] || {};
  const [draft, setDraft] = useState({ did: entry.did || '', learned: entry.learned || '', blocked: entry.blocked || '', mood: entry.mood || '' });
  const [bug, setBug] = useState({ problem: '', cause: '', solution: '', tags: '' });
  const [busy, setBusy] = useState(false);
  const dirty = useRef(false);
  const latest = useRef(draft);
  latest.current = draft;

  const edit = (patch) => { dirty.current = true; setDraft((d) => ({ ...d, ...patch })); };
  // اللي كتبته ميضيعش لو خرجت من غير ما تدوس «اكتبها»
  useEffect(() => () => { if (dirty.current) saveJournal(latest.current); }, []);

  const openDay = (d) => {
    if (dirty.current) { saveJournal(latest.current); dirty.current = false; }
    const e = days[d] || {};
    setDraft({ did: e.did || '', learned: e.learned || '', blocked: e.blocked || '', mood: e.mood || '' });
    setDate(d);
  };
  const save = () => {
    saveJournal(draft);
    dirty.current = false;
    haptic('success');
    sfx('pencil');
    toast('اتكتبت في يومياتك 📔');
  };
  const read = async () => {
    if (!hasKey) return toast('محتاج مفتاح Gemini من صفحة «أنا».', 'error');
    if (dirty.current) { saveJournal(draft); dirty.current = false; }
    setBusy(true);
    try {
      await reflect();
      sfx('flip');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const addBug = () => {
    if (!bug.problem.trim() || !bug.solution.trim()) return toast('اكتب المشكلة والحل على الأقل 🐞', 'error');
    saveBug(Object.fromEntries(Object.entries(bug).map(([k, v]) => [k, v.trim()])));
    setBug({ problem: '', cause: '', solution: '', tags: '' });
    haptic('success');
    toast('الـ bug اتسجّل واتعمل منه كارت مراجعة 🗂');
  };

  const past = Object.keys(days).sort().reverse().filter((d) => d !== today).slice(0, 14);
  const note = reflections[0];

  return (
    <Page seed="journal">
      <Back label="أنا" to="/me" />
      <T v="h1">يومياتي</T>
      <T v="note" c="inkSoft">{arDate(date)}</T>
      {past.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
          {[today, ...past].map((d) => (
            <View key={d} style={{ transform: [{ scaleX: -1 }] }}>
              <Sticker label={d === today ? 'النهارده' : arDate(d, false)} selected={d === date} onPress={() => openDay(d)} />
            </View>
          ))}
        </ScrollView>
      ) : null}

      {note ? (
        <Sticky tape color="stickyBlue" tilt={-1.6}>
          <T v="h2">📝 ملاحظة من هامش</T>
          {note.pattern ? <T v="note"><Highlight color="hlBlue" v="note">لاحظت:</Highlight> {note.pattern}</T> : null}
          <T v="note">{note.advice}</T>
          {note.cheer ? <T v="note" c="redPen">{note.cheer}</T> : null}
          <T v="tiny" c="pencil">{timeAgo(note.at)}</T>
        </Sticky>
      ) : null}

      <View style={{ marginTop: 16 }}>
        <InkTitle>مودّك النهارده</InkTitle>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingVertical: 4 }}>
          {MOODS.map(([emo, label]) => <Sticker key={emo} emoji={emo} label={label} selected={draft.mood === emo} onPress={() => isToday && edit({ mood: emo })} />)}
        </View>
        <View style={{ marginTop: 22 }}>
          <InkTitle>النهارده عملت إيه؟</InkTitle>
          <Field value={draft.did} onChangeText={(v) => edit({ did: v })} multiline minHeight={140} maxLength={6000} placeholder="اكتب براحتك..." editable={isToday} accessibilityLabel="عملت إيه" />
          <InkTitle color="greenPen">اتعلمت إيه؟</InkTitle>
          <Field value={draft.learned} onChangeText={(v) => edit({ learned: v })} multiline minHeight={64} maxLength={600} editable={isToday} accessibilityLabel="اتعلمت إيه" />
          <InkTitle color="redPen">إيه اللي ضايقني؟</InkTitle>
          <Field value={draft.blocked} onChangeText={(v) => edit({ blocked: v })} multiline minHeight={64} maxLength={600} editable={isToday} accessibilityLabel="إيه اللي ضايقك" />
        </View>
        {isToday ? (
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12, paddingTop: 6 }}>
            <Btn title="اكتبها" icon="pencil" variant="primary" onPress={save} />
            <Btn title="هامش يقرا يومياتي" icon="sparkle" variant="ghost" busy={busy} onPress={read} />
          </View>
        ) : null}
        {busy ? <Writing label="هامش بيقرا يومياتك" /> : null}
      </View>

      <View style={{ marginTop: 30 }}>
        <MNote top={4}>🐞</MNote>
        <InkTitle color="redPen">كشكول الأخطاء</InkTitle>
        <T v="small">كل bug صعب حلّيته اكتبه هنا — هيتحول لكارت مراجعة عشان متقعش فيه تاني.</T>
        <ICard title="Bug جديد" right={<Icon name="bug" size={24} />}>
          <Field label="المشكلة" value={bug.problem} onChangeText={(v) => setBug((b) => ({ ...b, problem: v }))} maxLength={1500} placeholder="الـ API بيرجع 500 مع الطلبات الكبيرة" />
          <Field label="السبب" value={bug.cause} onChangeText={(v) => setBug((b) => ({ ...b, cause: v }))} maxLength={1500} placeholder="الـ body size limit في nginx" />
          <Field label="الحل" value={bug.solution} onChangeText={(v) => setBug((b) => ({ ...b, solution: v }))} multiline maxLength={3000} placeholder="client_max_body_size 20M;" />
          <Field label="tags" value={bug.tags} onChangeText={(v) => setBug((b) => ({ ...b, tags: v }))} ltr maxLength={120} placeholder="nginx, api" autoCapitalize="none" />
          <View style={{ alignItems: 'flex-start' }}><Btn title="سجّل الـ bug" small variant="red" onPress={addBug} /></View>
        </ICard>
        {bugs.map((b) => (
          <View key={b.id} style={{ transform: [{ rotate: `${tiltFor(b.id, 0.7)}deg` }] }}>
            <ICard title={`🐞 ${b.problem.length > 40 ? `${b.problem.slice(0, 39)}…` : b.problem}`} right={<T v="tiny" c="pencil">{arDate(dayKey(new Date(b.at)), false)}</T>}>
              {b.cause ? <T v="body"><T v="bold">السبب:</T> {b.cause}</T> : null}
              <T v="body"><T v="bold" c="greenPen">الحل:</T> {b.solution}</T>
              {b.tags ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, paddingTop: 4 }}>
                  {b.tags.split(',').map((x) => x.trim()).filter(Boolean).map((x) => (
                    <View key={x} style={{ backgroundColor: t.hlBlue, borderRadius: 3, paddingHorizontal: 7 }}><T v="tiny" ltr style={{ color: t.ink }}>{x}</T></View>
                  ))}
                </View>
              ) : null}
            </ICard>
          </View>
        ))}
        {!bugs.length ? <Empty emoji="🐞" title="لسه مسجلتش أي bug" /> : null}
      </View>
    </Page>
  );
}
