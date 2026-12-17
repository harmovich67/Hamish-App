// مسودّة الشخبطة: ورقة مربعات تحت إيدك في أي صفحة — ارسم صناديق وأسهم واكتب ملاحظة، وهامش يبص على رسمتك (Gemini Vision).
import { router, usePathname } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { dayKey, timeAgo } from '../lib/ar';
import { shareImage, snapshot } from '../lib/capture';
import { onAnnounce, sharePaper, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { INK, TAGS, VH, VW, hasDrawing, historyFor, loadDrawing, reviewDrawing, saveDrawing } from '../lib/scratch';
import { addCardManual, cardMessage } from '../lib/srs';
import { getState, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F, TAB_H } from '../theme/tokens';
import { Writing } from './extras';
import { Icon } from './icons';
import { useKeyboardShown } from './nav';
import { confirm } from './overlays';
import { Sticky } from './cards';
import { Score } from './score';
import { Btn } from './sketch';
import { T } from './text';

const TOOLS = [['pen', 'pencil', 'قلم'], ['box', 'square', 'مربع'], ['arrow', 'arrow-ur', 'سهم'], ['text', 'type', 'نص'], ['eraser', 'eraser', 'ممحاة']];
const COLORS = [['ink', 'حبر كحلي'], ['blue', 'أزرق'], ['red', 'أحمر'], ['green', 'أخضر']];
const TAG_COLOR = { bug: '#C8102E', missing: '#C46A00', tip: '#1D4ED8', question: '#B83280' };
const STROKE = 4.2;
const GRID = (() => {
  let d = '';
  for (let x = 20; x < VW; x += 20) d += `M${x} 0V${VH}`;
  for (let y = 20; y < VH; y += 20) d += `M0 ${y}H${VW}`;
  return d;
})();

/** مفتاح الرسمة والسياق حسب الصفحة المفتوحة */
export function pageContext(path) {
  const st = getState();
  if (path === '/' || path === '') {
    const ch = st.daily.pages[dayKey()]?.payload?.challenge;
    return { key: `today:${dayKey()}`, title: ch?.title ? `تحدي اليوم: ${ch.title}` : '', body: String(ch?.prompt_md || '').slice(0, 600) };
  }
  const m = /^\/lesson\/([^/?]+)/.exec(path);
  if (m) {
    const l = st.notebooks.lessons[decodeURIComponent(m[1])];
    return { key: `lesson:${m[1]}`, title: l ? `درس: ${l.title}` : '', body: l?.chapterTitle || '' };
  }
  return { key: `path:${path}`, title: '', body: '' };
}

const dist2seg = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1; const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  const k = l2 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2)) : 0;
  return Math.hypot(px - (x1 + k * dx), py - (y1 + k * dy));
};

function hit(it, x, y) {
  const R = 14;
  if (it.kind === 'pen') {
    const p = it.pts;
    if (p.length === 1) return Math.hypot(x - p[0][0], y - p[0][1]) <= R;
    for (let i = 1; i < p.length; i += 1) if (dist2seg(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) <= R) return true;
    return false;
  }
  if (it.kind === 'arrow') return dist2seg(x, y, it.x1, it.y1, it.x2, it.y2) <= R;
  if (it.kind === 'box') {
    const { x: bx, y: by, w, h } = it;
    return Math.min(dist2seg(x, y, bx, by, bx + w, by), dist2seg(x, y, bx + w, by, bx + w, by + h), dist2seg(x, y, bx + w, by + h, bx, by + h), dist2seg(x, y, bx, by + h, bx, by)) <= R;
  }
  if (it.kind === 'text') return x >= it.x - 8 && x <= it.x + Math.max(40, it.text.length * 15) && y >= it.y - 30 && y <= it.y + 10;
  return false;
}

const penD = (pts) => (pts.length === 1 ? `M${pts[0][0]} ${pts[0][1]}l0.01 0` : pts.reduce((d, [x, y], i) => d + (i ? `L${x} ${y}` : `M${x} ${y}`), ''));
const arrowD = (it) => {
  const a = Math.atan2(it.y2 - it.y1, it.x2 - it.x1);
  const L = 24;
  return `M${it.x1} ${it.y1}L${it.x2} ${it.y2}M${it.x2 - L * Math.cos(a - 0.5)} ${it.y2 - L * Math.sin(a - 0.5)}L${it.x2} ${it.y2}L${it.x2 - L * Math.cos(a + 0.5)} ${it.y2 - L * Math.sin(a + 0.5)}`;
};

