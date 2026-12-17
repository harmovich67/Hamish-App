// لودر "بيكتب"، مسطرة المستوى، خانة الإمضاء، وغلاف الكشكول.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { arNum, seeded } from '../lib/ar';
import { haptic } from '../lib/fx';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Progress } from './cards';
import { useSize } from './sketch';
import { T } from './text';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const SCRIBBLE = 'M150 40 C 135 18, 120 52, 105 34 S 80 20, 70 38 S 45 50, 35 30 S 15 36, 8 40';

export function Writing({ label = 'هامش بيكتب', sub }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(a, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.ease), useNativeDriver: false }));
    loop.start();
    return () => loop.stop();
  }, [a]);
  return (
    <View accessibilityLiveRegion="polite" accessibilityLabel={label} style={{ alignItems: 'center', paddingVertical: 18 }}>
      <Svg width={160} height={60} viewBox="0 0 160 60">
        <AnimatedPath d={SCRIBBLE} fill="none" stroke={t.inkBlue} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={[260, 260]} strokeDashoffset={a.interpolate({ inputRange: [0, 0.8, 1], outputRange: [260, 0, 0] })} />
      </Svg>
      <T v="note" center>{label}…</T>
      {sub ? <T v="small" center>{sub}</T> : null}
    </View>
  );
}

/** مسطرة صفرا والمؤشر قلم رصاص — من ١ (يمين) لـ ٥ (شمال) */
export function Ruler({ value, onChange, labels, min = 1, max = 5 }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const ref = useRef({});
  ref.current = { w: size?.w || 1, value, onChange };
  const startX = useRef(0);
  const set = (x) => {
    const { w, value: v, onChange: change } = ref.current;
    const ratio = 1 - Math.max(0, Math.min(1, (x - 16) / (w - 32)));
    const next = Math.round(min + ratio * (max - min));
    if (next !== v) { haptic('tap'); change(next); }
  };
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { startX.current = e.nativeEvent.locationX; set(startX.current); },
    onPanResponderMove: (_, g) => set(startX.current + g.dx),
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = size ? 16 + (1 - (value - min) / (max - min)) * (size.w - 32) : 0;
  return (
    <View>
      <View
        {...pan.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="المستوى"
        accessibilityValue={{ min, max, now: value, text: labels?.[value] }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(Math.max(min, Math.min(max, value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        onLayout={onLayout}
        style={{ height: 78 }}
      >
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 30, height: 40, borderRadius: 4, backgroundColor: '#EEDC89', boxShadow: `0px 6px 10px -6px ${t.shadow}` }}>
          {size ? (
            <Svg width={size.w} height={40}>
              <Rect x={0} y={0} width={size.w} height={14} fill="#F4E4A6" />
              {Array.from({ length: 41 }, (_, i) => {
                const x = 16 + (i / 40) * (size.w - 32);
                return <Line key={i} x1={x} y1={0} x2={x} y2={i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 7} stroke="#5c4a1e" strokeWidth={i % 10 === 0 ? 1.6 : 1} />;
              })}
            </Svg>
          ) : null}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 1 }}>
            {size ? Array.from({ length: max - min + 1 }, (_, i) => (
              <View key={i} style={{ position: 'absolute', left: 16 + (1 - i / (max - min)) * (size.w - 32) - 12, bottom: 0, width: 24 }}>
                <T v="tiny" center style={{ color: '#4a3b12', fontFamily: F.handBold }}>{arNum(min + i)}</T>
              </View>
            )) : null}
          </View>
        </View>
        {size ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: pos - 11, top: 2 }}>
            <Svg width={22} height={42} viewBox="0 0 22 42">
              <Rect x={3} y={0} width={16} height={6} rx={2} fill="#E07A9A" stroke="#1F2A44" />
              <Path d="M3 6 H19 V28 L11 40 L3 28 Z" fill="#F2B01E" stroke="#1F2A44" strokeWidth={1.4} />
              <Path d="M3 28 H19 L11 40 Z" fill="#F3D9A5" stroke="#1F2A44" strokeWidth={1.2} />
              <Path d="M8 35.5 L11 40 L14 35.5 Z" fill="#1F2A44" />
            </Svg>
          </View>
        ) : null}
      </View>
      {labels ? <T v="note" center c="inkBlue">{labels[value]}</T> : null}
    </View>
  );
}

const toPath = (pts) => pts.length < 2 ? `M${pts[0]?.[0] || 0} ${pts[0]?.[1] || 0} l0.1 0.1` : pts.reduce((d, [x, y], i) => d + (i ? ` L${x} ${y}` : `M${x} ${y}`), '');

