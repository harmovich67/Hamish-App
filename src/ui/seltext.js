// فقرة نص هامش: المصطلحات متظللة (تضغط عليها يطلع معناها)، تظليلاتك بالألوان، والتحديد بالضغطة الطويلة
// (شريط: اسأل هامش · ظلّل · انسخ · كارت). اضغط على أي كلمة وانت محدد عشان تضيّق أو توسّع.
import { usePathname } from 'expo-router';
import { Fragment, useEffect, useId, useMemo, useRef } from 'react';
import { Linking, Platform } from 'react-native';
import { estimateWord, expandRange, hlAt, inlineParts, paraKey, rangeText, sentenceRange, tokenize, withTerms, wordCount } from '../lib/seltext';
import { haptic } from '../lib/fx';
import { clearSel, getSel, setSel, useSel } from '../lib/selbus';
import { openTerm } from '../lib/termbus';
import { findTerms, termIdFor } from '../lib/wiki';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Span, T } from './text';

const NONE = [];

/** شكل كل نوع جزء — مشترك بين العرض العادي ووضع التحديد */
export function partProps(k, t, p = {}) {
  if (p.term) {
    // المصطلح: متظلل ومتسطّر = «دوس عليّا تعرف معناها»
    return {
      f: k === 'code' ? 'mono' : k === 'bold' ? 'sansBold' : 'sansMed',
      size: k === 'code' ? 13.5 : undefined,
      style: { backgroundColor: t.hlYellow, textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: t.redPen },
    };
  }
  switch (k) {
    case 'code': return { f: 'mono', size: 13.5, style: { backgroundColor: t.hlBlue } };
    case 'bold': return { f: 'sansBold', style: p.ask ? { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: t.pencil } : undefined };
    case 'link': return { c: 'inkBlue', style: { textDecorationLine: 'underline' } };
    case 'mark': return { style: { fontFamily: F.sansMed, textDecorationLine: 'underline', textDecorationColor: t.redPen } };
    default: return {};
  }
}

