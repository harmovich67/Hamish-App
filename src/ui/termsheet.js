// شيت المصطلح: لما تضغط على كلمة متظللة يطلعلك معناها من الموسوعة فوراً، ومنه تسأل هامش أكتر أو تعمله كارت.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { askNewCard, toast } from '../lib/events';
import { haptic } from '../lib/fx';
import { closeTerm, openTerm, useTerm } from '../lib/termbus';
import { CATS, findTerms, getEntry, search } from '../lib/wiki';
import { forgetTerm, learnTerm } from '../lib/wikiai';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Dashed } from './cards';
import { copyText } from './code';
import { Markdown } from './markdown';
import { Sheet } from './overlays';
import { Btn } from './sketch';
import { T } from './text';

export function TermChip({ id, onPress }) {
  useStore((s) => s.wiki.learned);
  const t = useTheme();
  const e = getEntry(id);
  if (!e) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`مصطلح ${e.term}`} hitSlop={4} onPress={onPress || (() => openTerm(id))}
      style={({ pressed }) => ({ minHeight: 34, paddingHorizontal: 11, borderRadius: 17, justifyContent: 'center', backgroundColor: t.hlYellow, opacity: pressed ? 0.7 : 1 })}>
      <T v="small" ltr style={{ fontFamily: F.sansMed }}>{e.term}</T>
    </Pressable>
  );
}

export function EntryView({ e, inPage }) {
  const t = useTheme();
  const ask = () => { closeTerm(); router.push({ pathname: '/ask', params: { sel: e.term, t: String(Date.now()) } }); };
  const card = () => {
    closeTerm();
    askNewCard({ front: `يعني إيه ${e.term}؟`, back: [e.short, e.tip ? `💡 ${e.tip}` : ''].filter(Boolean).join('\n'), origin: 'wiki' });
  };
  const open = () => { closeTerm(); router.push({ pathname: '/wiki', params: { id: e.id } }); };
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <T v="h2" ltr style={{ fontFamily: F.handBold }}>{e.term}</T>
        <View style={{ backgroundColor: t.hlBlue, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
          <T v="tiny">{CATS[e.cat] || e.cat}</T>
        </View>
      </View>
      {e.ar ? <T v="note" c="inkSoft">{e.ar}</T> : null}
      <View style={{ backgroundColor: t.hlYellow, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 }}>
        <Markdown sel={false} terms={false}>{e.short}</Markdown>
      </View>
      {e.body ? <Markdown sel={!!inPage} terms={!!inPage}>{e.body}</Markdown> : null}
      {e.tip ? (
        <Dashed color="inkBlue">
          <Markdown sel={false} terms={false} v="note">{`💡 ${e.tip}`}</Markdown>
        </Dashed>
      ) : null}
      {e.rel?.length ? (
        <View style={{ gap: 6, paddingTop: 4 }}>
          <T v="small" c="pencil">مصطلحات قريبة:</T>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {e.rel.map((r) => <TermChip key={r} id={r} />)}
          </View>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingTop: 10, justifyContent: 'center' }}>
        <Btn title="اسأل هامش أكتر" icon="send" small variant="primary" onPress={ask} />
        <Btn title="اعمله كارت" icon="cards" small variant="ghost" onPress={card} />
        <Btn title="انسخ" icon="copy" small variant="ghost" onPress={() => copyText(`${e.term} — ${e.short}`)} />
        {inPage ? null : <Btn title="افتح في الموسوعة" small variant="ghost" onPress={open} />}
        {e.mine ? <Btn title="امسحه من مصطلحاتي" small variant="ghost" onPress={() => { forgetTerm(e.id); closeTerm(); toast('اتمسح'); }} /> : null}
      </View>
    </View>
  );
}

function UnknownView({ text }) {
  const hasKey = useStore((s) => s.ai.hasKey);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const near = search(text, 4).filter((r) => r.score >= 4);
  useEffect(() => { setNote(''); }, [text]);
  const learn = async () => {
    setBusy(true);
    try {
      const r = await learnTerm(text);
      if (r.id) { haptic('success'); openTerm(r.id); toast('اتضاف لمصطلحاتي في الموسوعة ✓'); }
      else setNote(r.short || 'ده مش مصطلح تقني.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 8 }}>
      <T v="h2" ltr={/^[\x20-\x7E]+$/.test(text)} style={{ fontFamily: F.handBold }}>{text}</T>
      <T v="note" c="inkSoft">الكلمة دي مش في الموسوعة لسه 📚</T>
      {note ? <T v="body">{note}</T> : null}
      {near.length ? (
        <View style={{ gap: 6 }}>
          <T v="small" c="pencil">يمكن تقصد:</T>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {near.map((r) => <TermChip key={r.e.id} id={r.e.id} />)}
          </View>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingTop: 8, justifyContent: 'center' }}>
        {hasKey ? <Btn title="خلّي هامش يشرحها ويحفظها" icon="sparkle" small variant="primary" busy={busy} onPress={learn} /> : null}
        <Btn title="اسأل هامش" icon="send" small variant="ghost" onPress={() => { closeTerm(); router.push({ pathname: '/ask', params: { sel: text, t: String(Date.now()) } }); }} />
      </View>
    </View>
  );
}

export function TermHost() {
  const cur = useTerm();
  useStore((s) => s.wiki.learned); // يتحدث لما مصطلح جديد يتحفظ
  const e = cur?.id ? getEntry(cur.id) : null;
  return (
    <Sheet visible={!!cur} onClose={closeTerm}>
      {e ? <EntryView key={e.id} e={e} /> : cur?.text ? <UnknownView text={cur.text} /> : null}
    </Sheet>
  );
}

/**
 * لحد ما هامش يخلص (درس، مراجعة كود…): بعد ٥ ثواني بتظهر مصطلحات من الموسوعة على نفس الموضوع.
 */
export function WikiWhileWaiting({ busy, text, ms = 5000 }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(false);
    if (!busy) return undefined;
    const t = setTimeout(() => setShow(true), ms);
    return () => clearTimeout(t);
  }, [busy, ms]);
  if (!busy || !show) return null;
  const ids = [];
  for (const m of findTerms(text || '')) if (!ids.includes(m.id)) ids.push(m.id);
  for (const r of search(text || '', 6)) if (r.score >= 4 && !ids.includes(r.e.id)) ids.push(r.e.id);
  const list = ids.slice(0, 3).map(getEntry).filter(Boolean);
  if (!list.length) return null;
  return (
    <View style={{ marginTop: 12, gap: 8 }} accessibilityLiveRegion="polite">
      <T v="small" c="inkBlue">📚 لحد ما هامش يخلص — دول من الموسوعة على نفس الموضوع:</T>
      {list.map((e) => (
        <Pressable key={e.id} accessibilityRole="button" onPress={() => openTerm(e.id)} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <Dashed color="inkBlue">
            <T v="bold" ltr>{e.term}</T>
            <T v="small">{e.short}</T>
          </Dashed>
        </Pressable>
      ))}
    </View>
  );
}
