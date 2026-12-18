// صفحة الدرس: بيتكتب أول مرة تفتحه + اختبار بالقلم + ختم "خلص"
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { arNum } from '../../lib/ar';
import { askNewCard, openScratch, stamp, toast } from '../../lib/events';
import { haptic, sfx } from '../../lib/fx';
import { completeLesson, ensureLesson } from '../../lib/notebooks';
import { useStore } from '../../store/store';
import { useTheme } from '../../theme/theme';
import { F } from '../../theme/tokens';
import { Dashed, ICard, Sticky } from '../../ui/cards';
import { Writing } from '../../ui/extras';
import { WikiWhileWaiting } from '../../ui/termsheet';
import { Markdown } from '../../ui/markdown';
import { confirm } from '../../ui/overlays';
import { Page } from '../../ui/paper';
import { Back } from '../../ui/nav';
import { Btn, InkTitle, MNote } from '../../ui/sketch';
import { T } from '../../ui/text';

const MSGS = ['هامش بيكتب الدرس ده عشانك', 'بيدوّر على أحسن مثال', 'بيكتب الكود على ورق المربعات', 'بيحضّر أسئلة تختبر فهمك'];

function Quiz({ quiz, onPass }) {
  const t = useTheme();
  const [picks, setPicks] = useState({});
  const answered = Object.keys(picks).length;
  const right = quiz.filter((q, i) => picks[i] === q.answer_index).length;
  const all = answered === quiz.length;
  const score = Math.round((right / quiz.length) * 100);
  const fired = useRef(false);

  useEffect(() => {
    if (all && score >= 67 && !fired.current) { fired.current = true; onPass(score); }
  }, [all, score, onPass]);

  return (
    <View style={{ marginTop: 26 }}>
      <MNote top={4}>✍</MNote>
      <InkTitle color="greenPen">اختبر نفسك</InkTitle>
      {quiz.map((q, qi) => {
        const pick = picks[qi];
        const done = pick !== undefined;
        return (
          <ICard key={qi} title={`سؤال ${arNum(qi + 1)}`}>
            <T v="bold">{q.q}</T>
            {q.options.map((opt, oi) => {
              const correct = done && oi === q.answer_index;
              const wrong = done && oi === pick && !correct;
              return (
                <Pressable
                  key={oi}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: pick === oi, disabled: done }}
                  disabled={done}
                  onPress={() => {
                    const ok = oi === q.answer_index;
                    haptic(ok ? 'success' : 'error');
                    sfx('pencil');
                    setPicks((p) => ({ ...p, [qi]: oi }));
                  }}
                  style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 8, borderWidth: 2, borderRadius: 30, borderColor: correct ? t.greenPen : wrong ? t.redPen : 'transparent' }}
                >
                  <View style={{ width: 19, height: 19, borderRadius: 10, borderWidth: 1.8, borderColor: t.inkSoft, alignItems: 'center', justifyContent: 'center', backgroundColor: done && pick === oi ? t.inkBlue : 'transparent' }} />
                  <T v="body" style={[{ flex: 1, lineHeight: 28 }, wrong && { textDecorationLine: 'line-through', textDecorationColor: t.redPen }]}>{opt}</T>
                  {correct ? <T v="body" c="greenPen">✓</T> : null}
                  {wrong ? <T v="body" c="redPen">✗</T> : null}
                </Pressable>
              );
            })}
            {done ? <T v="note" c={pick === q.answer_index ? 'greenPen' : 'redPen'} style={{ paddingTop: 4 }}>{pick === q.answer_index ? '✓ صح! ' : '✗ لأ — '}{q.why}</T> : null}
          </ICard>
        );
      })}
      {all ? (
        <View style={{ alignItems: 'center', gap: 10 }}>
          <T v="h2" center>{arNum(right)} من {arNum(quiz.length)} {score >= 67 ? '— برافو 👏' : '— راجع الدرس تاني وجرّب'}</T>
          {score < 67 ? (
            <View style={{ flexDirection: 'row-reverse', gap: 12 }}>
              <Btn title="جرّب الأسئلة تاني" small variant="ghost" onPress={() => setPicks({})} />
              <Btn title="خلّصه كده" small variant="green" onPress={() => onPass(score)} />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export default function Lesson() {
  const { id } = useLocalSearchParams();
  const lesson = useStore((s) => s.notebooks.lessons[id]);
  const nb = useStore((s) => s.notebooks.list.find((n) => n.id === lesson?.nb));
  const lessons = useStore((s) => s.notebooks.lessons);
  const hasKey = useStore((s) => s.ai.hasKey);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(0);

  const write = async (force) => {
    setError(null);
    setBusy(true);
    try {
      await ensureLesson(id, { force });
      sfx('flip');
    } catch (e) {
      setError(e.message);
      if (force) toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const ready = !!lesson?.body;
  useEffect(() => {
    if (lesson && !ready && hasKey) write(false);
  }, [id, ready, hasKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!busy) return undefined;
    const timer = setInterval(() => setMsg((m) => (m + 1) % MSGS.length), 3500);
    return () => clearInterval(timer);
  }, [busy]);

  if (!lesson || !nb) return <Redirect href="/books" />;
  const index = nb.lessonIds.indexOf(id);
  const prev = lessons[nb.lessonIds[index - 1]];
  const next = lessons[nb.lessonIds[index + 1]];

  const complete = (score) => {
    const r = completeLesson(id, score);
    stamp(r.finished ? 'الكشكول خلص!' : 'خلص ✓', { green: true, sub: `${arNum(score)}٪` });
    if (r.added) setTimeout(() => toast(`اتعمل ${arNum(r.added)} كارت مراجعة من الدرس 🗂`), 1800);
  };

  return (
    <Page seed={id} key={id}>
      <Back label={nb.title} to={`/notebook/${nb.id}`} />
      <T v="small">الفصل {arNum(lesson.chapter)} · {lesson.chapterTitle} · درس {arNum(index + 1)} من {arNum(nb.lessonIds.length)}</T>
      {lesson.summary ? <MNote top={96}>{lesson.summary}</MNote> : null}
      <T v="h1" style={{ lineHeight: 52, fontSize: 28 }}>{lesson.title}</T>
      {lesson.completedAt ? (
        <View style={{ alignSelf: 'flex-start', borderWidth: 3, borderColor: '#1E7A46', borderRadius: 40, paddingHorizontal: 12, transform: [{ rotate: '-10deg' }] }}>
          <T v="note" center c="greenPen" style={{ fontFamily: F.handBold }}>خلص ✓ {arNum(lesson.score || 0)}٪</T>
        </View>
      ) : null}

      {!ready ? (
        <View style={{ paddingTop: 16 }}>
          {busy ? <Writing label={MSGS[msg]} sub="الدرس بيتكتب مرة واحدة ويتحفظ على موبايلك" /> : null}
          <WikiWhileWaiting busy={busy} text={`${lesson.title} ${lesson.chapterTitle || ''} ${nb.title} ${lesson.summary || ''}`} />
          {error ? (
            <Dashed>
              <T v="note" c="redPen">{error}</T>
              <View style={{ alignItems: 'flex-end', paddingTop: 8 }}><Btn title="جرّب تاني" icon="refresh" small variant="ghost" onPress={() => write(false)} /></View>
            </Dashed>
          ) : null}
          {!hasKey ? (
            <Dashed>
              <T v="note" c="redPen">الدرس ده لسه ما اتكتبش. حط مفتاح Gemini وهامش هيكتبه.</T>
              <View style={{ alignItems: 'flex-end', paddingTop: 8 }}><Btn title="حط المفتاح" small variant="primary" onPress={() => router.push('/me')} /></View>
            </Dashed>
          ) : null}
        </View>
      ) : (
        <>
          <View style={{ marginTop: 8 }}>
            <Markdown>{lesson.body}</Markdown>
          </View>
          {lesson.watchOut ? (
            <Sticky tape color="stickyPink" tilt={-1.8}>
              <T v="h2">⚠ خلي بالك</T>
              <T v="note">{lesson.watchOut}</T>
            </Sticky>
          ) : null}
          {lesson.quiz?.length ? <Quiz key={lesson.quiz[0]?.q} quiz={lesson.quiz} onPass={complete} /> : (
            <View style={{ alignItems: 'center', marginTop: 20 }}><Btn title="خلّصت الدرس ✓" variant="green" onPress={() => complete(100)} /></View>
          )}
        </>
      )}

      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 26 }}>
        {prev ? <Btn title="اللي فات" icon="arrow-r" small variant="ghost" onPress={() => router.replace(`/lesson/${prev.id}`)} /> : <View />}
        <Btn title="اسأل عن الدرس" icon="chat" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { q: `عندي سؤال في درس «${lesson.title}»: `, mode: 'explain' } })} />
        {next ? <Btn title="الجاي" icon="arrow-l" small variant="primary" onPress={() => router.replace(`/lesson/${next.id}`)} /> : <View />}
      </View>
      {ready ? (
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 18, marginTop: 16 }}>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => askNewCard({ front: `إيه أهم فكرة في: ${lesson.title}؟`, back: lesson.summary || '' })}>
            <T v="small" c="pencil" style={{ textDecorationLine: 'underline' }}>اعمل كارت من الدرس</T>
          </Pressable>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => openScratch()}>
            <T v="small" c="pencil" style={{ textDecorationLine: 'underline' }}>شخبط ملخص</T>
          </Pressable>
          {hasKey ? (
            <Pressable accessibilityRole="button" hitSlop={8} disabled={busy} onPress={async () => { if (await confirm('تخلي هامش يكتب الدرس من الأول؟', 'النسخة الحالية هتتشال.', 'اكتبه')) write(true); }}>
              <T v="small" c="pencil" style={{ textDecorationLine: 'underline' }}>{busy ? 'بيكتب…' : 'اكتبه من جديد'}</T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Page>
  );
}
