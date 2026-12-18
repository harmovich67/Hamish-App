// القلم الأحمر: الكود على ورق مربعات + ملاحظات حمرا تحت كل سطر
import { useLocalSearchParams } from 'expo-router';
import { useIncomingShare } from 'expo-sharing';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { arNum, timeAgo } from '../lib/ar';
import { reviewCode } from '../lib/actions';
import { FOCUS, LANGS } from '../lib/content';
import { sharePaper, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Dashed, GridPaper } from '../ui/cards';
import { CodeLine, copyText, tokenize } from '../ui/code';
import { Writing } from '../ui/extras';
import { WikiWhileWaiting } from '../ui/termsheet';
import { HuntPanel } from '../ui/hunt';
import { Page } from '../ui/paper';
import { Back } from '../ui/nav';
import { Btn, InkTitle, Sticker } from '../ui/sketch';
import { Field, T } from '../ui/text';
import { Score } from '../ui/score';

const KINDS = { bug: 'Bug', perf: 'أداء', style: 'ستايل', security: 'أمان', praise: 'حلو' };
const MARKS = { praise: '✓', bug: '✗', security: '⚠', perf: '⏱', style: '↖' };
const FOCUS_TONES = ['hlYellow', 'hlPink', 'hlPink', 'hlBlue', 'hlGreen'];

const noteColor = (t, kind) => ({ praise: t.greenPen, perf: '#C46A00', style: t.pencil }[kind] || t.redPen);