export function SText({ text, mark, sel = true, terms = true, ltr, children, ...tprops }) {
  const t = useTheme();
  const id = useId();
  const path = usePathname();
  const learned = useStore((s) => s.wiki.learned);
  const key = useMemo(() => paraKey(text), [text]);
  const saved = useStore((s) => s.wiki.hl[key]) || NONE;
  const parts = useMemo(() => {
    const base = inlineParts(text, mark);
    return terms ? withTerms(base, { find: (x) => findTerms(x, { all: true }), idFor: termIdFor }) : base;
  }, [text, mark, terms, learned]); // eslint-disable-line react-hooks/exhaustive-deps
  const tokens = useMemo(() => tokenize(parts), [parts]);
  const n = useMemo(() => wordCount(tokens), [tokens]);
  const lines = useRef(null);
  const active = useSel((s) => s.id === id);
  const from = useSel((s) => (s.id === id ? s.from : -1));
  const to = useSel((s) => (s.id === id ? s.to : -1));

  // التحديد بيتمسح لو الفقرة اتشالت أو نصها اتغيّر
  useEffect(() => () => { if (getSel().id === id) clearSel(); }, [id]);
  useEffect(() => { if (getSel().id === id) clearSel(); }, [text, mark]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (a, b, hlId = null) => {
    const lo = Math.max(0, Math.min(a, b));
    const hi = Math.min(n - 1, Math.max(a, b));
    const same = saved.find((h) => h.from === lo && h.to === hi);
    setSel({
      id, from: lo, to: hi, key, path,
      text: rangeText(tokens, lo, hi),
      hlId: hlId || same?.id || null,
      canExpand: !(lo === 0 && hi === n - 1),
      expand: () => { const [x, y] = expandRange(tokens, lo, hi); apply(x, y); },
    });
  };

  const begin = (e) => {
    if (!sel || !n) return;
    haptic('tap');
    const ev = e?.nativeEvent || {};
    const w = estimateWord(tokens, lines.current, ev.locationX, ev.locationY, { rtl: !ltr });
    if (w == null) apply(0, n - 1);
    else { const [a, b] = sentenceRange(tokens, w); apply(a, b); }
  };
  const beginAt = (w) => { if (!sel || !n) return; haptic('tap'); const [a, b] = sentenceRange(tokens, w); apply(a, b); };

  const tap = (w) => {
    const cur = getSel();
    if (cur.id !== id) return;
    let a = cur.from;
    let b = cur.to;
    if (w < a) a = w;
    else if (w > b) b = w;
    else if (w - a <= b - w) a = w;
    else b = w;
    haptic('tap');
    apply(a, b);
  };

  const onTextLayout = (e) => { lines.current = e?.nativeEvent?.lines || null; tprops.onTextLayout?.(e); };
  const selBg = t.dark ? 'rgba(157,183,255,0.5)' : 'rgba(35,63,138,0.28)';

  // ضغطة على جزء (مش وانت محدد): مصطلح ← شيته، تظليل ← حدده، رابط ← افتحه
  const pressPart = (tok) => {
    if (tok.w >= 0) {
      const h = hlAt(saved, tok.w);
      if (h && sel) { haptic('tap'); return apply(h.from, h.to, h.id); }
    }
    if (tok.term) { haptic('tap'); return openTerm(tok.term); }
    if (tok.ask) { haptic('tap'); return openTerm(null, tok.ask); }
    if (tok.k === 'link' && tok.u) return Linking.openURL(tok.u);
    return undefined;
  };

  let body;
  if (!active && !saved.length) {
    // العرض العادي: جزء = Span (أخف)
    let w0 = 0;
    body = parts.map((p, i) => {
      const startW = w0;
      w0 += p.t.split(/\s+/).filter(Boolean).length;
      if (p.k === 'plain' && !p.term) return <Fragment key={i}>{p.t}</Fragment>;
      const props = partProps(p.k, t, p);
      const tok = { ...p, w: -1 };
      const press = p.term || p.ask || p.k === 'link' ? () => pressPart(tok) : undefined;
      return (
        <Span key={i} {...props} accessibilityRole={p.term || p.ask ? 'button' : p.k === 'link' ? 'link' : undefined}
          onPress={press} onLongPress={press && sel ? () => beginAt(startW) : undefined}>
          {p.t}
        </Span>
      );
    });
  } else {
    body = tokens.map((tok, i) => {
      const props = partProps(tok.k, t, tok);
      const h = tok.w >= 0 ? hlAt(saved, tok.w) : gapHl(tokens, i, saved);
      const picked = active && (tok.w >= 0 ? tok.w >= from && tok.w <= to : isGapSelected(tokens, i, from, to));
      const bg = picked ? selBg : h ? t[h.color] : null;
      const onPress = active ? (tok.w >= 0 ? () => tap(tok.w) : undefined) : (tok.term || tok.ask || tok.k === 'link' || (h && tok.w >= 0) ? () => pressPart(tok) : undefined);
      return (
        <Span
          key={i}
          {...props}
          style={[props.style, bg && { backgroundColor: bg }, h && !picked && { textDecorationLine: 'none' }]}
          onPress={onPress}
          onLongPress={!active && onPress && sel && tok.w >= 0 ? () => beginAt(tok.w) : undefined}
        >
          {tok.t}
        </Span>
      );
    });
  }

  // على الويب Text مفيهوش onLongPress — بنقلّده بمؤقّت على الماوس (للاختبار ولنسخة الويب)
  const web = useRef({ timer: null, x: 0, y: 0 });
  const webProps = Platform.OS === 'web' && sel ? {
    onMouseDown: (e) => {
      if (e.button) return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      web.current.x = e.clientX; web.current.y = e.clientY;
      clearTimeout(web.current.timer);
      web.current.timer = setTimeout(() => begin({ nativeEvent: { locationX: x, locationY: y } }), 450);
    },
    onMouseMove: (e) => { if (Math.hypot(e.clientX - web.current.x, e.clientY - web.current.y) > 8) clearTimeout(web.current.timer); },
    onMouseUp: () => clearTimeout(web.current.timer),
    onMouseLeave: () => clearTimeout(web.current.timer),
  } : null;

  return (
    <T {...tprops} {...webProps} ltr={ltr} onLongPress={sel ? begin : undefined} onTextLayout={onTextLayout}>
      {body}
    </T>
  );
}

/** المسافة بين كلمتين متحددتين بتتلوّن معاهم */
function isGapSelected(tokens, i, from, to) {
  let before = -1;
  for (let k = i - 1; k >= 0; k -= 1) if (tokens[k].w >= 0) { before = tokens[k].w; break; }
  let after = -1;
  for (let k = i + 1; k < tokens.length; k += 1) if (tokens[k].w >= 0) { after = tokens[k].w; break; }
  return before >= from && after !== -1 && after <= to;
}

/** المسافة جوه تظليل محفوظ بتتلوّن بلونه */
function gapHl(tokens, i, saved) {
  if (!saved.length) return null;
  let before = -1;
  for (let k = i - 1; k >= 0; k -= 1) if (tokens[k].w >= 0) { before = tokens[k].w; break; }
  let after = -1;
  for (let k = i + 1; k < tokens.length; k += 1) if (tokens[k].w >= 0) { after = tokens[k].w; break; }
  if (before < 0 || after < 0) return null;
  const h = hlAt(saved, before);
  return h && after <= h.to ? h : null;
}
