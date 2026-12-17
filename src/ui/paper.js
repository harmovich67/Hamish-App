// ورقة الكشكول: سطور، هامش أحمر، سلك، بقعة قهوة، وشريط تقدم القراءة.
import { useIsFocused } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Image, Keyboard, KeyboardAvoidingView, Platform, RefreshControl, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { seeded } from '../lib/ar';
import { sfx } from '../lib/fx';
import { useTheme } from '../theme/theme';
import { LINE, MARGIN_X, PAD_END, PAD_START, TAB_H } from '../theme/tokens';
import { Header } from './nav';

const GRAIN = { light: require('../../assets/images/grain.png'), dark: require('../../assets/images/grain-dark.png') };

export function Spiral({ width }) {
  const t = useTheme();
  const n = Math.ceil(width / 30) + 1;
  const offset = (width - n * 30) / 2;
  return (
    <View pointerEvents="none" style={{ height: 32, borderBottomWidth: 1, borderColor: t.dark ? '#3a3732' : '#cfc4a8', borderStyle: 'dashed' }}>
      <Svg width={width} height={32}>
        <Defs>
          <LinearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#6d6d6d" />
            <Stop offset="0.35" stopColor="#e9e9e9" />
            <Stop offset="0.65" stopColor="#bdbdbd" />
            <Stop offset="1" stopColor="#555" />
          </LinearGradient>
        </Defs>
        {Array.from({ length: n }, (_, i) => {
          const x = offset + i * 30;
          return [
            <Ellipse key={`h${i}`} cx={x + 15} cy={27} rx={4.2} ry={3.6} fill="#221c18" opacity={0.85} />,
            <Path key={`r${i}`} d={`M${x + 12.5} 27 C ${x + 11} 16, ${x + 12} 5, ${x + 15} 1 C ${x + 18} 5, ${x + 19} 16, ${x + 17.5} 27`} fill="none" stroke="url(#metal)" strokeWidth={3} strokeLinecap="round" />,
          ];
        })}
      </Svg>
    </View>
  );
}

function CoffeeRing({ seed }) {
  const t = useTheme();
  const left = seeded(`${seed}x`, -40, 120);
  const top = seeded(`${seed}y`, 40, 420);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left, top, opacity: t.dark ? 0.12 : 0.09 }}>
      <Svg width={150} height={150} viewBox="0 0 150 150">
        <Circle cx={75} cy={75} r={62} fill="none" stroke={t.coffee} strokeWidth={5} />
        <Circle cx={77} cy={73} r={66} fill="none" stroke={t.coffee} strokeWidth={1.5} strokeDasharray="140 40 90 30" />
        <Circle cx={74} cy={76} r={57} fill="none" stroke={t.coffee} strokeWidth={1} strokeDasharray="60 120 100 50" />
        <Circle cx={122} cy={128} r={5} fill={t.coffee} />
      </Svg>
    </View>
  );
}

/** السطور بتتحرك مع السكرول (بس بعدد الشاشة، مهما الصفحة طالت) */
function Ruled({ scrollY, height }) {
  const t = useTheme();
  const count = Math.ceil(height / LINE) + 2;
  const translateY = Animated.multiply(Animated.modulo(scrollY, LINE), -1);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, transform: [{ translateY }] }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * LINE + LINE - 6, height: 1, backgroundColor: t.rule, opacity: 0.9 }} />
      ))}
    </Animated.View>
  );
}

function TopFade({ width }) {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0 }}>
      <Svg width={width} height={100}>
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.paper} stopOpacity="1" />
            <Stop offset="0.6" stopColor={t.paper} stopOpacity="0.92" />
            <Stop offset="1" stopColor={t.paper} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={100} fill="url(#fade)" />
      </Svg>
    </View>
  );
}

export function PaperBg({ children, grain = true }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      {grain ? <Image source={t.dark ? GRAIN.dark : GRAIN.light} resizeMode="repeat" style={{ position: 'absolute', width: '100%', height: '100%' }} /> : null}
      {children}
    </View>
  );
}

export function MarginLines() {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, right: MARGIN_X - 4, width: 6 }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 4, width: 2, backgroundColor: t.margin }} />
      <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 1, backgroundColor: t.margin, opacity: 0.5 }} />
    </View>
  );
}

export function Page({ children, seed = 'page', header = true, onRefresh, tabs = true, scrollRef, footer, scrollEnabled = true }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const scrollY = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const sizes = useRef({ content: 1, view: 1 });
  const [refreshing, setRefreshing] = useState(false);
  const focused = useIsFocused();

  const refresh = onRefresh
    ? async () => {
        setRefreshing(true);
        sfx('tear');
        try { await onRefresh(); } finally { setRefreshing(false); }
      }
    : undefined;

  return (
    <PaperBg>
      <View style={{ height: insets.top }} />
      <Spiral width={width} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: insets.top, right: 0, width, height: 3, zIndex: 5, transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [width, 0], extrapolate: 'clamp' }) }] }}>
        <Svg width={width} height={3}>
          <Defs>
            <LinearGradient id="prog" x1="1" y1="0" x2="0" y2="0">
              <Stop offset="0" stopColor="#E05A5A" />
              <Stop offset="1" stopColor="#FFE66D" />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={3} fill="url(#prog)" />
        </Svg>
      </Animated.View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <Ruled scrollY={scrollY} height={height} />
          <MarginLines />
          <Animated.ScrollView
            ref={scrollRef}
            scrollEnabled={scrollEnabled}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            scrollEventThrottle={16}
            onScrollBeginDrag={Platform.OS === 'web' ? undefined : () => Keyboard.isVisible?.() && Keyboard.dismiss()}
            onContentSizeChange={(_, h) => { sizes.current.content = h; }}
            onLayout={(e) => { sizes.current.view = e.nativeEvent.layout.height; }}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
              useNativeDriver: true,
              listener: (e) => {
                const max = sizes.current.content - sizes.current.view;
                progress.setValue(max > 40 ? Math.max(0, Math.min(1, e.nativeEvent.contentOffset.y / max)) : 0);
              },
            })}
            refreshControl={refresh && focused ? <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[t.redPen]} progressBackgroundColor={t.paperWhite} tintColor={t.redPen} /> : undefined}
            contentContainerStyle={{ paddingBottom: (tabs ? TAB_H + insets.bottom + 104 : insets.bottom + 40) }}
          >
            <TopFade width={width} />
            <CoffeeRing seed={seed} />
            <View style={{ paddingRight: PAD_START, paddingLeft: PAD_END }}>
              {header ? <Header /> : null}
              {children}
            </View>
          </Animated.ScrollView>
        </View>
        {footer}
      </KeyboardAvoidingView>
    </PaperBg>
  );
}