export function Signature({ strokes, width = 160, height = 60, color }) {
  const t = useTheme();
  return (
    <Svg width={width} height={height} viewBox="0 0 320 120">
      {(strokes || []).map((pts, i) => <Path key={i} d={toPath(pts)} fill="none" stroke={color || t.inkBlue} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
}

export function SignaturePad({ value, onChange, onDrawing }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const [strokes, setStrokes] = useState(value || []);
  const ref = useRef({});
  ref.current = { w: size?.w || 320, h: 160, strokes };
  const start = useRef([0, 0]);
  const current = useRef([]);
  const toView = (x, y) => [Math.round((x / ref.current.w) * 320), Math.round((y / ref.current.h) * 120)];
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      onDrawing?.(true);
      start.current = [e.nativeEvent.locationX, e.nativeEvent.locationY];
      current.current = [toView(...start.current)];
      setStrokes([...ref.current.strokes, current.current]);
    },
    onPanResponderMove: (_, g) => {
      current.current = [...current.current, toView(start.current[0] + g.dx, start.current[1] + g.dy)];
      setStrokes([...ref.current.strokes.slice(0, -1), current.current]);
    },
    onPanResponderRelease: () => { onDrawing?.(false); onChange?.(ref.current.strokes); },
    onPanResponderTerminate: () => { onDrawing?.(false); },
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View>
      <View {...pan.panHandlers} onLayout={onLayout} accessible accessibilityLabel="خانة الإمضاء، ارسم بصباعك" style={{ height: 160, backgroundColor: t.paperWhite, borderRadius: 4, borderWidth: 1, borderColor: t.rule }}>
        <View pointerEvents="none">
          <View style={{ position: 'absolute', left: 16, right: 16, top: 122, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: t.pencil }} />
          {size ? <Signature strokes={strokes} width={size.w - 2} height={158} /> : null}
          {!strokes.length ? <View style={{ position: 'absolute', left: 0, right: 0, top: 60 }}><T v="small" center>امضي هنا بصباعك ✍️</T></View> : null}
        </View>
      </View>
      <Pressable accessibilityRole="button" hitSlop={8} onPress={() => { setStrokes([]); onChange?.([]); }} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
        <T v="small" c="redPen">امسح وامضي تاني</T>
      </Pressable>
    </View>
  );
}

const COVER = { 'cover-1': 'cover1', 'cover-2': 'cover2', 'cover-3': 'cover3', 'cover-4': 'cover4' };
export const coverColor = (t, c) => t[COVER[c]] || t.cover1;

export function NotebookCover({ nb, done, total, onPress }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`كشكول ${nb.title}، ${done} من ${total} درس`}
      onPress={() => { haptic('light'); onPress(); }}
      style={({ pressed }) => ({ width: '100%', aspectRatio: 3 / 4, backgroundColor: coverColor(t, nb.cover), borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 12, borderBottomRightRadius: 12, boxShadow: `-4px 8px 14px -6px ${t.shadow}`, transform: [{ rotate: `${seeded(nb.id, -1, 1)}deg` }, { translateY: pressed ? -3 : 0 }] })}
    >
      <View style={{ position: 'absolute', left: '15%', top: 0, bottom: 0, width: 9, backgroundColor: 'rgba(0,0,0,0.28)' }} />
      <View style={{ position: 'absolute', right: 7, top: 8, bottom: 8, borderRightWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.45)' }} />
      <View style={{ position: 'absolute', top: '22%', left: '22%', right: '12%', backgroundColor: '#FFFDF6', paddingVertical: 6, paddingHorizontal: 6, transform: [{ rotate: '-1deg' }], boxShadow: '0px 3px 6px -2px rgba(0,0,0,0.4)' }}>
        <View style={{ position: 'absolute', left: 6, right: 6, top: 27, height: 1, backgroundColor: '#B9CFE8' }} />
        <T v="small" center numberOfLines={4} style={{ color: '#1F2A44', fontFamily: F.handBold, fontSize: 13.5, lineHeight: 22 }}>{nb.title}</T>
      </View>
      <View style={{ position: 'absolute', left: '22%', right: '12%', bottom: 12 }}>
        <Progress value={total ? done / total : 0} color="#FFE66D" track="rgba(255,255,255,0.25)" height={6} />
        <T v="tiny" center style={{ color: 'rgba(255,255,255,0.85)', marginTop: 3 }}>{arNum(done)} / {arNum(total)}</T>
      </View>
      {done === 0 ? (
        <View style={{ position: 'absolute', top: 8, left: '20%', borderWidth: 2, borderColor: '#FFE66D', borderRadius: 6, paddingHorizontal: 6, transform: [{ rotate: '-12deg' }] }}>
          <T v="tiny" center style={{ color: '#FFE66D', fontFamily: F.handBold }}>جديد</T>
        </View>
      ) : null}
    </Pressable>
  );
}
