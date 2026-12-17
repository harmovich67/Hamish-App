// عناصر "مرسومة بالإيد": زرار، خط متعرج، هايلايت، ملاحظة هامش، ستيكر.
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { haptic, sfx } from '../lib/fx';
import { seeded } from '../lib/ar';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Icon } from './icons';
import { T } from './text';

/** نفس border-radius البيضاوي بتاع أزرار الويب: 255px 18px 225px 18px / 18px 225px 18px 255px */
export function sketchPath(w, h, inset = 1) {
  const W = w - inset * 2;
  const H = h - inset * 2;
  const f = Math.min(1, W / 273, W / 243, H / 243, H / 273);
  const [tlx, trx, brx, blx] = [255, 18, 225, 18].map((r) => r * f);
  const [tly, try_, bry, bly] = [18, 225, 18, 255].map((r) => r * f);
  const x = inset;
  const y = inset;
  return `M${x + tlx} ${y} L${x + W - trx} ${y} A${trx} ${try_} 0 0 1 ${x + W} ${y + try_} L${x + W} ${y + H - bry} A${brx} ${bry} 0 0 1 ${x + W - brx} ${y + H} L${x + blx} ${y + H} A${blx} ${bly} 0 0 1 ${x} ${y + H - bly} L${x} ${y + tly} A${tlx} ${tly} 0 0 1 ${x + tlx} ${y} Z`;
}

export function useSize() {
  const [size, setSize] = useState(null);
  const onLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && Math.abs(s.w - width) < 0.5 && Math.abs(s.h - height) < 0.5 ? s : { w: width, h: height }));
  };
  return [size, onLayout];
}

export function Btn({ title, icon, onPress, variant = 'plain', small, iconOnly, busy, disabled, style, label, full }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const [down, setDown] = useState(false);
  const red = variant === 'red';
  const ghost = variant === 'ghost';
  const fill = { primary: t.hlYellow, green: t.hlGreen, pink: t.hlPink, blue: t.hlBlue }[variant] || (ghost ? 'transparent' : t.paperWhite);
  const line = red ? t.redPen : t.ink;
  const h = small ? 36 : 46;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label || title}
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      hitSlop={small ? 6 : 2}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      onPress={() => { haptic('tap'); onPress?.(); }}
      style={[{ opacity: disabled ? 0.45 : 1, alignSelf: full ? 'stretch' : 'auto' }, style]}
    >
      <View
        onLayout={onLayout}
        style={{
          minHeight: h, minWidth: iconOnly ? h : undefined, paddingHorizontal: iconOnly ? 0 : small ? 14 : 20, paddingVertical: 3,
          flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8,
          transform: down ? [{ translateX: 1 }, { translateY: 2 }] : [],
        }}
      >
        {size ? (
          <Svg pointerEvents="none" width={size.w + 4} height={size.h + 4} style={{ position: 'absolute', left: 0, top: 0 }}>
            {!ghost && !down ? <Path d={sketchPath(size.w, size.h)} transform="translate(2 3)" fill={line} opacity={0.85} /> : null}
            {!ghost && fill !== t.paperWhite ? <Path d={sketchPath(size.w, size.h)} fill={t.paper} /> : null}
            <Path d={sketchPath(size.w, size.h)} fill={fill} stroke={line} strokeWidth={2} strokeDasharray={ghost ? '6 5' : undefined} />
          </Svg>
        ) : null}
        {busy ? <ActivityIndicator size="small" color={line} /> : icon ? <View><Icon name={icon} size={small ? 17 : 20} color={line} /></View> : null}
        {iconOnly ? null : (
          <T v="note" center style={{ fontFamily: F.handBold, fontSize: small ? 14.5 : 16.5, lineHeight: small ? 24 : 28, color: line, flexShrink: 1 }}>{title}</T>
        )}
      </View>
    </Pressable>
  );
}

