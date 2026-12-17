// صفحة النهارده
import { Redirect, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Pressable, View } from 'react-native';
import { arDate, arNum, dayKey, timeAgo } from '../lib/ar';
import { buildDaily, gradeChallenge } from '../lib/daily';
import { askNewCard, stamp, toast } from '../lib/events';
import { continueLesson } from '../lib/notebooks';
import { activity } from '../lib/progress';
import { dueCards } from '../lib/srs';
import { getState, update, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Dashed, ICard, Sticky, tiltFor } from '../ui/cards';
import { CodeBlock } from '../ui/code';
import { Writing } from '../ui/extras';
import { Markdown } from '../ui/markdown';
import { Page } from '../ui/paper';
import { Btn, Highlight, InkTitle, MNote, Wave } from '../ui/sketch';
import { Field, T } from '../ui/text';

export function openNews(item) {
  const today = dayKey();
  const p = getState().progress;
  const count = p.newsDay === today ? p.newsCount : 0;
  if (count < 10) {
    update('progress', (s) => ({ ...s, newsDay: today, newsCount: count + 1 }));
    activity('news');
  }
  Linking.openURL(item.url).catch(() => toast('مقدرتش أفتح الرابط', 'error'));
}

export function Score({ score, size = 92 }) {
  const t = useTheme();
  return (
    <View accessibilityLabel={`الدرجة ${score} من ١٠`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderWidth: 3, borderColor: t.redPen, borderTopLeftRadius: size * 0.55, borderTopRightRadius: size * 0.46, borderBottomRightRadius: size * 0.52, borderBottomLeftRadius: size * 0.44 }} />
      <View style={{ position: 'absolute', left: 3, top: -2, right: -2, bottom: 2, borderWidth: 1, borderColor: t.redPen, borderRadius: size / 2, transform: [{ rotate: '8deg' }] }} />
      <T v="h1" center c="redPen" style={{ lineHeight: 40, fontSize: size * 0.36 }}>{arNum(score)}</T>
      <T v="small" center c="redPen" style={{ lineHeight: 18 }}>/١٠</T>
    </View>
  );
}

function Challenge({ page }) {
  const t = useTheme();
  const ch = page.payload.challenge || {};
  const hasKey = useStore((s) => s.ai.hasKey);
  const [answer, setAnswer] = useState(page.answer || '');
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const fb = page.feedback;
  const grade = async () => {
    if (!answer.trim()) return toast('اكتب حلك الأول ✍️', 'error');
    if (!hasKey) return toast('التصحيح محتاج مفتاح Gemini من صفحة «أنا».', 'error');
    setBusy(true);
    try {
      const r = await gradeChallenge(answer);
      if (r.score >= 8) stamp(r.cheer || 'برافو!', { green: true });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ marginTop: 28 }}>
      <MNote top={18}>{`${'★'.repeat(Math.max(1, Math.min(5, ch.difficulty || 2)))}\n${arNum(ch.minutes || 10)} د`}</MNote>
      <InkTitle color="cover4">🧩 تحدي اليوم</InkTitle>
      <ICard title={ch.title} right={<T v="small" c="pencil">{arNum(ch.minutes || 10)} دقيقة</T>}>
        <Markdown>{ch.prompt_md}</Markdown>
        {ch.hint ? (
          <Pressable accessibilityRole="button" onPress={() => setHint((h) => !h)} style={{ paddingTop: 4 }}>
            <T v="note" c="pencil">{hint ? '💡 التلميح:' : '💡 تلميح؟'}</T>
            {hint ? <T v="note" c="inkBlue">{ch.hint}</T> : null}
          </Pressable>
        ) : null}
      </ICard>
      <View style={{ backgroundColor: t.paperWhite, marginTop: 8, borderRadius: 3, paddingHorizontal: 10, boxShadow: `0px 8px 18px -12px ${t.shadow}` }}>
        <Field value={answer} onChangeText={setAnswer} multiline mono ltr placeholder="اكتب حلك هنا" minHeight={180} style={{ marginBottom: 0 }} inputStyle={{ borderBottomWidth: 0 }} />
      </View>
      <View style={{ paddingTop: 14, alignItems: 'flex-end' }}>
        <Btn title={page.answer ? 'صحّح تاني' : 'حليتها — صحّحلي'} icon="pen-red" variant="primary" onPress={grade} busy={busy} />
      </View>
      {busy ? <Writing label="هامش بيصحّح بالقلم الأحمر" /> : null}
      {fb && !busy ? (
        <View style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row-reverse', gap: 14, alignItems: 'center' }}>
            <Score score={fb.score} />
            <View style={{ flex: 1 }}>
              <T v="h2" c={fb.correct ? 'greenPen' : 'redPen'}>{fb.cheer}</T>
              {(fb.notes || []).map((n, i) => <T key={i} v="note" c="redPen" style={{ lineHeight: 28 }}>• {n}</T>)}
            </View>
          </View>
          {fb.better ? (<><T v="small">نسخة أحسن:</T><CodeBlock code={fb.better.replace(/^```\w*\n?|```$/g, '')} lang={page.payload.concept?.lang} /></>) : null}
        </View>
      ) : null}
    </View>
  );
}

