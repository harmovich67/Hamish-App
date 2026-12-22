// بنك الإنترفيو: أسئلة مصنّفة، جاوب بكلامك الأول وبعدين قارن، قيّم نفسك والكروت بتتعمل لوحدها.
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { arNum, timeAgo } from '../lib/ar';
import { shareCard } from '../lib/cardshare';
import { toast, stamp, openScratch } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import {
  LEVEL_NAMES, PER_PAGE, VIEWS, addQuestionCard, gradeQuestion, isNew, listQuestions, progressOf, questionById,
  refreshQuestions, refreshWait, setLang, stats, toggleBookmark, topicById, topicList,
} from '../lib/interview';
import { forQuestion } from '../lib/redthread';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { ICard, Progress, Sticky } from '../ui/cards';
import { CodeBlock, copyText } from '../ui/code';
import { CacheFlow } from '../ui/diagram';
import { Writing } from '../ui/extras';
import { Markdown } from '../ui/markdown';
import { Page } from '../ui/paper';
import { SText } from '../ui/seltext';
import { Btn, InkTitle, MNote, Sticker } from '../ui/sketch';
import { Field, Span, T } from '../ui/text';
import { RedPill, ThreadCallout } from '../ui/thread';

const TONE = { yellow: 'hlYellow', pink: 'hlPink', blue: 'hlBlue', green: 'hlGreen' };
const STICKY = { yellow: 'sticky', pink: 'stickyPink', blue: 'stickyBlue', green: 'stickyGreen' };
const VIEW_TONE = { all: 'hlBlue', new: 'hlGreen', todo: 'hlPink', saved: 'hlPink', mastered: 'hlGreen' };
const LANGS = [['ar', 'عربي'], ['both', 'AR + EN'], ['en', 'English']];
const GRADES = [{ g: 0, label: 'نسيت', variant: 'red' }, { g: 3, label: 'صعب', variant: 'pink' }, { g: 4, label: 'تمام', variant: 'blue' }, { g: 5, label: 'سهل', variant: 'green' }];
const dots = (l) => '●'.repeat(l) + '○'.repeat(3 - l);

/** يقسّم فقرة الإجابة لخلاصة سريعة + نقاط واضحة بدون ما يكسر Markdown أو أرقام الإصدارات/الأكواد */
function splitAnswer(src) {
  const text = String(src || '').trim();
  if (!text) return { rich: true, lead: '', points: [] };
  if (/(^|\n)\s*(#{1,4}\s|[-*•]\s|\d+[.)]\s|```|>)/.test(text)) {
    return { rich: true, lead: '', points: [] };
  }
  const sentences = [];
  let start = 0;
  let inCode = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '`') { inCode = !inCode; continue; }
    if (inCode) continue;
    if ((ch === '.' || ch === '؟' || ch === '!') && (i === text.length - 1 || /\s/.test(text[i + 1]))) {
      const prev = text.slice(Math.max(0, i - 6), i);
      const next = text.slice(i + 1).trimStart();
      // تجاهل الاختصارات والنقط داخل الأرقام مثل 8.4 أو Node.js أو e.g.
      if (ch === '.' && (/\d$/.test(prev) || /\b(?:e\.g|i\.e|vs|etc|Dr|Mr)$/i.test(prev))) continue;
      if (i - start < 12 && next.length > 0) continue;
      const piece = text.slice(start, i + 1).trim();
      if (piece) sentences.push(piece);
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) sentences.push(tail);
  if (sentences.length <= 1) return { rich: false, lead: text, points: [] };
  return { rich: false, lead: sentences[0], points: sentences.slice(1) };
}

