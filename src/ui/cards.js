// الورق اللاصق، التيب، كارت الفهرسة، ورق المربعات، والمربعات المنقّطة.
import { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import Svg, { Line, Path, Polygon } from 'react-native-svg';
import { seeded } from '../lib/ar';
import { haptic } from '../lib/fx';
import { useTheme } from '../theme/theme';
import { useSize } from './sketch';
import { T } from './text';

export function Tape({ style, width = 92 }) {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', top: -13, alignSelf: 'center', width, height: 26, transform: [{ rotate: '-3.5deg' }], zIndex: 3 }, style]}>
      <Svg width={width} height={26} viewBox="0 0 92 26" preserveAspectRatio="none">
        <Polygon points="0,3 4,0 88,1 92,4 89,9 92,14 88,19 92,23 87,26 5,25 0,22 3,17 0,12 4,7" fill={t.tape} stroke={t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(120,100,60,0.14)'} strokeWidth={1} />
      </Svg>
    </View>
  );
}

/** ورقة بتـ"تتلزق" أول ما تظهر */
export function Slap({ children, delay = 0, style }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, delay, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [a, delay]);
  return (
    <Animated.View style={[{ opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }) }, { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

export function Sticky({ children, color = 'sticky', tilt = -1.5, tape, onPress, style, delay = 0, label }) {
  const t = useTheme();
  const bg = t[color] || color;
  const Wrap = onPress ? Pressable : View;
  return (
    <Slap delay={delay} style={[{ marginTop: tape ? 14 : 6, marginBottom: 16 }, style]}>
      <Wrap
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={label}
        onPress={onPress ? () => { haptic('tap'); onPress(); } : undefined}
        style={({ pressed } = {}) => ({ transform: [{ rotate: `${tilt}deg` }, { scale: pressed ? 0.98 : 1 }] })}
      >
        {tape ? <Tape /> : null}
        <View style={{ backgroundColor: bg, paddingTop: 16, paddingHorizontal: 18, paddingBottom: 18, borderRadius: 2, borderBottomLeftRadius: 22, boxShadow: `0px 9px 16px -9px ${t.shadow}` }}>
          {children}
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, bottom: 0 }}>
          <Svg width={26} height={22}>
            <Path d="M0 0 C 10 2, 22 0, 26 0 C 24 8, 25 18, 26 22 Z" fill={t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)'} />
          </Svg>
        </View>
      </Wrap>
    </Slap>
  );
}

/** كارت فهرسة: خط أحمر تحت العنوان وسطور */
export function ICard({ title, right, children, style, onPress, label }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const lines = size ? Math.floor((size.h - 49 - 8) / 32) : 0;
  const Wrap = onPress ? Pressable : View;
  return (
    <Wrap
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      onPress={onPress}
      onLayout={onLayout}
      style={[{ backgroundColor: t.paperWhite, borderRadius: 4, paddingTop: title ? 6 : 14, paddingHorizontal: 18, paddingBottom: 16, marginVertical: 10, boxShadow: `0px 8px 18px -10px ${t.shadow}` }, style]}
    >
      {size ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 47, height: 1.5, backgroundColor: t.margin }} />
          {Array.from({ length: Math.max(0, lines) }, (_, i) => (
            <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: 80 + i * 32, height: 1, backgroundColor: t.rule, opacity: 0.8 }} />
          ))}
        </View>
      ) : null}
      {title ? (
        <View style={{ height: 41, marginBottom: 10, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <T v="note" numberOfLines={1} style={{ flex: 1, fontFamily: 'Marhey_600SemiBold' }}>{title}</T>
          {right}
        </View>
      ) : null}
      {children}
    </Wrap>
  );
}

export function GridLines({ w, h, step = 16 }) {
  const t = useTheme();
  const lines = [];
  for (let x = step; x < w; x += step) lines.push(<Line key={`v${x}`} x1={x} y1={0} x2={x} y2={h} />);
  for (let y = step; y < h; y += step) lines.push(<Line key={`h${y}`} x1={0} y1={y} x2={w} y2={y} />);
  return (
    <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }} stroke={t.rule} strokeWidth={1} opacity={0.5} pointerEvents="none">
      {lines}
    </Svg>
  );
}

export function GridPaper({ children, style }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  return (
    <View onLayout={onLayout} style={[{ backgroundColor: t.paperWhite, borderRadius: 3, boxShadow: `0px 8px 18px -12px ${t.shadow}` }, style]}>
      {size && size.h < 1600 ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'hidden' }}><GridLines w={size.w} h={size.h} /></View> : null}
      {children}
    </View>
  );
}

export function Dashed({ children, color = 'redPen', style }) {
  const t = useTheme();
  return (
    <View style={[{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: t[color] || color, borderRadius: 10, padding: 14, marginVertical: 10 }, style]}>
      {children}
    </View>
  );
}

export function Empty({ emoji = '🗒️', title, children }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 24, gap: 4 }}>
      <T v="display" center style={{ fontSize: 38 }}>{emoji}</T>
      {title ? <T v="h2" center>{title}</T> : null}
      {children ? <T v="small" center>{children}</T> : null}
    </View>
  );
}

export function Progress({ value, color = 'hlYellow', track, height = 8, style }) {
  const t = useTheme();
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: track || (t.dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'), overflow: 'hidden', flexDirection: 'row-reverse' }, style]}>
      <View style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, backgroundColor: t[color] || color }} />
    </View>
  );
}

export const tiltFor = (key, range = 1.8) => seeded(key, -range, range);
