// الهيدر، تابات الكشكول، وزرار "اسأل هامش".
import { router, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { arDate, arNum } from '../lib/ar';
import { haptic, sfx } from '../lib/fx';
import { currentStreak } from '../lib/progress';
import { dueCards } from '../lib/srs';
import { useStore, update } from '../store/store';
import { useTheme } from '../theme/theme';
import { F, TAB_H } from '../theme/tokens';
import { Icon, Tally } from './icons';
import { T } from './text';

export function Header() {
  const t = useTheme();
  const progress = useStore((s) => s.progress);
  const streak = currentStreak(progress);
  return (
    <View style={{ height: 64, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
      <T v="note" c="inkSoft">{arDate()}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.dark ? 'افتح نور الكشكول' : 'طفّي النور'}
          hitSlop={6}
          onPress={() => { haptic('light'); sfx('flip'); update('profile', { theme: t.dark ? 'light' : 'dark' }); }}
          style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: t.dark ? 'rgba(237,230,214,0.35)' : 'rgba(31,42,68,0.3)', borderStyle: 'dashed' }}
        >
          <Icon name={t.dark ? 'moon' : 'lamp'} size={22} />
        </Pressable>
        <View accessible accessibilityLabel={`ستريك ${streak} يوم`} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4 }}>
          {streak > 0 && streak <= 10 ? (
            <Tally n={streak} color={t.redPen} />
          ) : (
            <>
              <Icon name="flame" size={20} color={t.redPen} />
              <T v="note" c="redPen" style={{ fontFamily: F.handBold }}>{arNum(streak)}</T>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

export const TABS = [
  { path: '/', label: 'اليوم', icon: 'sun', color: 'tabToday' },
  { path: '/books', label: 'الكشاكيل', icon: 'book', color: 'tabBooks', light: true },
  { path: '/interview', label: 'إنترفيو', icon: 'quiz', color: 'tabInterview' },
  { path: '/gazette', label: 'الجريدة', icon: 'news', color: 'tabGazette' },
  { path: '/review', label: 'المراجعة', icon: 'cards', color: 'tabReview', badge: true },
  { path: '/me', label: 'أنا', icon: 'face', color: 'tabMe' },
];

export function tabFor(path) {
  if (path.startsWith('/books') || path.startsWith('/notebook') || path.startsWith('/lesson') || path.startsWith('/wiki')) return '/books';
  if (path.startsWith('/interview')) return '/interview';
  if (path.startsWith('/gazette') || path.startsWith('/share')) return '/gazette';
  if (path.startsWith('/review')) return '/review';
  if (path.startsWith('/me') || path.startsWith('/journal') || path.startsWith('/remind')) return '/me';
  if (path === '/') return '/';
  return null;
}

export function goTab(path, current) {
  if (path === current) return;
  if (router.canDismiss()) router.dismissAll();
  if (path !== '/') router.push(path);
  else if (current !== '/' && !router.canDismiss()) router.replace('/');
}

export function useKeyboardShown() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener('keyboardDidShow', () => setShown(true));
    const b = Keyboard.addListener('keyboardDidHide', () => setShown(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return shown;
}

function Tab({ tab, active, badge, onPress }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(active ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: active ? 1 : 0, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [a, active]);
  const fg = tab.light ? '#fff' : t.dark ? '#14120f' : '#1F2A44';
  return (
    <Animated.View style={{ flex: 1, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [13, 0] }) }] }}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={badge ? `${tab.label}، ${badge} كارت مستني` : tab.label}
        onPress={onPress}
        style={{ height: 64, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: t[tab.color], alignItems: 'center', paddingTop: 7, opacity: active ? 1 : 0.88, boxShadow: `0px -2px 8px -3px ${t.shadow}` }}
      >
        <Icon name={tab.icon} size={21} color={fg} />
        <T v="tiny" center style={{ fontFamily: F.handBold, color: fg, fontSize: 12, lineHeight: 20 }} numberOfLines={1}>{tab.label}</T>
        {active ? <View style={{ width: 26, height: 4, borderRadius: 4, backgroundColor: fg, opacity: 0.75 }} /> : null}
        {badge ? (
          <View style={{ position: 'absolute', top: -6, right: 4, minWidth: 22, height: 22, borderRadius: 11, backgroundColor: t.dark ? '#B3243A' : '#9E1B32', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }}>
            <T v="tiny" center style={{ color: '#fff', fontFamily: F.handBold, fontSize: 11.5, lineHeight: 18 }}>{arNum(badge)}</T>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

export function TabBar() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const cards = useStore((s) => s.cards.list);
  const keyboard = useKeyboardShown();
  const active = tabFor(path);
  const due = dueCards(cards).length;
  if (keyboard) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: TAB_H + insets.bottom + 8 }}>
      <View pointerEvents="box-none" style={{ flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 3, paddingHorizontal: 6, paddingTop: 8, height: TAB_H + 8, overflow: 'visible' }}>
        {TABS.map((tab) => (
          <Tab key={tab.path} tab={tab} active={active === tab.path} badge={tab.badge ? due : 0} onPress={() => { haptic('tap'); sfx('flip'); goTab(tab.path, path); }} />
        ))}
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: insets.bottom + 8, backgroundColor: t.paperDeep }} />
    </View>
  );
}

export function Fab() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const keyboard = useKeyboardShown();
  if (keyboard || path === '/ask' || path === '/code-review' || path === '/welcome') return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, bottom: TAB_H + insets.bottom + 12, alignItems: 'center' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="اسأل هامش"
        onPress={() => { haptic('light'); sfx('pencil'); router.push('/ask'); }}
        style={({ pressed }) => ({ width: 60, height: 60, borderRadius: 30, backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center', boxShadow: `0px 8px 16px -6px ${t.shadow}`, transform: [{ scale: pressed ? 0.94 : 1 }] })}
      >
        <Icon name="pencil" size={29} color={t.paper} />
      </Pressable>
      <View style={{ backgroundColor: t.paper, borderRadius: 20, paddingHorizontal: 8, marginTop: 3 }}>
        <T v="tiny" center style={{ fontFamily: F.hand, fontSize: 11, lineHeight: 17, color: t.ink }}>اسأل هامش</T>
      </View>
    </View>
  );
}

/** لينك "رجوع" في أول الصفحات الفرعية */
export function Back({ label, to }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      hitSlop={8}
      onPress={() => { haptic('tap'); if (router.canGoBack()) router.back(); else router.replace(to || '/'); }}
      style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6, alignSelf: 'flex-end', minHeight: 36 }}
    >
      <Icon name="arrow-r" size={18} color={t.redPen} />
      <T v="small" c="redPen">{label}</T>
    </Pressable>
  );
}
