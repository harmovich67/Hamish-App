// صفحة النهارده
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Linking, Pressable, View } from 'react-native';
import { arDate, arNum, dayKey, dayOfYear, timeAgo } from '../lib/ar';
import { buildDaily, gradeChallenge } from '../lib/daily';
import { dailyPick } from '../lib/interview';
import { dailyThreads } from '../lib/redthread';
import { askNewCard, openScratch, sharePaper, stamp, toast } from '../lib/events';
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
import { Score } from '../ui/score';
import { ThreadCard } from '../ui/thread';
import { kindFromCode } from '../ui/aierror';
import { TermChip } from '../ui/termsheet';
import { entryCount, entryOfDay, findTerms } from '../lib/wiki';
import { Btn, Highlight, InkTitle, MNote, Wave } from '../ui/sketch';
import { Field, T } from '../ui/text';

const plain = (md) => String(md || '').replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 300);

export function openNews(item) {
  const today = dayKey();
  const p = getState().progress;
  const count = p.newsDay === today ? p.newsCount : 0;
  if (count < 10) {
    update('progress', (s) => ({ ...s, newsDay: today, newsCount: count + 1 }));
    activity('news');
  }
  if (String(item.url).startsWith('hamesh://')) return;
  Linking.openURL(item.url).catch(() => toast('مقدرتش أفتح الرابط', 'error'));
}

export { Score };

// أول الهوم: الزائر مبيشوفش أي حاجة عن Gemini أو المفاتيح أو أسماء الموديلات.
// من غير مفتاح → الصفحة الاحتياطية بتظهر عادي من غير أي رسالة. وفي أي عطل تاني → سطر ودود + «جرّب تاني».
// التفاصيل التقنية (المفتاح، الموديلات) موجودة في «أنا» ← مخ هامش.
/** 📚 من الموسوعة: المصطلحات اللي في سطر اليوم (أو مصطلحات اليوم) — تضغط تعرف معناها فوراً */
function WikiToday({ concept, day }) {
  const ids = useMemo(() => {
    const found = [];
    if (concept.wiki) found.push(concept.wiki);
    for (const m of findTerms(`${concept.title || ''} ${concept.explain_md || ''}`)) if (!found.includes(m.id)) found.push(m.id);
    const seed = dayOfYear();
    for (let i = 0; found.length < 5 && i < 12; i += 1) { const e = entryOfDay(seed * 7 + i * 31); if (e && !found.includes(e.id)) found.push(e.id); }
    return found.slice(0, 5);
  }, [concept, day]);
  return (
    <View style={{ marginTop: 22 }}>
      <InkTitle color="inkBlue">📚 من الموسوعة</InkTitle>
      <T v="small" c="inkSoft" style={{ paddingBottom: 6 }}>مصطلحات ممكن تسأل عنها النهارده — اضغط على أي واحد يطلعلك معناه على طول.</T>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
        {ids.map((id) => <TermChip key={id} id={id} />)}
      </View>
      <Pressable accessibilityRole="link" onPress={() => router.push('/wiki')} style={{ paddingTop: 8, minHeight: 36, justifyContent: 'center' }}>
        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>{`افتح الموسوعة كلها (${arNum(entryCount())} مصطلح) ←`}</T>
      </Pressable>
    </View>
  );
}

