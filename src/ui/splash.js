// سبلاش "هامش": قلم حبر بيكتب الكلمة حرف بحرف — نفس مشهد الموقع ونفس توقيته.
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { sfx } from '../lib/fx';
import { F } from '../theme/tokens';
import data from './splash-data.json';

const SPEED = 700;
const LAG = 12;
const ANGLE = 32;
const RULES = [82.8, 108.2, 133.6, 159, 184.4, 209.8, 235.2, 260.6, 286, 311.4, 336.8, 362.2];
const OFF = { x: 350, y: -60, lift: 1, rot: -9 };
const END = 4.93;

const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, d) => clamp((t - a) / d);
const ease = {
  io3: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  io2: (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2),
  out3: (u) => 1 - Math.pow(1 - u, 3),
  in2: (u) => u * u,
  in3: (u) => u * u * u,
  sine: (u) => -(Math.cos(Math.PI * u) - 1) / 2,
  back: (u) => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2),
};

const at = (path, u) => {
  const n = path.pts.length - 1;
  const i = Math.min(n - 1, Math.floor(clamp(u) * n));
  const k = clamp(u) * n - i;
  const [a, b] = [path.pts[i], path.pts[i + 1]];
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k };
};

const rnd = (n) => {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// الجدول الزمني
const [s0, s1, s2] = data.strokes;
const fl = data.flourish;
const TAG = { r: 214, l: 32, y: 278 };
const TL = (() => {
  let t = 0.62;
  const list = [];
  const fly = (from, to, d, peak, fn = ease.io2) => { list.push({ type: 'fly', a: t, d, from, to, peak, fn }); t += d; };
  const down = (p, rot = 0) => ({ x: p.x, y: p.y, lift: 0, rot });
  fly(OFF, down(at(s0, 0)), 0.42, 0, ease.out3);
  const writeStart = t;
  const starts = [];
  data.strokes.forEach((s, i) => {
    const d = Math.max(0.2, s.len / SPEED);
    starts.push({ a: t, d });
    list.push({ type: 'write', a: t, d, i });
    t += d;
    const next = data.strokes[i + 1] || fl;
    fly(down(at(s, 1)), down(at(next, 0)), i === 0 ? 0.13 : 0.12, i === 2 ? 0.7 : 0.8);
  });
  const flStart = t;
  list.push({ type: 'flourish', a: t, d: 0.28 });
  t += 0.28;
  fly(down(at(fl, 1)), { x: TAG.r, y: TAG.y, lift: 0, rot: 0 }, 0.13, 0.7);
  const tagStart = t;
  list.push({ type: 'tag', a: t, d: 0.38 });
  t += 0.38;
  const writeEnd = t;
  fly({ x: TAG.l, y: TAG.y, lift: 0, rot: 0 }, { x: 350, y: -70, lift: 1, rot: -8 }, 0.3, 0.4, ease.in2);
  return { list, starts, writeStart, writeEnd, flStart, tagStart, crAt: writeEnd + 0.1 };
})();

function penAt(t) {
  if (t < TL.list[0].a) return null;
  let cur = TL.list[0];
  for (const s of TL.list) if (t >= s.a) cur = s;
  const u = clamp((t - cur.a) / cur.d);
  if (cur.type === 'fly') {
    const e = cur.fn(u);
    const { from, to } = cur;
    return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, lift: from.lift + (to.lift - from.lift) * e + Math.sin(Math.PI * e) * cur.peak, rot: from.rot + (to.rot - from.rot) * e };
  }
  if (cur.type === 'write') {
    const e = ease.sine(u);
    const p = at(data.strokes[cur.i], e);
    return { ...p, lift: 0, rot: Math.sin(e * 9 + cur.i * 2) * 1.6 };
  }
  if (cur.type === 'flourish') {
    const e = ease.io2(u);
    return { ...at(fl, e), lift: 0, rot: Math.sin(e * 5) * 1.5 };
  }
  const e = ease.io2(u);
  return { x: TAG.r - e * (TAG.r - TAG.l), y: TAG.y + Math.sin(e * 34) * 3.4 - 2.2 * Math.abs(Math.sin(e * 17)), lift: 0, rot: Math.sin(e * 26) * 2.2 };
}

const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

function revealPath(t) {
  let d = 'M-10 -10h0.1v0.1z';
  data.strokes.forEach((s, i) => {
    const { a, d: dur } = TL.starts[i];
    if (t < a) return;
    const tt = ease.sine(clamp((t - a) / dur));
    const len = Math.max(0, tt * s.len - LAG * (1 - tt * tt * tt));
    const last = Math.round((len / s.len) * (s.pts.length - 1));
    for (let k = 0; k <= last; k += 1) d += circle(s.pts[k][0], s.pts[k][1], s.w / 2);
  });
  return d;
}