const WAVE = 'M1 6 C 15 1, 25 9, 40 5 S 65 2, 80 6 S 105 8, 119 4';

/** خط متعرج تحت العنوان، بيترسم من اليمين */
export function Wave({ color, height = 9, delay = 150 }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 650, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a, delay]);
  return (
    <View onLayout={onLayout} style={{ height, marginHorizontal: -5 }}>
      {size ? (
        <Animated.View style={{ transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [size.w / 2, 0] }) }, { scaleX: a }] }}>
          <Svg width={size.w} height={height} viewBox="0 0 120 10" preserveAspectRatio="none">
            <Path d={WAVE} fill="none" stroke={color || t.margin} strokeWidth={2.6} strokeLinecap="round" />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function InkTitle({ children, v = 'h2', color, style, delay }) {
  const t = useTheme();
  return (
    <View style={[{ alignSelf: 'flex-end', maxWidth: '100%' }, style]}>
      <T v={v}>{children}</T>
      <View style={{ marginTop: -5, marginBottom: -4 }}>
        <Wave color={color ? t[color] || color : undefined} delay={delay} />
      </View>
    </View>
  );
}

/** ملاحظة بالقلم الأحمر في عمود الهامش (يمين) */
export function MNote({ children, top = 4 }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', right: -57, width: 48, top, transform: [{ rotate: '-6deg' }] }}>
      <T v="tiny" center c="redPen" style={{ fontFamily: F.hand, fontSize: 11, lineHeight: 16 }}>{children}</T>
    </View>
  );
}

/** ورق الهايلايتر ورا آخر ٧٢٪ من السطر */
export function Highlight({ children, color = 'hlYellow', v = 'bold', style }) {
  const t = useTheme();
  return (
    <View style={[{ alignSelf: 'flex-end', maxWidth: '100%' }, style]}>
      <View style={{ position: 'absolute', left: -4, right: -4, bottom: 4, top: '30%', backgroundColor: t[color] || color, borderRadius: 3, transform: [{ rotate: '-0.6deg' }] }} />
      <T v={v}>{children}</T>
    </View>
  );
}

export const STICKER_TONES = ['hlYellow', 'hlPink', 'hlGreen', 'hlBlue'];

export function Sticker({ label, selected, tone = 'hlYellow', onPress, emoji }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={() => { haptic('tap'); onPress?.(); }}
      hitSlop={4}
      style={{ transform: selected ? [{ rotate: `${seeded(label, -2.5, 1.5)}deg` }, { scale: 1.04 }] : [] }}
    >
      <View
        style={{
          minHeight: 38, paddingHorizontal: 14, borderRadius: 40, justifyContent: 'center',
          borderWidth: selected ? 2 : 1.5, borderStyle: selected ? 'solid' : 'dashed',
          borderColor: selected ? (t.dark ? t.ink : '#fff') : t.dark ? 'rgba(237,230,214,0.4)' : 'rgba(31,42,68,0.42)',
          backgroundColor: selected ? t[tone] : t.dark ? 'rgba(38,35,31,0.7)' : 'rgba(255,253,246,0.65)',
          boxShadow: selected ? `0px 3px 7px -2px ${t.shadow}` : undefined,
        }}
      >
        <T v="note" center style={{ fontSize: 15, lineHeight: 26 }}>{emoji ? `${emoji} ` : ''}{label}</T>
      </View>
    </Pressable>
  );
}

export function Chips({ options, value, onChange, multi, max = 99 }) {
  return (
    <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingVertical: 4 }}>
      {options.map((o, i) => {
        const on = multi ? value.includes(o.value) : value === o.value;
        return (
          <Sticker
            key={o.value}
            label={o.label}
            emoji={o.emoji}
            selected={on}
            tone={o.tone || STICKER_TONES[i % 4]}
            onPress={() => {
              sfx('pencil');
              if (!multi) onChange(o.value);
              else onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value].slice(-max));
            }}
          />
        );
      })}
    </View>
  );
}