function Shape({ it }) {
  const c = INK[it.color] || INK.ink;
  if (it.kind === 'pen') return <Path d={penD(it.pts)} stroke={c} strokeWidth={STROKE} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  if (it.kind === 'box') return <Rect x={Math.min(it.x, it.x + it.w)} y={Math.min(it.y, it.y + it.h)} width={Math.abs(it.w)} height={Math.abs(it.h)} stroke={c} strokeWidth={STROKE - 0.4} fill="none" rx={5} />;
  if (it.kind === 'arrow') return <Path d={arrowD(it)} stroke={c} strokeWidth={STROKE - 0.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  return null;
}

function ToolBtn({ active, icon, label, onPress, children }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      hitSlop={2}
      onPress={() => { haptic('tap'); onPress(); }}
      style={{ width: 46, height: 46, borderRadius: 9, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: active ? 'solid' : 'dashed', borderColor: active ? t.ink : t.dark ? 'rgba(237,230,214,0.35)' : 'rgba(31,42,68,0.35)', backgroundColor: active ? t.hlYellow : 'transparent' }}
    >
      {children || <Icon name={icon} size={22} />}
    </Pressable>
  );
}

function Canvas({ cw, items, setItems, tool, color, history, lock, canvasRef, empty }) {
  const t = useTheme();
  const sc = cw / VW;
  const ch = VH * sc;
  const [draft, setDraft] = useState(null);
  const [textAt, setTextAt] = useState(null);
  const [textVal, setTextVal] = useState('');
  const st = useRef({});
  st.current = { tool, color, items, sc, history, setItems, lock };
  const start = useRef([0, 0]);
  const d = useRef(null);
  const erased = useRef(false);

  const pt = (dx = 0, dy = 0) => {
    const { sc: s } = st.current;
    return [Math.max(0, Math.min(VW, Math.round(((start.current[0] + dx) / s) * 10) / 10)), Math.max(0, Math.min(VH, Math.round(((start.current[1] + dy) / s) * 10) / 10))];
  };
  const pushHistory = () => { const h = st.current.history; h.push(st.current.items); if (h.length > 40) h.shift(); };
  const eraseAt = ([x, y]) => {
    const list = st.current.items;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (hit(list[i], x, y)) {
        if (!erased.current) { pushHistory(); erased.current = true; }
        const next = list.filter((_, k) => k !== i);
        st.current.items = next;
        st.current.setItems(next);
        haptic('tap');
        return;
      }
    }
  };

  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      st.current.lock(true);
      start.current = [e.nativeEvent.locationX, e.nativeEvent.locationY];
      erased.current = false;
      const [x, y] = pt();
      const { tool: tl, color: col } = st.current;
      if (tl === 'pen') d.current = { kind: 'pen', color: col, pts: [[x, y]] };
      else if (tl === 'box') d.current = { kind: 'box', color: col, x, y, w: 0, h: 0 };
      else if (tl === 'arrow') d.current = { kind: 'arrow', color: col, x1: x, y1: y, x2: x, y2: y };
      else if (tl === 'eraser') { d.current = null; eraseAt([x, y]); } else d.current = null;
      setDraft(d.current);
    },
    onPanResponderMove: (_, g) => {
      const [x, y] = pt(g.dx, g.dy);
      const cur = d.current;
      const { tool: tl } = st.current;
      if (tl === 'eraser') { eraseAt([x, y]); return; }
      if (!cur) return;
      if (cur.kind === 'pen') {
        const last = cur.pts[cur.pts.length - 1];
        if (Math.hypot(last[0] - x, last[1] - y) < 2) return;
        d.current = { ...cur, pts: [...cur.pts, [x, y]] };
      } else if (cur.kind === 'box') d.current = { ...cur, w: x - cur.x, h: y - cur.y };
      else if (cur.kind === 'arrow') d.current = { ...cur, x2: x, y2: y };
      setDraft(d.current);
    },
    onPanResponderRelease: (_, g) => {
      st.current.lock(false);
      const cur = d.current;
      d.current = null;
      setDraft(null);
      const { tool: tl, color: col } = st.current;
      if (tl === 'text') {
        if (Math.hypot(g.dx, g.dy) < 10) { const [x, y] = pt(); setTextVal(''); setTextAt({ x, y, color: col }); }
        return;
      }
      if (!cur) return;
      if (cur.kind === 'box' && (Math.abs(cur.w) < 8 || Math.abs(cur.h) < 8)) return;
      if (cur.kind === 'arrow' && Math.hypot(cur.x2 - cur.x1, cur.y2 - cur.y1) < 12) return;
      pushHistory();
      const next = [...st.current.items, cur].slice(-200);
      st.current.items = next;
      st.current.setItems(next);
      sfx('pencil');
    },
    onPanResponderTerminate: () => { st.current.lock(false); d.current = null; setDraft(null); },
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const commitText = () => {
    const v = textVal.trim();
    if (textAt && v) {
      pushHistory();
      const next = [...st.current.items, { kind: 'text', color: textAt.color, x: textAt.x, y: textAt.y, text: v.slice(0, 80) }].slice(-200);
      st.current.items = next;
      setItems(next);
    }
    setTextAt(null);
    setTextVal('');
  };

  const texts = items.filter((i) => i.kind === 'text');
  return (
    <View style={{ width: cw, height: ch, alignSelf: 'center' }}>
      <View ref={canvasRef} collapsable={false} pointerEvents="none" style={{ width: cw, height: ch, backgroundColor: '#FFFDF6', borderRadius: 3, overflow: 'hidden' }}>
        <Svg width={cw} height={ch} viewBox={`0 0 ${VW} ${VH}`}>
          <Path d={GRID} stroke="#DCE8F5" strokeWidth={1.4} fill="none" />
          {items.filter((i) => i.kind !== 'text').map((it, i) => <Shape key={i} it={it} />)}
          {draft ? <Shape it={draft} /> : null}
        </Svg>
        {texts.map((it, i) => (
          <T key={i} v="note" ltr={!/[\u0600-\u06FF]/.test(it.text)} style={{ position: 'absolute', left: it.x * sc, top: (it.y - 30) * sc, fontFamily: F.handBold, fontSize: 28 * sc, lineHeight: 36 * sc, color: INK[it.color] || INK.ink }}>{it.text}</T>
        ))}
        {empty && !draft && !textAt ? (
          <View style={{ position: 'absolute', left: 18, right: 18, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <T v="small" center c="#8A8276">شخبط هنا بصباعك — ارسم صناديق، أسهم، شجرة بيانات، أو اكتب ملاحظة سريعة...</T>
          </View>
        ) : null}
      </View>
      <View {...pan.panHandlers} accessible accessibilityLabel="ورقة الرسم" style={{ position: 'absolute', left: 0, top: 0, width: cw, height: ch }} />
      {textAt ? (
        <TextInput
          autoFocus
          value={textVal}
          onChangeText={setTextVal}
          onSubmitEditing={commitText}
          onBlur={commitText}
          maxLength={80}
          returnKeyType="done"
          placeholder="اكتب هنا"
          placeholderTextColor="#8A8276"
          accessibilityLabel="نص على الرسمة"
          style={{ position: 'absolute', left: Math.max(0, Math.min(cw - 150, textAt.x * sc)), top: Math.max(0, Math.min(ch - 44, textAt.y * sc - 24)), minWidth: 150, height: 44, paddingHorizontal: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.ink, backgroundColor: 'rgba(255,253,246,0.96)', fontFamily: F.handBold, fontSize: 18, color: INK[textAt.color] || INK.ink }}
        />
      ) : null}
    </View>
  );
}

function Result({ rec, ctx, onShare }) {
  const t = useTheme();
  const r = rec.result;
  const addCard = () => {
    const c = r.card;
    if (!c?.front || !c?.back) return toast('مفيش كارت مقترح من المراجعة دي', 'error');
    const [msg, kind] = cardMessage(addCardManual(c.front, c.back, 'scratch'));
    toast(msg, kind);
  };
  return (
    <View style={{ marginTop: 16 }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 14 }}>
        <Score score={r.score} size={84} />
        <View style={{ flex: 1 }}>
          <T v="h2" c="redPen" style={{ transform: [{ rotate: '-1.5deg' }] }}>{r.verdict}</T>
          <T v="small" c="inkSoft" style={{ lineHeight: 24 }}>👀 اللي شايفه: {r.reads_as}</T>
        </View>
      </View>
      {(r.good || []).map((g, i) => <T key={i} v="note" c="greenPen" style={{ fontSize: 15.5, lineHeight: 28 }}>✓ {g}</T>)}
      <View style={{ paddingTop: 6 }}>
        {(r.margin_notes || []).map((n, i) => {
          const color = TAG_COLOR[n.tag] || t.redPen;
          return (
            <View key={i} style={{ marginVertical: 4, borderRightWidth: 2.5, borderColor: color, paddingRight: 10 }}>
              <T v="note" style={{ color, fontSize: 15.5, lineHeight: 27 }}>
                <T v="tiny" style={{ color, fontFamily: F.sansBold }}>[{TAGS[n.tag]?.label || n.tag}] </T>{n.note}
              </T>
              {n.fix ? <T v="small" c="inkSoft" style={{ lineHeight: 24 }}>← {n.fix}</T> : null}
            </View>
          );
        })}
      </View>
      {r.next_step ? (
        <Sticky tape tilt={-1.2} style={{ marginTop: 12 }}>
          <T v="h2">✏️ جرّب تزوّد ده دلوقتي:</T>
          <T v="note" style={{ fontSize: 15.5, lineHeight: 28 }}>{r.next_step}</T>
        </Sticky>
      ) : null}
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
        {r.card?.front ? <Btn title="احفظ كارت مراجعة" icon="cards" small variant="ghost" onPress={addCard} /> : null}
        <Btn title="كمّل نقاش في اسأل هامش" icon="chat" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { mode: 'explain', q: `بصّيت على مسودّتي${ctx?.title ? ` عن «${ctx.title}»` : ''}. ${r.next_step || ''} ممكن نكمل نقاش؟` } })} />
        <Btn title="قصّ وشارك" icon="scissors" small variant="ghost" onPress={onShare} />
      </View>
      {r.model ? <T v="tiny" c="pencil" style={{ paddingTop: 6 }}>{r.model}</T> : null}
    </View>
  );
}