const inkColor = (t) => {
  const k = seg(t, TL.writeStart, TL.writeEnd - TL.writeStart + 0.9);
  return `rgb(${[47, 85, 214].map((w, i) => Math.round(w + ([31, 42, 68][i] - w) * k)).join(',')})`;
};

function Pen({ pen, ink }) {
  const a = ANGLE + pen.rot;
  const l = pen.lift;
  return (
    <G>
      <G transform={`translate(${pen.x + 6 + l * 20} ${pen.y + 8 + l * 22}) rotate(${a}) scale(${1 + 0.03 * l})`} opacity={0.3 - 0.16 * l}>
        <Path d="M0 0L-6.2-22-5-29-7-62-7.6-66V-158Q-7.6-164 0-164 7.6-164 7.6-158V-66L7-62 5-29 6.2-22Z" fill="#000" />
      </G>
      <G transform={`translate(${pen.x + l * 15} ${pen.y - l * 20}) rotate(${a}) scale(${1 + 0.07 * l})`}>
        <Path d="M0 0C-2.4-5-5.4-12.5-6.2-22L-5-29H5L6.2-22C5.4-12.5 2.4-5 0 0Z" fill="url(#gold)" stroke="#8a6a12" strokeWidth={0.35} />
        <Path d="M0-.8V-18" stroke="#4a3a0c" strokeWidth={0.55} strokeLinecap="round" />
        <Circle cx={0} cy={-19.2} r={1.45} fill="#3b2d0a" />
        <Path d="M-4.2-26H4.2" stroke="#8a6a12" strokeWidth={0.4} />
        <Path d="M-5.2-29L-7-62H7L5.2-29Z" fill="url(#grip)" />
        <Rect x={-7.7} y={-66.4} width={15.4} height={4.6} rx={1} fill="url(#gold)" />
        <Path d="M-7.4-66H7.4V-152H-7.4Z" fill="url(#barrel)" />
        <Rect x={-4.7} y={-150} width={2.4} height={80} rx={1.2} fill="#fff" opacity={0.27} />
        <Path d="M-7.4-152H7.4V-158Q7.4-164 0-164-7.4-164-7.4-158Z" fill="url(#barrel)" />
        <Rect x={-7.9} y={-155.4} width={15.8} height={3.4} rx={0.8} fill="url(#gold)" />
        <Path d="M5.2-150H8.8Q9.7-150 9.7-149V-118Q9.7-116 8.4-116H5.2Z" fill="url(#gold)" />
        <Circle cx={0} cy={0} r={1.25} fill={ink} />
      </G>
    </G>
  );
}

const Grad = ({ id, stops }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
    {stops.map(([o, c]) => <Stop key={o} offset={o} stopColor={c} />)}
  </LinearGradient>
);

function Credit({ t, u }) {
  if (t < TL.crAt) return null;
  const p = seg(t, TL.crAt, 0.7);
  const frame = Math.floor(p * 0.7 * 24) + 1000;
  let I = p >= 1 ? 0 : Math.pow(1 - p, 1.6) + (p > 0.55 && p < 0.64 ? 0.4 : 0);
  const hic = seg(t, TL.crAt + 0.75, 0.12);
  if (hic > 0 && hic < 1) I = 0.6 * (1 - hic);
  const appear = p < 0.1 ? (rnd(frame) < 0.55 ? 1 : 0) : p < 0.3 ? (rnd(frame + 5) < 0.8 ? 1 : 0.15) : 1;
  const r = (k) => rnd(frame * 31 + k * 7919);
  const layer = (color, dx, dy, opacity = 1) => (
    <Text allowFontScaling={false} style={{ position: 'absolute', left: (123 - 90 + dx) * u, width: 180 * u, top: (309.6 - 17 + dy) * u, textAlign: 'center', fontFamily: F.handBold, fontSize: 13.5 * u, lineHeight: 26 * u, color, opacity }}>
      {'\u200F'}من إبداع سعيد محمود
    </Text>
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: 300 * u, height: 410 * u, opacity: appear }}>
      {layer('#ff2e63', -1.4 - (r(1) - 0.5) * 11 * I, (r(2) - 0.5) * 2 * I, 0.75)}
      {layer('#08d9d6', 1.4 + (r(3) - 0.5) * 11 * I, (r(4) - 0.5) * 2 * I, 0.75)}
      {layer('#1F2A44', 0, 0, r(5) < 0.25 * I ? 0.1 : 1)}
      {Array.from({ length: 5 }, (_, i) => (I > 0.08 && r(30 + i) < 0.55 * I ? (
        <View key={i} style={{ position: 'absolute', left: (50 + r(60 + i) * 150) * u, top: (297 + r(70 + i) * 18) * u, width: (5 + r(40 + i) * 30 * I) * u, height: (1.4 + r(50 + i) * 4) * u, backgroundColor: ['#08d9d6', '#ff2e63', '#1F2A44'][i % 3] }} />
      ) : null))}
      <View style={{ position: 'absolute', left: 14 * u, top: 305 * u, width: 24 * u, height: 1.3 * u, backgroundColor: '#1F2A44' }} />
      <View style={{ position: 'absolute', left: 208 * u, top: 305 * u, width: 24 * u, height: 1.3 * u, backgroundColor: '#1F2A44' }} />
    </View>
  );
}