function AnswerBody({ text, ltr }) {
  const t = useTheme();
  const parsed = useMemo(() => splitAnswer(text), [text]);
  if (parsed.rich) return <Markdown ltr={ltr}>{text}</Markdown>;
  return (
    <View style={{ gap: 10 }}>
      <View
        style={{
          backgroundColor: t.dark ? 'rgba(232,197,71,0.14)' : '#FFF9DB',
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRightWidth: ltr ? 0 : 3.5,
          borderLeftWidth: ltr ? 3.5 : 0,
          borderColor: t.cover4,
        }}
      >
        <T v="tiny" c="cover4" ltr={ltr} style={{ fontFamily: F.handBold, fontSize: 12.5, lineHeight: 20, marginBottom: 2 }}>
          {ltr ? '⚡ Core Answer' : '⚡ الخلاصة في جملة'}
        </T>
        <SText text={parsed.lead} v="body" c="ink" ltr={ltr} style={{ fontSize: 16, lineHeight: 30, fontFamily: F.sansMed }} />
      </View>
      {parsed.points.length ? (
        <View style={{ gap: 8, paddingTop: 2 }}>
          {parsed.points.map((pt, idx) => (
            <View key={idx} style={{ flexDirection: ltr ? 'row' : 'row-reverse', alignItems: 'flex-start', gap: 9 }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: t.dark ? 'rgba(95,211,141,0.18)' : '#D4F5DD',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 5,
                }}
              >
                <T v="tiny" center c="greenPen" style={{ fontFamily: F.handBold, fontSize: 11.5, lineHeight: 16 }}>
                  {ltr ? String(idx + 1) : arNum(idx + 1)}
                </T>
              </View>
              <SText text={pt} v="body" c="ink" ltr={ltr} style={{ flex: 1, fontSize: 15.5, lineHeight: 29 }} />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Tile({ value, label, tone, onPress }) {
  const t = useTheme();
  const Wrap = onPress ? Pressable : View;
  return (
    <Wrap
      accessibilityRole={onPress ? 'button' : undefined}
      accessible
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      style={{ flex: 1, height: 64, borderTopLeftRadius: 3, borderTopRightRadius: 10, borderBottomRightRadius: 4, borderBottomLeftRadius: 12, backgroundColor: t.paperWhite, alignItems: 'center', justifyContent: 'center', paddingBottom: 6, boxShadow: `0px 6px 14px -9px ${t.shadow}` }}
    >
      <View pointerEvents="none" style={{ position: 'absolute', left: 12, right: 12, bottom: 7, height: 6, borderRadius: 4, backgroundColor: t[tone], opacity: 0.75 }} />
      <T v="h1" center style={{ fontSize: 26, lineHeight: 32 }}>{arNum(value)}</T>
      <T v="tiny" center style={{ fontFamily: F.hand, fontSize: 13, lineHeight: 16 }}>{label}</T>
    </Wrap>
  );
}

function LangToggle({ value, onChange }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row-reverse', borderWidth: 1.5, borderColor: t.ink, borderTopLeftRadius: 3, borderBottomRightRadius: 3, borderTopRightRadius: 8, borderBottomLeftRadius: 8, overflow: 'hidden', alignSelf: 'flex-end' }}>
      {LANGS.map(([k, label], i) => (
        <Pressable
          key={k}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === k }}
          onPress={() => { haptic('tap'); onChange(k); }}
          style={{ minHeight: 38, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: value === k ? t.hlYellow : 'transparent', borderLeftWidth: i < LANGS.length - 1 ? 1.5 : 0, borderColor: t.ink }}
        >
          <T v="small" center c="ink" style={{ fontFamily: F.hand, fontSize: 14, lineHeight: 24 }}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}

function LevelPill({ label, dotsText, on, onPress }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      hitSlop={4}
      onPress={() => { haptic('tap'); onPress(); }}
      style={{ minHeight: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 999, borderWidth: on ? 1.5 : 1.5, borderStyle: on ? 'solid' : 'dashed', borderColor: on ? t.ink : t.inkSoft, backgroundColor: on ? t.hlYellow : 'transparent' }}
    >
      <T v="small" center c="ink" style={{ fontFamily: F.hand, fontSize: 14, lineHeight: 26 }}>
        {dotsText ? <Span c="redPen" style={{ fontSize: 10, letterSpacing: 1 }}>{dotsText} </Span> : null}
        {label}
      </T>
    </Pressable>
  );
}

function Primer({ topic, lang }) {
  const t = useTheme();
  const showAr = lang !== 'en';
  const showEn = lang !== 'ar';
  return (
    <Sticky tape color={STICKY[topic.color] || 'sticky'} tilt={1}>
      <T v="small" c="pencil">ورقة المفهوم · {topic.emoji} {topic.ar}</T>
      {showAr ? <Markdown>{topic.primer_ar}</Markdown> : null}
      {showEn ? <Markdown ltr>{topic.primer_en}</Markdown> : null}
      {topic.diagram === 'cache-flow' ? <View style={{ marginVertical: 8, backgroundColor: t.dark ? 'rgba(0,0,0,0.18)' : 'rgba(255,253,246,0.7)', borderRadius: 8, padding: 6 }}><CacheFlow /></View> : null}
      {topic.practice_ar ? (
        <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: t.pencil }}>
          <T v="h2">🛠 تطبيق عملي</T>
          {showAr ? <T v="body" style={{ fontSize: 15.5, lineHeight: 28 }}>{topic.practice_ar}</T> : null}
          {showEn ? <T v="body" ltr style={{ fontSize: 14.5, lineHeight: 26 }}>{topic.practice_en}</T> : null}
          <View style={{ alignItems: 'flex-end', paddingTop: 6 }}>
            <Btn title="انسخ التحدي" icon="copy" small variant="ghost" onPress={() => copyText(topic.practice_ar, 'التحدي اتنسخ ✓')} />
          </View>
        </View>
      ) : null}
    </Sticky>
  );
}

function Question({ q, n, lang, open, onToggle, inSession, onGraded, onLayoutY }) {
  const t = useTheme();
  const prog = useStore((s) => s.interview.progress[q.id]) || progressOf(q.id);
  const tp = topicById(q.topic) || { emoji: '📌', ar: q.topic };
  const [answer, setAnswer] = useState(prog.answer || '');
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(null);
  const [cardMade, setCardMade] = useState(false);
  const [thread, setThread] = useState(null);
  useEffect(() => { if (open) setThread(forQuestion(q)); }, [open, q]);
  const mastered = prog.status === 'mastered';

  const grade = (g) => {
    if (done) return;
    const res = gradeQuestion(q.id, g, answer);
    if (!res) return;
    sfx(res.status === 'mastered' ? 'stamp' : 'flip');
    haptic(res.status === 'mastered' ? 'success' : 'light');
    setDone(res.status === 'mastered' ? 'اتسجّلت: اتقنتها ✓' : `اتسجّلت: هنراجعها تاني${res.card ? ' 🗂 (اتضاف كارت مراجعة)' : ''}`);
    if (inSession) setTimeout(onGraded, 1100);
  };

  const titleBg = open ? { backgroundColor: t.hlYellow } : null;

  return (
    <View onLayout={(e) => onLayoutY?.(q.id, e.nativeEvent.layout.y)} style={{ borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: t.rule, paddingVertical: 6 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`سؤال ${n}: ${q.q_ar}`}
        onPress={() => { haptic('tap'); sfx('flip'); onToggle(); }}
        style={{ flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10, minHeight: 56, paddingVertical: 6 }}
      >
        <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: t.ink, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
          <T v="tiny" center style={{ fontFamily: F.hand, fontSize: 13, lineHeight: 18 }}>{arNum(n)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <T v="small" style={{ fontSize: 13.5 }}>{tp.emoji} {tp.ar}</T>
            <T v="tiny" c="redPen" ltr style={{ letterSpacing: 1, fontSize: 10 }}>{dots(q.level)}</T>
            {isNew(q) ? <View style={{ backgroundColor: t.hlYellow, borderRadius: 4, paddingHorizontal: 6 }}><T v="tiny" c="ink" style={{ lineHeight: 18 }}>جديد</T></View> : null}
            {q.source && q.source !== 'seed' ? <T v="tiny" c="inkBlue" style={{ fontFamily: F.hand }}>✦ هامش</T> : null}
            {q._thread ? <RedPill /> : null}
            {q.code ? <T v="tiny" c="pencil" ltr style={{ fontFamily: F.mono }}>&lt;/&gt;</T> : null}
          </View>
          {lang !== 'en' ? <T v="bold" style={[{ fontSize: 16.5, lineHeight: 30, color: t.inkBlue, fontFamily: F.sansBold }, titleBg]}>{q.q_ar}</T> : null}
          {lang !== 'ar' ? <T v="body" ltr style={[{ fontSize: 15, lineHeight: 26, color: lang === 'en' ? t.inkBlue : t.inkSoft }, lang === 'en' ? titleBg : null]}>{q.q_en}</T> : null}
        </View>
        <View style={{ width: 22, alignItems: 'center', paddingTop: 8 }}>
          {prog.bookmarked ? <T v="note" c="redPen" style={{ lineHeight: 22 }}>★</T> : null}
          {mastered ? <T v="note" c="greenPen" style={{ lineHeight: 22 }}>✓</T> : null}
        </View>
      </Pressable>

      {open ? (
        <View style={{ backgroundColor: t.paperWhite, borderTopWidth: 3, borderColor: t.hlYellow, borderRadius: 4, padding: 14, marginTop: 4, marginBottom: 10, boxShadow: `0px 8px 18px -12px ${t.shadow}` }}>
          <ThreadCallout thread={thread} />
          <Field
            label="إجابتك بكلامك (اختياري). لو بتتدرب، قولها بصوت عالي الأول 🎙"
            value={answer}
            onChangeText={setAnswer}
            multiline
            maxLength={4000}
            placeholder="تعريف ← مثال ← مفاضلة..."
            minHeight={96}
            style={{ marginBottom: 8 }}
          />
          {!revealed ? (
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
              <Btn title="اكشف الإجابة" variant="primary" small onPress={() => { sfx('flip'); setRevealed(true); }} />
              {prog.attempts > 0 ? <T v="small" c="pencil" style={{ flex: 1 }}>آخر مرة: {prog.status === 'mastered' ? 'اتقنتها ✓' : 'لسه بتتعلمها'} · محاولات: {arNum(prog.attempts)}</T> : null}
            </View>
          ) : (
            <View style={{ gap: 12, paddingTop: 4 }}>
              {answer.trim() ? (
                <View
                  style={{
                    backgroundColor: t.dark ? 'rgba(157,183,255,0.1)' : '#EEF6FF',
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: t.dark ? 'rgba(157,183,255,0.3)' : '#B9D6FA',
                    borderRightWidth: 4,
                    borderRightColor: t.inkBlue,
                    padding: 12,
                  }}
                >
                  <T v="tiny" c="inkBlue" style={{ fontFamily: F.handBold, fontSize: 13.5, lineHeight: 22, marginBottom: 2 }}>✍️ إجابتك للمقارنة</T>
                  <T v="note" c="ink" style={{ fontSize: 15.5, lineHeight: 28 }}>{answer.trim()}</T>
                </View>
              ) : null}

              <View
                style={{
                  backgroundColor: t.dark ? 'rgba(95,211,141,0.08)' : '#F2FBF5',
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: t.dark ? 'rgba(95,211,141,0.34)' : '#9AD9B3',
                  borderRightWidth: lang === 'en' ? 1.5 : 5,
                  borderRightColor: lang === 'en' ? (t.dark ? 'rgba(95,211,141,0.34)' : '#9AD9B3') : t.greenPen,
                  borderLeftWidth: lang === 'en' ? 5 : 1.5,
                  borderLeftColor: lang === 'en' ? t.greenPen : (t.dark ? 'rgba(95,211,141,0.34)' : '#9AD9B3'),
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row-reverse',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    backgroundColor: t.dark ? 'rgba(95,211,141,0.16)' : '#DCF5E6',
                    borderBottomWidth: 1,
                    borderBottomColor: t.dark ? 'rgba(95,211,141,0.28)' : '#B7E6C9',
                  }}
                >
                  <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, flexShrink: 1 }}>
                    <T v="note" c="greenPen" style={{ fontFamily: F.handBold, fontSize: 16, lineHeight: 24 }}>✦ الإجابة النموذجية</T>
                    <View style={{ backgroundColor: t.paperWhite, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1 }}>
                      <T v="tiny" c="inkSoft" style={{ fontFamily: F.hand, fontSize: 11.5, lineHeight: 18 }}>
                        {LEVEL_NAMES[q.level]?.[0] || 'متوسط'}
                      </T>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="انسخ الإجابة"
                    hitSlop={6}
                    onPress={() => copyText(lang === 'en' ? q.a_en : lang === 'both' ? `${q.a_ar}\n\n${q.a_en}` : q.a_ar, 'الإجابة اتنسخت ✓')}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 3,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: t.greenPen,
                      backgroundColor: t.paperWhite,
                    }}
                  >
                    <T v="tiny" c="greenPen" style={{ fontFamily: F.handBold, fontSize: 12, lineHeight: 18 }}>نسخ ⎘</T>
                  </Pressable>
                </View>

                <View style={{ padding: 14, gap: 12 }}>
                  {lang !== 'en' ? <AnswerBody text={q.a_ar} ltr={false} /> : null}

                  {lang !== 'ar' ? (
                    <View
                      style={lang === 'both' ? {
                        marginTop: 2,
                        padding: 12,
                        borderRadius: 10,
                        backgroundColor: t.dark ? 'rgba(157,183,255,0.08)' : 'rgba(205,235,255,0.34)',
                        borderLeftWidth: 3.5,
                        borderLeftColor: t.inkBlue,
                      } : undefined}
                    >
                      {lang === 'both' ? (
                        <T v="tiny" c="inkBlue" ltr style={{ fontFamily: F.sansBold, fontSize: 12, lineHeight: 18, marginBottom: 6 }}>
                          EN · English Interview Answer
                        </T>
                      ) : null}
                      <AnswerBody text={q.a_en} ltr />
                    </View>
                  ) : null}

                  {q.code ? (
                    <View style={{ paddingTop: 2 }}>
                      <T v="tiny" c="inkSoft" style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 20, marginBottom: 2 }}>💻 مثال عملي</T>
                      <CodeBlock code={q.code} lang={q.code_lang || ''} />
                    </View>
                  ) : null}

                  {(q.tags?.length || q.source_url || q.sources?.length || (q.source && q.source !== 'seed')) ? (
                    <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: t.dark ? 'rgba(95,211,141,0.28)' : '#B7E6C9', paddingTop: 10, gap: 6 }}>
                      {q.tags?.length ? (
                        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                          <T v="tiny" c="pencil" style={{ fontFamily: F.hand, fontSize: 12.5 }}>🔑 مصطلحات مفتاحية:</T>
                          {q.tags.map((tag) => (
                            <View
                              key={tag}
                              style={{
                                backgroundColor: t.dark ? 'rgba(110,180,255,0.2)' : '#E0F2FF',
                                borderWidth: 1,
                                borderColor: t.dark ? 'rgba(110,180,255,0.35)' : '#B3DCFA',
                                borderRadius: 999,
                                paddingHorizontal: 10,
                                paddingVertical: 1,
                              }}
                            >
                              <T v="tiny" c="inkBlue" ltr style={{ fontFamily: F.mono, fontSize: 11.5, lineHeight: 20 }}>{tag}</T>
                            </View>
                          ))}
                        </View>
                      ) : null}
                      {q.source && q.source !== 'seed' ? (
                        <T v="tiny" c="inkBlue" style={{ fontFamily: F.hand }}>✦ ولّده هامش من {q.source === 'feed' ? 'خبر/إصدار حقيقي' : 'بحث في الويب'} — راجع المصدر قبل الاعتماد.</T>
                      ) : null}
                      {q.source_url ? (
                        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => import('react-native').then(({ Linking }) => Linking.openURL(q.source_url))}>المصدر الرسمي ↗</T>
                      ) : (q.sources || []).slice(0, 3).map((s) => (s.url ? <T key={s.url} v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => import('react-native').then(({ Linking }) => Linking.openURL(s.url))}>{s.title || 'مصدر'} ↗</T> : null))}
                    </View>
                  ) : null}
                </View>
              </View>

              <View
                style={{
                  backgroundColor: t.dark ? 'rgba(255,255,255,0.04)' : '#FAF4E6',
                  borderRadius: 10,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: t.rule,
                  padding: 11,
                }}
              >
                <T v="note" style={{ fontFamily: F.handBold, fontSize: 15, lineHeight: 24 }}>🎯 قيّم إجابتك بصراحة:</T>
                <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingTop: 8 }}>
                  {GRADES.map((g) => <Btn key={g.g} title={g.label} variant={g.variant} small disabled={!!done} onPress={() => grade(g.g)} />)}
                </View>
                {done ? (
                  <View style={{ marginTop: 8, backgroundColor: t.dark ? 'rgba(95,211,141,0.16)' : '#DCF5E6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
                    <T v="note" c="greenPen" accessibilityLiveRegion="polite" style={{ fontSize: 14.5, lineHeight: 24 }}>{done}</T>
                  </View>
                ) : null}
              </View>
            </View>
          )}
          {revealed ? (
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 8 }}>
              <Btn
                title={prog.bookmarked ? '★ محفوظة' : '☆ احفظ'}
                small
                variant="ghost"
                onPress={() => { const on = toggleBookmark(q.id); toast(on ? 'اتحفظت في المفضلة ★' : 'اتشالت من المحفوظات'); }}
              />
              <Btn title="🗂 كارت مراجعة" small variant="ghost" disabled={cardMade} onPress={() => { addQuestionCard(q.id); setCardMade(true); toast('اتضاف كارت للمراجعة 🗂'); }} />
              <Btn title="✂ شاركه كصورة" small variant="ghost" onPress={() => shareCard({ front: q.q_ar, back: q.a_ar, origin: 'interview', id: q.id })} />
              <Btn title="📐 مسودّة رسم" small variant="ghost" onPress={() => openScratch({ key: `iq:${q.id}`, title: `سؤال إنترفيو: ${q.q_ar}`, body: q.q_en || '' })} />
              <Btn title="💬 اسأل هامش" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { mode: 'explain', q: `عندي سؤال إنترفيو: «${q.q_en}». اشرحلي الإجابة بمثال.` } })} />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export default function Interview() {
  const t = useTheme();
  const params = useLocalSearchParams();
  const iv = useStore((s) => s.interview);
  const hasKey = useStore((s) => s.ai.hasKey);
  const profile = useStore((s) => s.profile);
  const lang = iv.lang || 'ar';
  const [f, setF] = useState({ topic: String(params.topic || ''), level: Number(params.level) || 0, view: VIEWS[params.view] ? String(params.view) : 'all', q: String(params.q || ''), page: 1 });
  const [qDraft, setQDraft] = useState(f.q);
  const [expanded, setExpanded] = useState(false);
  const [openIds, setOpenIds] = useState(() => (params.open ? new Set([String(params.open)]) : new Set()));
  const [session, setSession] = useState(null); // { ids, i }
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(refreshWait());
  const scrollRef = useRef(null);
  const ys = useRef({});
  const listY = useRef(0);

  const set = (patch) => setF((s) => ({ ...s, page: 1, ...patch }));

  // لينك عميق: /interview?open=<id>
  useEffect(() => {
    if (!params.open) return;
    const id = String(params.open);
    if (questionById(id)) { setOpenIds(new Set([id])); setSession(null); setF((s) => ({ ...s, topic: '', level: 0, view: 'all', q: '', page: 1 })); setQDraft(''); }
  }, [params.open]);
  useEffect(() => {
    if (params.view && VIEWS[params.view]) setF((s) => ({ ...s, view: String(params.view), page: 1 }));
  }, [params.view]);
  useEffect(() => {
    const id = setInterval(() => setWait(refreshWait()), 15000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { setWait(refreshWait()); }, [iv.refreshAt]);

  const st = useMemo(() => stats(), [iv.progress, iv.extra]); // eslint-disable-line react-hooks/exhaustive-deps
  const topics = useMemo(() => topicList(), [iv.extra, iv.progress]); // eslint-disable-line react-hooks/exhaustive-deps
  const res = useMemo(() => listQuestions(f), [f, iv.progress, iv.extra, profile.field, profile.stack]); // eslint-disable-line react-hooks/exhaustive-deps
  const primer = f.topic ? topicById(f.topic) : null;
  const meter = st.total ? Math.round((st.mastered / st.total) * 100) : 0;

  const pinned = useMemo(() => {
    const id = params.open ? String(params.open) : null;
    if (!id || res.items.some((x) => x.id === id)) return null;
    return questionById(id);
  }, [params.open, res.items]);
  const baseItems = useMemo(() => {
    const items = res.items.map((x) => ({ ...x, _thread: forQuestion(x) }));
    return pinned ? [pinned, ...items] : items;
  }, [res.items, pinned]);
  const items = session ? baseItems.filter((x) => session.ids.includes(x.id)) : baseItems;

  const scrollTo = useCallback((id) => {
    const y = ys.current[id];
    if (y == null) return;
    scrollRef.current?.scrollTo?.({ y: Math.max(0, listY.current + y - 70), animated: true });
  }, []);

  const toggle = (id) => setOpenIds((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const startSession = () => {
    const pool = baseItems.filter((x) => progressOf(x.id).status !== 'mastered');
    const pick = (pool.length >= 5 ? pool : baseItems).slice(0, 5);
    if (!pick.length) return;
    sfx('flip');
    setSession({ ids: pick.map((x) => x.id), i: 0 });
    setOpenIds(new Set([pick[0].id]));
    setTimeout(() => scrollTo(pick[0].id), 350);
  };
  const endSession = () => { setSession(null); setOpenIds(new Set()); };
  const nextInSession = () => {
    setSession((s) => {
      if (!s) return s;
      if (s.i + 1 >= s.ids.length) { stamp('خلصت الجلسة', { green: true }); setTimeout(endSession, 0); return s; }
      const id = s.ids[s.i + 1];
      setOpenIds(new Set([id]));
      setTimeout(() => scrollTo(id), 350);
      return { ...s, i: s.i + 1 };
    });
  };

  const refresh = async () => {
    setBusy(true);
    toast('هامش بيدوّر على الجديد في الأخبار والويب... ممكن ياخد دقيقة 🔎');
    try {
      const r = await refreshQuestions();
      if (r.added) { toast(`اتضاف ${arNum(r.added)} سؤال جديد ✨`); setF((s) => ({ ...s, topic: '', view: 'new', page: 1 })); }
      else toast(r.error || 'مفيش جديد دلوقتي، البنك محدّث', r.error ? 'error' : 'info');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
      setWait(refreshWait());
    }
  };

  const updated = iv.extra[0]?.ts;
  const chipRow = (children) => (expanded
    ? <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingVertical: 4 }}>{children}</View>
    : (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 9, paddingVertical: 4, paddingHorizontal: 2 }}>
        {(Array.isArray(children) ? children : [children]).map((c, i) => <View key={i} style={{ transform: [{ scaleX: -1 }] }}>{c}</View>)}
      </ScrollView>
    ));

  return (
    <Page seed="interview" scrollRef={scrollRef}>
      <View>
        <MNote top={66}>{`اتقنت\n${arNum(st.mastered)}`}</MNote>
        <T v="h1">بنك الإنترفيو</T>
        <T v="note" c="inkSoft">التمرين أهم من الحفظ: جاوب بكلامك الأول وبعدين قارن.</T>
      </View>

      <View style={{ marginTop: 18 }}>
        <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
          <Tile value={st.total} label="سؤال" tone="hlBlue" />
          <Tile value={st.mastered} label="اتقنتها" tone="hlGreen" />
          <Tile value={st.saved} label="محفوظة" tone="hlPink" />
          <Tile value={st.fresh} label="جديد" tone="hlYellow" onPress={() => { haptic('tap'); set({ view: 'new', topic: '' }); }} />
        </View>
        <Progress value={st.total ? st.mastered / st.total : 0} color="greenPen" height={9} style={{ marginTop: 14 }} />
        <View accessible accessibilityRole="progressbar" accessibilityLabel={`نسبة اللي اتقنته ${meter}٪`} style={{ height: 0 }} />
      </View>

      <Sticky tape tilt={-1.4} style={{ marginTop: 22 }}>
        <T v="h2">✎ جاوب بمثال عملي</T>
        <T v="body" style={{ fontSize: 16, lineHeight: 34 }}>
          <Span style={{ backgroundColor: t.hlYellow, fontFamily: F.sansBold }}>عرّف</Span> المصطلح في جملة ← <Span style={{ backgroundColor: t.hlYellow, fontFamily: F.sansBold }}>قول إمتى</Span> بتستخدمه ← <Span style={{ backgroundColor: t.hlYellow, fontFamily: F.sansBold }}>اذكر مشكلة</Span> حقيقية وحلها <Span c="pencil">(تعريف ← استخدام ← مفاضلة)</Span>
        </T>
      </Sticky>

      <View style={{ marginTop: 6 }}>
        {chipRow([
          <Sticker key="all" label="الكل" tone="hlYellow" selected={f.topic === ''} onPress={() => set({ topic: '' })} />,
          ...topics.filter((x) => x.count > 0).map((x) => (
            <Sticker key={x.id} label={`${x.ar} ${arNum(x.count)}`} emoji={x.emoji} tone={TONE[x.color] || 'hlYellow'} selected={f.topic === x.id} onPress={() => set({ topic: x.id })} />
          )),
        ])}
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => { haptic('tap'); setExpanded((e) => !e); }} style={{ alignSelf: 'flex-end', minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, marginTop: 4, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.ink, borderRadius: 999 }}>
          <T v="small" center c="ink" style={{ fontFamily: F.hand, lineHeight: 24 }}>{expanded ? 'اقفل الأقسام ⌃' : 'عرض كل الأقسام ⌄'}</T>
        </Pressable>
        {!expanded ? <T v="tiny" c="redPen" style={{ paddingTop: 6, fontFamily: F.hand, lineHeight: 20 }}>↔ فيه أقسام كتير: اسحب الصف يمين وشمال، أو دوس «عرض كل الأقسام»</T> : null}

        <View style={{ marginTop: 8 }}>
          {chipRow(Object.entries(VIEWS).map(([k, label]) => <Sticker key={k} label={label} tone={VIEW_TONE[k]} selected={f.view === k} onPress={() => set({ view: k })} />))}
        </View>

        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 8 }}>
          <LevelPill label="كل المستويات" on={!f.level} onPress={() => set({ level: 0 })} />
          {[1, 2, 3].map((l) => <LevelPill key={l} label={LEVEL_NAMES[l][0]} dotsText={dots(l)} on={f.level === l} onPress={() => set({ level: l })} />)}
        </View>
        <View style={{ marginTop: 10 }}>
          <LangToggle value={lang} onChange={setLang} />
        </View>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 12, marginTop: 8 }}>
          <View style={{ flex: 1 }}>
            <TextInput
              value={qDraft}
              onChangeText={setQDraft}
              onSubmitEditing={() => set({ q: qDraft.trim() })}
              returnKeyType="search"
              maxLength={80}
              placeholder="دوّر: Redis، JWT، Index، closure..."
              placeholderTextColor={t.pencil}
              selectionColor={t.margin}
              cursorColor={t.redPen}
              accessibilityLabel="بحث في الأسئلة"
              style={{ fontFamily: F.hand, fontSize: 17, color: t.inkBlue, textAlign: 'right', writingDirection: 'rtl', minHeight: 46, borderBottomWidth: 2, borderBottomColor: t.pencil, paddingHorizontal: 2 }}
            />
          </View>
          <Btn title="دوّر" small variant="ghost" onPress={() => set({ q: qDraft.trim() })} />
        </View>
      </View>

      {primer ? <View style={{ marginTop: 18 }}><Primer topic={primer} lang={lang} /></View> : null}

      <View style={{ marginTop: 22 }} onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingBottom: 6 }}>
          <T v="small" c="pencil" style={{ flexShrink: 1 }}>{arNum(res.total)} سؤال{res.pages > 1 ? ` · ص ${arNum(res.page)}/${arNum(res.pages)}` : ''}</T>
          {!session ? <Btn title="جلسة ٥ أسئلة" icon="pencil" small variant="primary" disabled={!items.length} onPress={startSession} /> : null}
        </View>

        {session ? (
          <View style={{ backgroundColor: t.paperWhite, borderRadius: 6, padding: 10, marginBottom: 8, boxShadow: `0px 6px 14px -10px ${t.shadow}` }}>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
              <T v="note">الجلسة: سؤال {arNum(session.i + 1)} من {arNum(session.ids.length)}</T>
              <Btn title="إنهاء" small variant="ghost" onPress={endSession} />
            </View>
            <Progress value={(session.i + 1) / session.ids.length} color="hlYellow" height={8} />
          </View>
        ) : null}

        {!items.length ? (
          <View style={{ alignItems: 'center', paddingVertical: 24, gap: 12 }}>
            <T v="note" center c="inkSoft">مفيش أسئلة مطابقة. جرّب كلمة بحث تانية أو قسم تاني.</T>
            <Btn title="اعرض الكل" variant="ghost" onPress={() => { setQDraft(''); setF({ topic: '', level: 0, view: 'all', q: '', page: 1 }); }} />
          </View>
        ) : null}

        {items.map((q, i) => (
          <Question
            key={q.id}
            q={q}
            n={(res.page - 1) * PER_PAGE + (pinned && q.id === pinned.id ? 0 : i - (pinned ? 1 : 0)) + 1}
            lang={lang}
            open={openIds.has(q.id)}
            onToggle={() => toggle(q.id)}
            inSession={!!session}
            onGraded={nextInSession}
            onLayoutY={(id, y) => { ys.current[id] = y; }}
          />
        ))}

        {res.pages > 1 && !session ? (
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 }}>
            {res.page > 1 ? <Btn title="اللي فات" icon="arrow-r" small variant="ghost" onPress={() => { setF((s) => ({ ...s, page: res.page - 1 })); scrollRef.current?.scrollTo?.({ y: Math.max(0, listY.current - 60), animated: true }); }} /> : <View />}
            {res.page < res.pages ? <Btn title="الجاي" icon="arrow-l" small variant="primary" onPress={() => { setF((s) => ({ ...s, page: res.page + 1 })); scrollRef.current?.scrollTo?.({ y: Math.max(0, listY.current - 60), animated: true }); }} /> : null}
          </View>
        ) : null}
      </View>

      <View style={{ marginTop: 28, alignItems: 'center', gap: 6 }}>
        <T v="small" center>البنك بيتحدّث من إصدارات وأخبار حقيقية ومن بحث الويب. آخر إضافة جديدة: {updated ? timeAgo(updated) : 'لسه'}</T>
        {busy ? <Writing label="هامش بيدوّر على الجديد" /> : null}
        {hasKey ? (
          <Btn title="هات أسئلة جديدة" icon="sparkle" small variant="ghost" busy={busy} disabled={wait > 0} onPress={refresh} />
        ) : (
          <T v="small" center c="redPen" style={{ lineHeight: 26 }}>عشان هامش يضيف أسئلة جديدة تلقائياً حط مفتاح Gemini بتاعك من <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }} onPress={() => router.push('/me')}>أنا ← مخ هامش</T>. الأسئلة الحالية شغالة من غيره.</T>
        )}
        {hasKey && wait > 0 ? <T v="tiny" c="pencil">اتحدّث من شوية — جرّب بعد {arNum(Math.ceil(wait / 60000))} دقيقة</T> : null}
      </View>
    </Page>
  );
}
