// فقرة نص قابلة للتحديد بشكل هامش: ضغطة طويلة تحدد الجملة، وتظهر شريط (نسخ · اسأل هامش · كارت).
// اضغط على أي كلمة عشان تضيّق أو توسّع التحديد، أو «وسّع» عشان تاخد الجملة ثم الفقرة كلها.
import { Fragment, useEffect, useId, useMemo, useRef } from 'react';
import { Linking, Platform } from 'react-native';
import { estimateWord, expandRange, inlineParts, rangeText, sentenceRange, tokenize, wordCount } from '../lib/seltext';
import { haptic } from '../lib/fx';
import { clearSel, getSel, setSel, useSel } from '../lib/selbus';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Span, T } from './text';

/** شكل كل نوع جزء (bold/code/…) — مشترك بين العرض العادي ووضع التحديد */
export function partProps(k, t) {
  switch (k) {
    case 'code': return { f: 'mono', size: 13.5, style: { backgroundColor: t.hlBlue } };
    case 'bold': return { f: 'sansBold', style: { backgroundColor: t.hlYellow } };
    case 'link': return { c: 'inkBlue', style: { textDecorationLine: 'underline' } };
    case 'mark': return { style: { backgroundColor: t.hlYellow, fontFamily: F.sansMed } };
    default: return {};
  }
}

export function SText({ text, mark, sel = true, ltr, children, ...tprops }) {
  const t = useTheme();
  const id = useId();
  const parts = useMemo(() => inlineParts(text, mark), [text, mark]);
  const tokens = useMemo(() => tokenize(parts), [parts]);
  const n = useMemo(() => wordCount(tokens), [tokens]);
  const lines = useRef(null);
  const active = useSel((s) => s.id === id);
  const from = useSel((s) => (s.id === id ? s.from : -1));
  const to = useSel((s) => (s.id === id ? s.to : -1));

  // التحديد بيتمسح لو الفقرة اتشالت أو نصها اتغيّر
  useEffect(() => () => { if (getSel().id === id) clearSel(); }, [id]);
  useEffect(() => { if (getSel().id === id) clearSel(); }, [text, mark]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (a, b) => {
    const lo = Math.max(0, Math.min(a, b));
    const hi = Math.min(n - 1, Math.max(a, b));
    setSel({
      id, from: lo, to: hi,
      text: rangeText(tokens, lo, hi),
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
  const hl = t.dark ? 'rgba(157,183,255,0.5)' : 'rgba(35,63,138,0.28)';

  const body = !active ? (
    parts.map((p, i) => {
      if (p.k === 'plain') return <Fragment key={i}>{p.t}</Fragment>;
      const props = partProps(p.k, t);
      if (p.k === 'link') return <Span key={i} {...props} accessibilityRole="link" onPress={() => Linking.openURL(p.u)}>{p.t}</Span>;
      return <Span key={i} {...props}>{p.t}</Span>;
    })
  ) : (
    tokens.map((tok, i) => {
      const props = partProps(tok.k, t);
      const picked = tok.w >= 0 ? tok.w >= from && tok.w <= to : isGapSelected(tokens, i, from, to);
      return (
        <Span
          key={i}
          {...props}
          style={[props.style, picked && { backgroundColor: hl }]}
          onPress={tok.w >= 0 ? () => tap(tok.w) : undefined}
        >
          {tok.t}
        </Span>
      );
    })
  );

  // على الويب Text مفيهوش onLongPress — بنقلّده بمؤقّت على الماوس/اللمس (للاختبار ولنسخة الويب)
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
