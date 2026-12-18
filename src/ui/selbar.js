// شريط التحديد (زي الموقع): اسأل هامش · ظلّل بالألوان · نسخ · كارت · وسّع · ✕ — بيظهر تحت لما تحدد نص في أي فقرة.
import * as Clipboard from 'expo-clipboard';
import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askNewCard, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { clearSel, getSel, useSel } from '../lib/selbus';
import { addHighlight, HL_COLORS, HL_NAMES, removeHighlight } from '../lib/highlights';
import { openTerm } from '../lib/termbus';
import { termIdFor } from '../lib/wiki';
import { useTheme } from '../theme/theme';
import { F, TAB_H } from '../theme/tokens';
import { Icon } from './icons';
import { useKeyboardShown } from './nav';
import { T } from './text';

function Action({ icon, label, onPress, primary, danger }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={() => { haptic('tap'); onPress(); }}
      style={({ pressed }) => ({
        minHeight: 40, paddingHorizontal: icon ? 10 : 12, borderRadius: 20, flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
        backgroundColor: primary ? t.hlYellow : 'transparent', borderWidth: 1.5, borderStyle: primary ? 'solid' : 'dashed',
        borderColor: danger ? t.redPen : t.ink, opacity: pressed ? 0.7 : 1,
      })}
    >
      {icon ? <Icon name={icon} size={17} color={danger ? t.redPen : t.ink} /> : null}
      {label ? <T v="small" center c={danger ? 'redPen' : 'ink'} style={{ fontFamily: F.handBold, fontSize: 14.5, lineHeight: 22 }}>{label}</T> : null}
    </Pressable>
  );
}

export function SelectionHost() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const keyboard = useKeyboardShown();
  const active = useSel((s) => s.id !== null);
  const text = useSel((s) => s.text);
  const canExpand = useSel((s) => s.canExpand);
  const hlId = useSel((s) => s.hlId);
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => { clearSel(); }, [path]);
  useEffect(() => {
    Animated.spring(slide, { toValue: active ? 1 : 0, friction: 8, tension: 90, useNativeDriver: true }).start();
  }, [active, slide]);
  if (!active) return null;

  const words = text.split(/\s+/).filter(Boolean).length;
  const done = () => clearSel();
  const copy = async () => {
    const value = getSel().text;
    try { await Clipboard.setStringAsync(value); toast('اتنسخ ✓'); sfx('pencil'); } catch { toast('مقدرتش أنسخ', 'error'); }
    done();
  };
  const ask = () => {
    const value = getSel().text;
    done();
    const params = { sel: value, t: String(Date.now()) };
    if (path === '/ask') router.setParams(params);
    else router.push({ pathname: '/ask', params });
  };
  const paint = (color) => {
    const cur = getSel();
    if (!cur.key) return;
    addHighlight({ key: cur.key, from: cur.from, to: cur.to, color, text: cur.text, path: cur.path || path });
    haptic('success');
    sfx('pencil');
    toast('اتظلل ✓ — هتلاقيه في الموسوعة ← تظليلاتي');
    done();
  };
  const unpaint = () => {
    const cur = getSel();
    if (cur.key && cur.hlId) removeHighlight(cur.key, cur.hlId);
    haptic('tap');
    done();
  };
  const termId = termIdFor(text);
  const card = () => {
    const value = getSel().text;
    done();
    askNewCard({ front: '', back: value, rawText: value });
  };

  const bottom = keyboard ? insets.bottom + 12 : TAB_H + insets.bottom + 18;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 12, right: 12, bottom, zIndex: 50, opacity: slide, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}
    >
      <View
        accessibilityLiveRegion="polite"
        style={{ backgroundColor: t.paperWhite, borderWidth: 2, borderColor: t.ink, borderRadius: 16, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, boxShadow: `3px 4px 0px ${t.dark ? '#000' : t.ink}, 0px 14px 24px -12px ${t.shadow}` }}
      >
        <T v="tiny" c="inkSoft" numberOfLines={2} style={{ fontSize: 13, lineHeight: 20 }} accessibilityLabel={`المحدد: ${text}`}>
          {`«${text.length > 140 ? `${text.slice(0, 140)}…` : text}»`}
        </T>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
          <T v="tiny" c="pencil" style={{ flex: 1, fontSize: 11.5, lineHeight: 18 }}>{`${words} كلمة — اضغط على كلمة عشان تضيّق أو توسّع التحديد`}</T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إلغاء التحديد"
            hitSlop={8}
            onPress={() => { haptic('tap'); done(); }}
            style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: t.redPen, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="close" size={15} color={t.redPen} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingTop: 6 }}>
          <T v="tiny" style={{ fontFamily: F.handBold, fontSize: 14 }}>🖍 ظلّل:</T>
          {HL_COLORS.map((c) => (
            <Pressable key={c} accessibilityRole="button" accessibilityLabel={`ظلّل ${HL_NAMES[c]}`} hitSlop={6} onPress={() => paint(c)}
              style={({ pressed }) => ({ width: 32, height: 32, borderRadius: 16, backgroundColor: t[c], borderWidth: 1.5, borderColor: t.ink, opacity: pressed ? 0.6 : 1 })} />
          ))}
          {hlId ? <Action label="شيل التظليل" onPress={unpaint} danger /> : null}
        </View>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, paddingTop: 6, alignItems: 'center' }}>
          <Action icon="send" label="اسأل هامش" onPress={ask} primary />
          {termId ? <Action label="📚 معناها" onPress={() => { done(); openTerm(termId); }} /> : null}
          <Action icon="copy" label="انسخ" onPress={copy} />
          <Action icon="cards" label="كارت" onPress={card} />
          {canExpand ? <Action label="وسّع" onPress={() => getSel().expand?.()} /> : null}
        </View>
      </View>
    </Animated.View>
  );
}