/** يخمّن اللغة من الكود المتشارك */
function guessLang(code) {
  const tests = [
    ['php', /<\?php|\$\w+\s*=|->\w+\(/], ['python', /^\s*(def|from \w+ import|import \w+$)|elif |self\./m],
    ['typescript', /:\s*(string|number|boolean)\b|interface \w+|<\w+>\(/], ['sql', /^\s*(select|insert|update|delete|create table)\b/i],
    ['html', /^\s*<(!doctype|html|div|body)/i], ['java', /public (static )?(class|void)/], ['javascript', /\b(const|let|function|=>)\b/],
  ];
  const hit = tests.find(([l, re]) => LANGS.includes(l) && re.test(code));
  return hit ? hit[0] : null;
}

function Note({ n }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const color = noteColor(t, n.kind);
  const more = n.detail || n.fix;
  return (
    <View style={{ marginRight: 8, marginLeft: 24, marginVertical: 4, borderRightWidth: 2.5, borderColor: color, paddingRight: 10 }}>
      <T v="note" style={{ color, fontSize: 15.5, lineHeight: 27 }}>
        {MARKS[n.kind] || '✎'} <T v="tiny" style={{ color, fontFamily: F.sansBold }}>[{KINDS[n.kind] || n.kind} · سطر {arNum(n.line_start)}{n.line_end > n.line_start ? `–${arNum(n.line_end)}` : ''}]</T> {n.note}
      </T>
      {more ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} hitSlop={6} onPress={() => setOpen((o) => !o)} style={{ minHeight: 30, justifyContent: 'center' }}>
          <T v="small" style={{ color, textDecorationLine: 'underline' }}>{open ? 'اقفل ↑' : 'اشرحلي ←'}</T>
        </Pressable>
      ) : null}
      {open ? (
        <View>
          {n.detail ? <T v="body" style={{ fontSize: 15, lineHeight: 27 }}>{n.detail}</T> : null}
          {n.fix ? (
            <Pressable accessibilityRole="button" accessibilityLabel="انسخ الحل" onPress={() => copyText(n.fix.replace(/^```\w*\n?|```$/g, ''))}>
              <View style={{ backgroundColor: t.codeBg, borderRadius: 4, padding: 10, marginTop: 4 }}>
                <ScrollView horizontal>
                  <T v="code" ltr style={{ color: t.codeText, textAlign: 'left' }}>{n.fix.replace(/^```\w*\n?|```$/g, '')}</T>
                </ScrollView>
              </View>
              <T v="tiny" c="pencil">دوس على الكود عشان تنسخه</T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Result({ review, onBack }) {
  const t = useTheme();
  const r = review.result || {};
  const lines = tokenize(review.code, review.lang);
  const notes = [...(r.notes || [])].sort((a, b) => a.line_end - b.line_end);
  const marked = (i) => notes.find((n) => i >= n.line_start && i <= n.line_end);
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 16, paddingBottom: 14 }}>
        <Score score={Number(r.score ?? 0)} />
        <View style={{ flex: 1 }}>
          <T v="h2" c="redPen" style={{ transform: [{ rotate: '-2deg' }] }}>{r.verdict}</T>
          <T v="body" c="inkSoft" style={{ fontSize: 15.5, lineHeight: 28 }}>{r.summary}</T>
        </View>
      </View>
      <GridPaper style={{ paddingVertical: 10, paddingHorizontal: 0 }}>
        {lines.map((tokens, index) => {
          const num = index + 1;
          const m = marked(num);
          const color = m ? noteColor(t, m.kind) : null;
          return (
            <View key={num}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 6 }}>
                <T v="code" ltr c="pencil" style={{ width: 28, textAlign: 'right', marginRight: 8, opacity: 0.7 }}>{num}</T>
                <View style={[{ flex: 1 }, color && { borderBottomWidth: 2, borderColor: color, borderStyle: m.annotation === 'highlight' ? 'solid' : 'dashed' }, color && (m.annotation === 'box' || m.annotation === 'circle') && { borderWidth: 1.6, borderStyle: 'solid', borderRadius: m.annotation === 'circle' ? 14 : 3 }, color && m.annotation === 'highlight' && { backgroundColor: t.hlYellow, borderBottomWidth: 0 }]}>
                  <CodeLine tokens={tokens} t={t} />
                </View>
              </View>
              {notes.filter((n) => n.line_end === num).map((n, i) => <Note key={i} n={n} />)}
            </View>
          );
        })}
      </GridPaper>
      <View style={{ flexDirection: 'row-reverse', gap: 12, paddingTop: 18 }}>
        <Btn title="كود تاني" icon="pencil" small variant="ghost" onPress={onBack} />
        <Btn title="انسخ الكود" icon="copy" small variant="ghost" onPress={() => copyText(review.code)} />
        <Btn
          title="قصّ الورقة وشاركها"
          icon="scissors"
          small
          variant="ghost"
          onPress={() => sharePaper({ badge: `🖍️ القلم الأحمر · ${review.lang}`, title: 'تصحيح الكود من هامش', score: `${r.score ?? 0}/10`, verdict: r.verdict, body: r.summary, code: review.code, note: notes[0] ? `سطر ${notes[0].line_start}: ${notes[0].note}` : '', filename: `hamish-review-${review.lang}.png` })}
        />
      </View>
    </View>
  );
}

function ShareReceiver({ onText }) {
  const { sharedPayloads, clearSharedPayloads } = useIncomingShare();
  useEffect(() => {
    const hit = sharedPayloads?.find((p) => p.value && String(p.mimeType || 'text/plain').startsWith('text/'));
    if (!hit) return;
    onText(String(hit.value));
    clearSharedPayloads();
  }, [sharedPayloads]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function CodeReview() {
  const params = useLocalSearchParams();
  const history = useStore((s) => s.reviews.list);
  const hasKey = useStore((s) => s.ai.hasKey);
  const [lang, setLang] = useState('javascript');
  const [focus, setFocus] = useState('all');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('review');
  const [openId, setOpenId] = useState(params.id ? String(params.id) : null);
  const open = history.find((h) => h.id === openId);

  const receive = (value) => {
    setOpenId(null);
    setCode(value.slice(0, 20000));
    const g = guessLang(value);
    if (g) setLang(g);
    haptic('success');
    toast('الكود وصل على الورقة ✍️');
  };

  const submit = async () => {
    if (code.trim().length < 5) return toast('الصق كود الأول ✍️', 'error');
    if (!hasKey) return toast('القلم الأحمر محتاج مفتاح Gemini من صفحة «أنا».', 'error');
    setBusy(true);
    try {
      const r = await reviewCode({ code, lang, focus });
      setOpenId(r.id);
      sfx('pencil');
      haptic('stamp');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page seed="code-review">
      {Platform.OS !== 'web' ? <ShareReceiver onText={receive} /> : null}
      <Back label="اسأل هامش" to="/ask" />
      <T v="h1" c="redPen">القلم الأحمر</T>
      <T v="note" c="inkSoft">{mode === 'hunt' ? 'العب دور المدرس: لاقي الأخطاء المستخبية في الكود.' : 'الصق كودك وهامش هيصححه زي المدرس — ملاحظات حمرا جنب كل سطر.'}</T>
      {!open && !busy ? (
        <View style={{ flexDirection: 'row-reverse', gap: 10, paddingTop: 10 }}>
          <Sticker label="🖍️ صحّحلي كودي" tone="hlPink" selected={mode === 'review'} onPress={() => setMode('review')} />
          <Sticker label="🕵️ امسك إنت القلم الأحمر" tone="hlYellow" selected={mode === 'hunt'} onPress={() => setMode('hunt')} />
        </View>
      ) : null}
      {mode === 'hunt' && !open && !busy ? <HuntPanel /> : null}
      {mode === 'review' && !hasKey ? (
        <Dashed><T v="note" c="redPen" style={{ fontSize: 15.5 }}>القلم الأحمر محتاج مفتاح Gemini من صفحة «أنا».</T></Dashed>
      ) : null}

      {mode === 'hunt' && !open && !busy ? null : busy ? (
        <View>
          <Writing label="هامش ماسك القلم الأحمر وبيقرا كودك" />
          <WikiWhileWaiting busy={busy} text={`${lang} ${code.slice(0, 1500)}`} />
        </View>
      ) : open ? (
        <Result key={open.id} review={open} onBack={() => { setOpenId(null); setCode(''); }} />
      ) : (
        <View style={{ marginTop: 14 }}>
          <T v="small">اللغة</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
            {LANGS.map((l, i) => (
              <View key={l} style={{ transform: [{ scaleX: -1 }] }}>
                <Sticker label={l} tone={['hlBlue', 'hlYellow', 'hlGreen', 'hlPink'][i % 4]} selected={lang === l} onPress={() => setLang(l)} />
              </View>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingTop: 8 }}>
            {Object.entries(FOCUS).map(([k, label], i) => <Sticker key={k} label={k === 'all' ? 'كل حاجة' : ({ bugs: 'الأخطاء', security: 'الأمان', perf: 'الأداء', clean: 'Clean Code' }[k] || label)} tone={FOCUS_TONES[i]} selected={focus === k} onPress={() => setFocus(k)} />)}
          </View>
          <GridPaper style={{ marginTop: 16 }}>
            <Field value={code} onChangeText={setCode} multiline mono ltr placeholder="الصق الكود هنا" minHeight={260} style={{ marginBottom: 0 }} inputStyle={{ borderBottomWidth: 0 }} accessibilityLabel="الكود" />
          </GridPaper>
          <View style={{ paddingTop: 14, alignItems: 'flex-end' }}>
            <Btn title="صحّحلي" icon="pen-red" variant="red" onPress={submit} />
          </View>
          {Platform.OS !== 'web' ? <T v="tiny" c="pencil" style={{ paddingTop: 8 }}>💡 تقدر كمان تحدد كود في أي تطبيق ← «مشاركة» ← هامش.</T> : null}
        </View>
      )}

      {history.length && !busy && (mode === 'review' || open) ? (
        <View style={{ marginTop: 26 }}>
          <InkTitle>مراجعات قديمة</InkTitle>
          {history.slice(0, 10).map((h) => (
            <Pressable key={h.id} accessibilityRole="button" onPress={() => setOpenId(h.id)} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 48 }}>
              <View style={{ width: 40, height: 30, borderWidth: 2, borderColor: '#C8102E', borderRadius: 18, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
                <T v="note" center c="redPen" style={{ lineHeight: 24, fontFamily: F.handBold }}>{arNum(h.result?.score ?? 0)}</T>
              </View>
              <T v="code" ltr numberOfLines={1} style={{ flex: 1, textAlign: 'left' }}>{h.code.replace(/\s+/g, ' ')}</T>
              <T v="tiny" c="pencil">{h.lang} · {timeAgo(h.at)}</T>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Page>
  );
}