function OfflineBanner({ page, hasKey, busy, onRetry }) {
  const t = useTheme();
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => { setDismissed(false); }, [page?.at, page?.errorKind]);

  if (!hasKey) return null;
  if (busy || page.pending) {
    return (
      <Dashed color="inkBlue" style={{ paddingVertical: 10 }}>
        <T v="note" c="inkBlue" style={{ fontSize: 15, lineHeight: 26 }}>✍️ جاري تجهيز صفحتك المخصصة بالذكاء الاصطناعي…</T>
      </Dashed>
    );
  }
  const kind = page.errorKind || kindFromCode(page.errorCode ?? 0, page.error);
  if (kind === 'nokey' || !page.error || dismissed) return null;

  const isKeyIssue = kind === 'badkey' || kind === 'denied';
  const msg = isKeyIssue
    ? 'مفتاح Gemini محتاج مراجعة — دي صفحة من الموسوعة لحد ما تظبطه.'
    : kind === 'network' || kind === 'timeout'
      ? 'مفيش اتصال بالنت دلوقتي — دي صفحة من الموسوعة لحد ما يرجع.'
      : kind === 'credits' || kind === 'quota' || kind === 'quota_day'
        ? 'وصلت لحد الاستخدام المؤقت للـ AI — دي صفحة من الموسوعة، وتقدر تحدّثها بعد شوية.'
        : 'دي صفحة سريعة من الموسوعة — تقدر تحدّثها بالـ AI بضغطة واحدة.';

  return (
    <View style={{ marginVertical: 10, padding: 12, borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.inkBlue, backgroundColor: t.dark ? 'rgba(157,183,255,0.08)' : 'rgba(168,220,255,0.22)' }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <T v="note" c="inkBlue" style={{ flex: 1, fontSize: 15, lineHeight: 26 }}>{msg}</T>
        <Pressable accessibilityRole="button" accessibilityLabel="إخفاء" hitSlop={8} onPress={() => setDismissed(true)} style={{ paddingHorizontal: 6, paddingVertical: 2 }}>
          <T v="small" c="pencil">✕</T>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingTop: 8 }}>
        {onRetry ? <Btn title="حدّث بالـ AI" icon="refresh" small variant="ghost" busy={busy} onPress={onRetry} /> : null}
        {isKeyIssue ? <Btn title="راجع المفتاح" icon="sparkle" small variant="primary" onPress={() => router.push('/me')} /> : null}
      </View>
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
    if (!hasKey) return toast('التصحيح محتاج تفعّل مخ هامش من صفحة «أنا».', 'error');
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
      <View style={{ paddingTop: 14, flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <Btn title={page.answer ? 'صحّح تاني' : 'حليتها — صحّحلي'} icon="pen-red" variant="primary" onPress={grade} busy={busy} />
        <Btn title="شخبط فكرتك" icon="ruler" small variant="ghost" onPress={() => openScratch()} />
        <Btn title="صوّر لهامش" icon="camera" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { snap: '1' } })} />
        <Btn title="فكّرني" icon="bell" small variant="ghost" onPress={() => router.push('/remind')} />
        <Btn title="الموسوعة" icon="book" small variant="ghost" onPress={() => router.push('/wiki')} />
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
  const keyRev = useStore((s) => s.ai.keyRev || 0);
  useStore((s) => s.notebooks);
  useStore((s) => s.interview.progress);
  useStore((s) => s.journal);
  const [day, setDay] = useState(dayKey());
  const [busy, setBusy] = useState(false);
  const page = pages[day];

  const build = useCallback(async (force) => {
    setBusy(true);
    try {
      const p = await buildDaily({ force });
      if (force && p.payload.offline && p.error && p.error !== 'no_key') toast(p.error, 'error');
    } catch (e) {
      toast(e?.message || 'حصلت مشكلة في تحديث الصفحة — جرّب تاني.', 'error');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { if (onboarded) build(false); }, [onboarded, day, hasKey, keyRev, build]);
  useFocusEffect(useCallback(() => {
    if (!onboarded || !hasKey) return;
    const cur = getState().daily.pages[dayKey()];
    if (cur?.payload?.offline && (cur.error === 'no_key' || cur.errorKind === 'nokey' || !cur.at)) {
      build(false);
    }
  }, [onboarded, hasKey, build]));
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
  const iq = dailyPick();
  const threads = dailyThreads(2);

  return (
    <Page seed={`today-${day}`} onRefresh={() => build(true)}>
      {!p ? (
        <View style={{ paddingTop: 30 }}>
          <T v="h1" center>صفحة النهارده</T>
          <Writing label="هامش بيكتبلك صفحة النهارده" sub={hasKey ? 'لو اتأخر، الموسوعة هتلحقك بصفحة في ثواني' : undefined} />
        </View>
      ) : (
        <>
          <View>
            <MNote top={16}>{`يوم\n${arNum(dayNo)}`}</MNote>
            <T v="h1">صفحة النهارده</T>
            <T v="note" c="inkBlue">{p.greeting}</T>
            {p.offline ? <OfflineBanner page={page} hasKey={hasKey} busy={busy} onRetry={() => build(true)} /> : null}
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
              <Btn title="قصّ وشارك" icon="scissors" small variant="ghost" onPress={() => sharePaper({ badge: '📌 سطر اليوم · هامش', title: c.title, body: plain(c.explain_md), code: c.code || '', note: c.margin_note || '', filename: 'hamish-today.png' })} />
            </View>
          </View>

          <WikiToday concept={c} day={day} />

          {iq ? (
            <View style={{ marginTop: 26 }}>
              <Sticky tape color="stickyOrange" tilt={1.2} onPress={() => router.push({ pathname: '/interview', params: { open: iq.id } })} label={`سؤال إنترفيو النهارده: ${iq.q_ar}`}>
                <T v="h2">🎤 سؤال إنترفيو النهارده</T>
                <T v="bold" style={{ fontSize: 16, lineHeight: 28 }}>{iq.q_ar}</T>
                {iq.q_en ? <T v="tiny" ltr style={{ fontSize: 13.5, lineHeight: 22 }}>{iq.q_en}</T> : null}
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingTop: 2 }}>
                  {[1, 2, 3].map((n) => <View key={n} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: n <= iq.level ? t.redPen : 'transparent', borderWidth: 1.5, borderColor: t.redPen }} />)}
                </View>
                <T v="small" c="redPen">جاوب بكلامك الأول، وبعدين قارن ←</T>
              </Sticky>
            </View>
          ) : null}

          {threads.length ? (
            <View style={{ marginTop: 22 }}>
              <InkTitle color="redPen">📎 الخيط الأحمر</InkTitle>
              <T v="small" c="inkSoft" style={{ paddingBottom: 6 }}>حاجات من اللي سجّلته بتتربط بحاجات جديدة النهارده.</T>
              {threads.map((th, i) => <ThreadCard key={i} th={th} />)}
            </View>
          ) : null}

          {picks.length ? (
            <View style={{ marginTop: 28 }}>
              <InkTitle color="inkBlue">{`📰 أهم ${arNum(picks.length)} ${picks.length > 2 ? 'أخبار' : 'خبر'} في مجالك`}</InkTitle>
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
            <T v="tiny" center c="pencil">{page.model === 'offline' ? 'من الكشكول الاحتياطي' : `كتبها: ${page.model}${page.switched ? ' (موديل بديل)' : ''}`} · {timeAgo(page.at)} · {arDate(day, false)}</T>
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