export function Splash({ onDone }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [t, setT] = useState(0);
  const speed = useRef(1);
  const fade = useRef(new Animated.Value(1)).current;
  const done = useRef(false);
  const W = Math.min(width * 0.78, 400, height * 0.7 * 0.7317);
  const H = (W * 410) / 300;
  const u = W / 300;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(onDone);
  };

  useEffect(() => {
    let raf;
    let timer;
    let clock = 0;
    let last = null;
    let cancelled = false;
    const fired = {};
    const once = (k, when, fn) => { if (!fired[k] && clock >= when) { fired[k] = true; fn(); } };
    const tick = (now) => {
      if (last !== null) clock += (Math.min(now - last, 64) / 1000) * speed.current;
      last = now;
      setT(clock);
      once('flip', 0.36, () => sfx('flip'));
      once('scratch', TL.writeStart, () => sfx('scratch'));
      once('glitch', TL.crAt, () => sfx('glitch'));
      once('end', 4.58, finish);
      if (clock < END && !done.current) raf = requestAnimationFrame(tick);
    };
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        setT(TL.crAt + 1.2);
        timer = setTimeout(finish, 1000);
      } else raf = requestAnimationFrame(tick);
    });
    // أمان: السبلاش عمره ما يفضل مغطي التطبيق
    const failsafe = setTimeout(finish, 12000);
    return () => { cancelled = true; cancelAnimationFrame(raf); clearTimeout(timer); clearTimeout(failsafe); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const lamp = t < 0.08 ? (t / 0.08) * 0.6 : t < 0.14 ? 0.15 : t < 0.24 ? 0.85 : t < 0.29 ? 0.5 : clamp(0.5 + (t - 0.29) * 2.5);
  const bk = seg(t, 0.05, 0.5);
  const bke = ease.back(bk);
  const cv = ease.io3(seg(t, 0.36, 0.58));
  const zoom = ease.in3(seg(t, 4.28, 0.5));
  const shake = t > TL.crAt && t < TL.crAt + 0.21 && rnd(Math.floor(t * 24) + 9) < 0.7 ? (rnd(Math.floor(t * 24) + 4) - 0.5) * 7 : 0;
  const ink = inkColor(t);
  const reveal = useMemo(() => revealPath(t), [t]);
  const pen = penAt(t);
  const flp = ease.io2(seg(t, TL.flStart, 0.28));
  const tag = ease.io2(seg(t, TL.tagStart, 0.38));
  const inkFade = 1 - seg(t, 4.36, 0.3);
  const flLast = Math.round(flp * (fl.pts.length - 1));
  const flD = flp > 0 ? fl.pts.slice(0, flLast + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') : null;

  return (
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width, height: '100%', opacity: fade, zIndex: 200, backgroundColor: '#1b1511' }}>
      <Pressable accessible={false} onPress={() => { speed.current = 5; }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Svg style={{ position: 'absolute', left: 0, top: 0 }} width={width} height={height}>
          <Defs>
            <RadialGradient id="desk" cx={width * 0.5} cy={height * 0.3} rx={width * 0.7} ry={height * 0.6} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#4a3a2c" />
              <Stop offset="1" stopColor="#1b1511" />
            </RadialGradient>
            <RadialGradient id="lamp" cx={width * 0.5} cy={height * 0.18} rx={width * 0.62} ry={height * 0.34} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#ffd282" stopOpacity="0.38" />
              <Stop offset="1" stopColor="#ffd282" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#desk)" />
          <Rect width={width} height={height} fill="url(#lamp)" opacity={lamp} />
        </Svg>

        <View style={{ width: W, height: H, opacity: clamp(bk * 2), transform: [{ translateX: shake }, { translateY: 60 * (1 - bke) }, { rotate: `${-7 * (1 - bke)}deg` }, { scale: (0.92 + 0.08 * bke) * (1 + 2.6 * zoom) }] }}>
          <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: '#F7F1E3', borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 10, borderBottomRightRadius: 10, boxShadow: '3px 4px 0px -1px #EAE0C8, 6px 8px 0px -2px #DDD1B4, 0px 30px 60px -20px rgba(0,0,0,0.8)' }}>
            <Svg width={W} height={H} viewBox="0 0 300 410">
              {RULES.map((y, i) => {
                const p = ease.out3(seg(t, 0.8 + i * 0.025, 0.28));
                return p ? <Line key={y} x1={300} y1={y} x2={300 - 300 * p} y2={y} stroke="#B9CFE8" strokeWidth={1.15} /> : null;
              })}
              <Line x1={246} y1={0} x2={246} y2={410 * ease.io2(seg(t, 0.72, 0.3))} stroke="#E05A5A" strokeWidth={1.8} />
              <Line x1={251} y1={0} x2={251} y2={410 * ease.io2(seg(t, 0.77, 0.3))} stroke="#E05A5A" strokeWidth={0.8} opacity={0.55} />
            </Svg>
          </View>

          {t < 1.02 ? (
            <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: '#2F4858', borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 12, borderBottomRightRadius: 12, alignItems: 'center', justifyContent: 'center', opacity: 1 - seg(t, 0.9, 0.12), backfaceVisibility: 'hidden', transformOrigin: 'right center', transform: [{ perspective: 1400 }, { rotateY: `${165 * cv}deg` }] }}>
              <View style={{ position: 'absolute', top: 0, bottom: 0, left: '16%', width: 10, backgroundColor: '#1b2d38' }} />
              <View style={{ backgroundColor: '#FFFDF6', paddingVertical: 8, paddingHorizontal: 26, borderRadius: 4, transform: [{ rotate: '-2deg' }] }}>
                <Text allowFontScaling={false} style={{ fontFamily: F.ruqaa, fontSize: 34, lineHeight: 54, color: '#1F2A44' }}>هامش</Text>
              </View>
            </View>
          ) : null}

          <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: inkFade }}>
            <View style={{ position: 'absolute', left: (TAG.l - 6) * u, width: (TAG.r - TAG.l + 12) * u, top: (283.2 - 17) * u, height: 28 * u, flexDirection: 'row', justifyContent: 'flex-end' }}>
              <View style={{ width: `${tag * 100}%`, overflow: 'hidden' }}>
                <Text allowFontScaling={false} numberOfLines={1} style={{ position: 'absolute', right: 0, width: (TAG.r - TAG.l + 12) * u, textAlign: 'center', fontFamily: F.handBold, fontSize: 12.4 * u, lineHeight: 26 * u, color: '#4B5670' }}>
                  {'\u200F'}صاحبك اللي بيكتبلك في الهامش
                </Text>
              </View>
            </View>
            <Credit t={t} u={u} />
            <Svg style={{ position: 'absolute', left: -60 * u, top: -200 * u }} width={460 * u} height={640 * u} viewBox="-60 -200 460 640">
              <Defs>
                <ClipPath id="reveal"><Path d={reveal} /></ClipPath>
                <Grad id="gold" stops={[['0', '#FBEBAA'], ['0.45', '#D9A82B'], ['1', '#8E6A12']]} />
                <Grad id="grip" stops={[['0', '#0b1020'], ['0.4', '#2d3868'], ['1', '#0b1020']]} />
                <Grad id="barrel" stops={[['0', '#0c1430'], ['0.38', '#27397f'], ['0.52', '#3b54ab'], ['0.78', '#16225a'], ['1', '#0a1030']]} />
              </Defs>
              <G clipPath="url(#reveal)">
                <G transform={data.matrix}>
                  {data.glyphs.map((g) => <Path key={g.t} d={g.d} transform={g.t} fill={ink} />)}
                </G>
              </G>
              {flD ? <Path d={flD} fill="none" stroke={ink} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" /> : null}
              {pen && t < TL.writeEnd + 0.3 ? <Pen pen={pen} ink={ink} /> : null}
              <Ellipse cx={-50} cy={-190} rx={0.1} ry={0.1} fill="none" />
            </Svg>
          </View>
        </View>

        <Pressable accessibilityRole="button" accessibilityLabel="تخطّي المقدمة" onPress={finish} hitSlop={10} style={{ position: 'absolute', bottom: insets.bottom + 28, paddingVertical: 8, paddingHorizontal: 18, borderRadius: 40, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.35)' }}>
          <Text style={{ fontFamily: F.hand, fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>{'\u200F'}تخطّي ←</Text>
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}