export default function Today() {
  const t = useTheme();
  const onboarded = useStore((s) => s.profile.onboarded);
  const profile = useStore((s) => s.profile);
  const pages = useStore((s) => s.daily.pages);
  const cards = useStore((s) => s.cards.list);
  const feeds = useStore((s) => s.feeds.items);
  const hasKey = useStore((s) => s.ai.hasKey);
  useStore((s) => s.notebooks);
  const [day, setDay] = useState(dayKey());
  const [busy, setBusy] = useState(false);
  const page = pages[day];

  const build = useCallback(async (force) => {
    setBusy(true);
    try {
      const p = await buildDaily({ force });
      if (force && p.payload.offline && p.error && p.error !== 'no_key') toast(p.error, 'error');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { if (onboarded) build(false); }, [onboarded, day, hasKey, build]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setDay(dayKey()); });
    return () => sub.remove();
  }, []);

  if (!onboarded) return <Redirect href="/welcome" />;

  const p = page?.payload;
  const due = dueCards(cards).length;
  const next = continueLesson();
  const dayNo = Object.keys(pages).length || 1;
  const picks = (p?.news_picks || []).map((pick) => ({ pick, n: feeds.find((i) => i.nid === Number(pick.feed_item_id)) })).filter((x) => x.n);
  const c = p?.concept || {};

  return (
    <Page seed={`today-${day}`} onRefresh={() => build(true)}>
      {!p ? (
        <View style={{ paddingTop: 30 }}>
          <T v="h1" center>صفحة النهارده</T>
          <Writing label="هامش بيكتبلك صفحة النهارده" sub={hasKey ? 'بياخد حوالي نص دقيقة أول مرة' : undefined} />
        </View>
      ) : (
        <>
          <View>
            <MNote top={16}>{`يوم\n${arNum(dayNo)}`}</MNote>
            <T v="h1">صفحة النهارده</T>
            <T v="note" c="inkBlue">{p.greeting}</T>
            {p.offline ? (
              <Dashed>
                <T v="note" c="redPen" style={{ fontSize: 15.5, lineHeight: 29 }}>
                  {hasKey ? 'الـ AI مش متاح دلوقتي، فدي صفحة من الكشكول الاحتياطي.' : 'هامش لسه نايم 😴 — حط مفتاح Gemini (مجاني) عشان يكتبلك صفحة مخصوصة ليك كل يوم. لحد ما تعمل كده، دي صفحة من الكشكول الاحتياطي.'}
                </T>
                {page.error && page.error !== 'no_key' ? <T v="small" c="redPen">{page.error}</T> : null}
                <View style={{ alignItems: 'flex-end', paddingTop: 8 }}>
                  {hasKey
                    ? <Btn title="جرّب تاني" icon="refresh" small variant="ghost" busy={busy} onPress={() => build(true)} />
                    : <Btn title="حط المفتاح" icon="sparkle" small variant="primary" onPress={() => router.push('/me')} />}
                </View>
              </Dashed>
            ) : null}
          </View>

          <View style={{ marginTop: 26 }}>
            {c.margin_note ? <MNote top={40}>{c.margin_note}</MNote> : null}
            <InkTitle>📌 سطر اليوم</InkTitle>
            <T v="bold" style={{ fontSize: 18.5 }}>{c.title}</T>
            <Markdown mark={c.highlight}>{c.explain_md}</Markdown>
            {c.code ? <CodeBlock code={c.code} lang={c.lang} /> : null}
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
              <Btn title="اعمله كارت" icon="cards" small variant="ghost" onPress={() => askNewCard({ front: `اشرح: ${c.title}`, back: c.explain_md })} />
              <Btn title="اشرحلي أكتر" icon="chat" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { q: `اشرحلي أكتر: ${c.title}`, mode: 'explain' } })} />
            </View>
          </View>

          {picks.length ? (
            <View style={{ marginTop: 28 }}>
              <InkTitle color="inkBlue">📰 الهامش الإخباري</InkTitle>
              <View style={{ paddingTop: 6 }}>
                {picks.map(({ pick, n }, i) => (
                  <Sticky key={n.nid} tape color={['sticky', 'stickyPink', 'stickyBlue'][i % 3]} tilt={tiltFor(n.url)} delay={i * 90} onPress={() => openNews(n)} label={n.title}>
                    <T v="bold" style={{ fontSize: 15.5, lineHeight: 26 }}>{n.title}</T>
                    {n.summary ? <T v="tiny" style={{ fontSize: 14, lineHeight: 24 }}>{n.summary}</T> : null}
                    <T v="small" c="redPen" style={{ paddingTop: 2 }}>← {pick.why_for_you}</T>
                    <T v="tiny" c="pencil">{n.source} · {timeAgo(n.ts)}</T>
                  </Sticky>
                ))}
              </View>
              <Pressable accessibilityRole="link" onPress={() => router.push('/gazette')}>
                <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>افتح الجريدة كلها ←</T>
              </Pressable>
            </View>
          ) : null}

          {p.fresh?.length ? (
            <View style={{ marginTop: 26 }}>
              <MNote top={2}>✦</MNote>
              <InkTitle color="greenPen">✨ جديد في مجالك الأسبوع ده</InkTitle>
              {p.fresh.map((f, i) => (
                <View key={i} style={{ marginBottom: 8 }}>
                  <Highlight color="hlGreen">{f.title}</Highlight>
                  <T v="body" c="inkSoft">{f.summary}</T>
                </View>
              ))}
              {(p.sources || []).map((s, i) => (
                <Pressable key={i} accessibilityRole="link" onPress={() => Linking.openURL(s.url)}>
                  <T v="tiny" c="inkBlue" style={{ textDecorationLine: 'underline', lineHeight: 24 }} numberOfLines={1}>🔗 {s.title}</T>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Challenge key={`${day}-${p.challenge?.title}`} page={page} />

          <View style={{ marginTop: 26 }}>
            <Sticky tape color="stickyGreen" tilt={1.4} onPress={() => router.push('/review')}>
              <T v="h2">🔁 مراجعة سريعة</T>
              {due ? <T v="note">عندك <T v="note" c="redPen" style={{ fontFamily: F.handBold }}>{arNum(due)}</T> كارت مستنيين.</T> : <T v="note">مفيش كروت مستنية — برافو! 🎉</T>}
              <T v="small">{p.review_nudge}</T>
            </Sticky>
            {next ? (
              <Sticky tape color="stickyBlue" tilt={-1.6} delay={90} onPress={() => router.push(`/lesson/${next.id}`)}>
                <T v="h2">📖 كمّل من مكانك</T>
                <T v="bold" style={{ fontSize: 15.5, lineHeight: 26 }}>{next.title}</T>
                <T v="small">في «{next.notebook}»</T>
              </Sticky>
            ) : (
              <Sticky tape color="stickyBlue" tilt={-1.6} delay={90} onPress={() => router.push('/books')}>
                <T v="h2">📓 ابدأ كشكول</T>
                <T v="small">اختار موضوع وهامش هيعملك كشكول كامل بفصوله ودروسه.</T>
              </Sticky>
            )}
          </View>

          {p.quote?.text ? (
            <View style={{ alignItems: 'center', paddingVertical: 14, transform: [{ rotate: '-2deg' }] }}>
              <T v="latin" center c="inkBlue" style={{ fontSize: 21, lineHeight: 30 }} ltr={!/[\u0600-\u06FF]/.test(p.quote.text)} f={/[\u0600-\u06FF]/.test(p.quote.text) ? F.hand : F.latin}>“{p.quote.text}”</T>
              <T v="note" center c="pencil">— {p.quote.by}</T>
            </View>
          ) : null}

          <View style={{ alignItems: 'center', gap: 12, paddingTop: 8 }}>
            <Btn title="اكتب في يومياتك" icon="journal" variant="ghost" onPress={() => router.push('/journal')} />
            <T v="tiny" center c="pencil">{page.model === 'offline' ? 'من الكشكول الاحتياطي' : `كتبها: ${page.model}`} · {timeAgo(page.at)} · {arDate(day, false)}</T>
            {hasKey && !p.offline ? (
              <Pressable accessibilityRole="button" onPress={() => build(true)} disabled={busy}>
                <T v="tiny" center c="pencil" style={{ textDecorationLine: 'underline' }}>{busy ? 'بيكتب…' : 'اكتب الصفحة من جديد'}</T>
              </Pressable>
            ) : null}
            <View style={{ width: 90 }}><Wave color={t.pencil} /></View>
          </View>
        </>
      )}
    </Page>
  );
}