function ScratchSheet({ visible, ctx, setCtx, onClose }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const hasKey = useStore((s) => s.ai.hasKey);
  const reviews = useStore((s) => s.scratch.reviews);
  const cw = Math.min(width - 40, 560);
  const [items, setItems] = useState([]);
  const [note, setNote] = useState('');
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('ink');
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [histOpen, setHistOpen] = useState(false);
  const history = useRef([]);
  const canvasRef = useRef(null);
  const loadedKey = useRef(null);

  // تحميل الرسمة المحفوظة للصفحة دي
  useEffect(() => {
    if (!visible || !ctx) return;
    const d = loadDrawing(ctx.key);
    setItems(d.items || []);
    setNote(d.note || '');
    setResult(null);
    setHistOpen(false);
    history.current = [];
    loadedKey.current = ctx.key;
  }, [visible, ctx?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // حفظ تلقائي
  useEffect(() => {
    if (!visible || !ctx || loadedKey.current !== ctx.key) return undefined;
    const id = setTimeout(() => saveDrawing(ctx.key, items, note), 350);
    return () => clearTimeout(id);
  }, [items, note, visible, ctx?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const past = useMemo(() => (ctx ? historyFor(ctx.key) : []), [ctx?.key, reviews]); // eslint-disable-line react-hooks/exhaustive-deps

  const undo = () => {
    const prev = history.current.pop();
    if (!prev) return toast('مفيش حاجة تتراجع عنها');
    setItems(prev);
  };
  const clear = async () => {
    if (!items.length) return;
    if (!(await confirm('امسح المسودّة؟', 'الرسمة كلها هتتمسح.', 'امسح'))) return;
    history.current.push(items);
    setItems([]);
  };

  const send = async () => {
    if (!items.length && !note.trim()) return toast('ارسم حاجة أو اكتب ملاحظة الأول 📐', 'error');
    if (!hasKey) return toast('مراجعة الرسمة محتاجة مفتاح Gemini من صفحة «أنا». تقدر ترسم وتحفظ الصورة من غيره.', 'error');
    setBusy(true);
    setResult(null);
    try {
      const png = await snapshot(canvasRef, { result: 'base64', pxWidth: VW, pxHeight: VH });
      if (!png) throw new Error('مقدرتش ألتقط صورة المسودّة — جرّب تاني.');
      const { rec } = await reviewDrawing({ png, key: ctx.key, title: ctx.title, body: ctx.body, note: note.trim() });
      setResult(rec);
      sfx('stamp');
      haptic('success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!items.length) return toast('ارسم حاجة الأول 📐', 'error');
    const uri = await snapshot(canvasRef, { result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile', pxWidth: 1200, pxHeight: 900 });
    const ok = uri ? await shareImage(uri, `hamish-scratch-${Date.now()}.png`, 'مسودّة هامش') : false;
    if (!ok) toast('مقدرتش أحفظ الصورة دلوقتي 😅', 'error');
  };

  const shareResult = () => {
    if (!result) return;
    const r = result.result;
    sharePaper({
      badge: '📐 مسودّة الشخبطة',
      title: ctx?.title || 'مسودّة رسم',
      score: `${r.score}/10`,
      verdict: r.verdict,
      body: r.reads_as,
      note: r.next_step || '',
      filename: 'hamish-scratch.png',
    });
  };

  if (!ctx) return null;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <Pressable accessibilityLabel="اقفل المسودّة" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(20,14,8,0.5)' }} />
        <View style={{ maxHeight: '94%', backgroundColor: t.paper, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: insets.bottom + 10, boxShadow: `0px -8px 24px -8px ${t.shadow}` }}>
          <View style={{ alignSelf: 'center', width: 52, height: 5, borderRadius: 4, backgroundColor: t.pencil, opacity: 0.5, marginTop: 10 }} />
          <ScrollView scrollEnabled={!locked} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
              <T v="h1" style={{ fontSize: 24, lineHeight: 48 }}>📐 مسودّة الشخبطة</T>
              <Pressable accessibilityRole="button" accessibilityLabel="اقفل" hitSlop={8} onPress={onClose} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="x" size={24} />
              </Pressable>
            </View>

            {ctx.title ? (
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: t.sticky, borderRadius: 10, paddingHorizontal: 12, minHeight: 44, marginBottom: 10 }}>
                <T v="note" c="ink" numberOfLines={2} style={{ flex: 1, fontSize: 15, lineHeight: 24 }}>📌 {ctx.title}</T>
                <Pressable accessibilityRole="button" accessibilityLabel="شيل السياق" hitSlop={8} onPress={() => setCtx({ ...ctx, title: '', body: '' })} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="x" size={18} />
                </Pressable>
              </View>
            ) : null}

            <View style={{ flexDirection: 'row-reverse', gap: 8, alignItems: 'center' }}>
              {TOOLS.map(([k, icon, label]) => <ToolBtn key={k} icon={icon} label={label} active={tool === k} onPress={() => setTool(k)} />)}
            </View>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 10 }}>
              <View style={{ flexDirection: 'row-reverse', gap: 4 }}>
                {COLORS.map(([k, label]) => (
                  <Pressable key={k} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: color === k }} hitSlop={2} onPress={() => { haptic('tap'); setColor(k); }} style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: INK[k], borderWidth: color === k ? 3 : 2, borderColor: color === k ? t.ink : t.dark ? '#EDE6D6' : '#fff', boxShadow: color === k ? `0px 0px 0px 2px ${t.paper}` : undefined }} />
                  </Pressable>
                ))}
              </View>
              <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
                <ToolBtn icon="undo" label="تراجع" onPress={undo} />
                <ToolBtn icon="trash" label="امسح الكل" onPress={clear} />
              </View>
            </View>

            <Canvas cw={cw} items={items} setItems={setItems} tool={tool} color={color} history={history.current} lock={setLocked} canvasRef={canvasRef} empty={!items.length} />

            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              maxLength={600}
              placeholder="سؤال أو ملاحظة لهامش عن الرسمة (اختياري)..."
              placeholderTextColor={t.pencil}
              selectionColor={t.margin}
              cursorColor={t.redPen}
              accessibilityLabel="سؤال أو ملاحظة لهامش عن الرسمة"
              style={{ marginTop: 12, minHeight: 56, fontFamily: F.hand, fontSize: 16.5, lineHeight: 30, color: t.inkBlue, textAlign: 'right', writingDirection: 'rtl', textAlignVertical: 'top', borderBottomWidth: 2, borderBottomColor: t.pencil, paddingHorizontal: 2 }}
            />

            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, marginTop: 12, alignItems: 'center' }}>
              <Btn title="ورّي هامش شخبطتي" icon="sparkle" variant="primary" busy={busy} onPress={send} />
              <Btn title="احفظ صورة" icon="download" variant="ghost" onPress={save} />
            </View>

            {!hasKey ? (
              <View style={{ marginTop: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.redPen, borderRadius: 12, padding: 12 }}>
                <T v="note" c="redPen" style={{ fontSize: 15, lineHeight: 28 }}>
                  مراجعة الرسمة محتاجة مفتاح Gemini — حطه من <T v="note" c="inkBlue" style={{ textDecorationLine: 'underline', fontSize: 15 }} onPress={() => { onClose(); router.push('/me'); }}>أنا ← مخ هامش</T>. تقدر ترسم وتحفظ الصورة محلياً عادي 📐
                </T>
              </View>
            ) : null}

            {busy ? <Writing label="هامش بيبص في رسمتك... 👀📐" /> : null}
            {result && !busy ? <Result rec={result} ctx={ctx} onShare={shareResult} /> : null}

            {past.length ? (
              <View style={{ marginTop: 18 }}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: histOpen }} onPress={() => setHistOpen((o) => !o)} style={{ minHeight: 44, justifyContent: 'center' }}>
                  <T v="note" c="inkSoft">📜 مراجعات سابقة على المسودّة دي ({past.length}) {histOpen ? '⌃' : '⌄'}</T>
                </Pressable>
                {histOpen ? past.map((h) => (
                  <Pressable key={h.id} accessibilityRole="button" onPress={() => { setResult(h); setHistOpen(false); }} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 48 }}>
                    <View style={{ width: 40, height: 30, borderWidth: 2, borderColor: t.redPen, borderRadius: 18, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
                      <T v="note" center c="redPen" style={{ lineHeight: 24, fontFamily: F.handBold }}>{h.result.score}</T>
                    </View>
                    <T v="small" numberOfLines={1} style={{ flex: 1 }}>{h.result.verdict || h.result.reads_as}</T>
                    <T v="tiny" c="pencil">{timeAgo(h.at)}</T>
                  </Pressable>
                )) : null}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Dogear({ onPress, dot }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dot ? 'افتح مسودّة الشخبطة (فيها رسمة محفوظة)' : 'افتح مسودّة الشخبطة'}
      hitSlop={10}
      onPress={() => { haptic('light'); sfx('flip'); onPress(); }}
      style={{ position: 'absolute', right: 0, bottom: TAB_H + insets.bottom + 8, width: 58, height: 58 }}
    >
      <Svg width={58} height={58} viewBox="0 0 58 58">
        <Path d="M58 0 L58 58 L0 58 Z" fill={t.dark ? '#2f2b26' : '#FFFDF6'} />
        <Path d="M58 0 L58 58 L0 58 Z" fill="none" stroke={t.dark ? 'rgba(237,230,214,0.25)' : 'rgba(31,42,68,0.25)'} strokeWidth={1} />
        <Path d="M20 58 L58 20 M30 58 L58 30 M40 58 L58 40 M50 58 L58 50" stroke={t.rule} strokeWidth={1} />
        <Path d="M0 58 L58 0 L58 14 C 44 18, 24 38, 14 58 Z" fill={t.dark ? '#44392c' : '#EAE0C8'} />
        <Path d="M0 58 L58 0" stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', right: 8, bottom: 6 }}>
        <Icon name="ruler" size={20} color={t.ink} />
      </View>
      {dot ? <View pointerEvents="none" style={{ position: 'absolute', right: 8, top: 34, width: 10, height: 10, borderRadius: 5, backgroundColor: t.redPen }} /> : null}
    </Pressable>
  );
}

export function ScratchHost() {
  const path = usePathname();
  const keyboard = useKeyboardShown();
  const onboarded = useStore((s) => s.profile.onboarded);
  useStore((s) => s.scratch.drawings);
  useStore((s) => s.daily.pages);
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState(null);
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => onAnnounce((e) => {
    if (e.type !== 'scratch') return;
    const base = pageContext(pathRef.current);
    setCtx({ key: e.key || base.key, title: e.title ?? (e.key ? '' : base.title), body: e.body ?? (e.key ? '' : base.body) });
    setOpen(true);
  }), []);

  if (!onboarded || path === '/welcome' || path === '/ask') return null;
  const base = pageContext(path);
  return (
    <>
      {!keyboard && !open ? <Dogear dot={hasDrawing(base.key)} onPress={() => { setCtx(base); setOpen(true); }} /> : null}
      <ScratchSheet visible={open} ctx={ctx} setCtx={setCtx} onClose={() => setOpen(false)} />
    </>
  );
}
