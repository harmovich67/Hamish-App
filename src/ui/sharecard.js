// "قصّ الورقة وشاركها": ورقة كشكول مقصوصة بحواف مسننة، سطور، هامش أحمر، كود على ورق مربعات وإمضاءك → صورة PNG.
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { arNum } from '../lib/ar';
import { snapshot, shareImage } from '../lib/capture';
import { onAnnounce, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { useStore } from '../store/store';
import { F } from '../theme/tokens';
import { Signature } from './extras';
import { Btn } from './sketch';
import { T } from './text';

const DESK = '#2B2622';
const PAPER = '#F7F1E3';
const INK = '#1F2A44';

function Torn({ w }) {
  const pts = [];
  const step = 13;
  for (let x = w, i = 0; x >= -step; x -= step, i += 1) pts.push(`L${Math.max(0, x)} ${i % 2 ? 4 : 13}`);
  return (
    <Svg width={w} height={16} style={{ position: 'absolute', left: 0, bottom: 0 }} pointerEvents="none">
      <Path d={`M0 16 L${w} 16 L${w} 13 ${pts.join(' ')} L0 16Z`} fill={DESK} />
    </Svg>
  );
}

export function PaperCard({ opts, width, user, sig }) {
  const [h, setH] = useState(0);
  const sheetW = width - 28;
  const lines = Math.ceil(h / 32);
  const code = opts.code ? String(opts.code).replace(/\r/g, '').split('\n').slice(0, 10) : [];
  return (
    <View collapsable={false} style={{ width, backgroundColor: DESK, padding: 14 }}>
      <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ backgroundColor: PAPER, paddingTop: 16, paddingBottom: 34, paddingRight: 60, paddingLeft: 18, overflow: 'hidden' }}>
        {Array.from({ length: lines }, (_, i) => <View key={i} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: i * 32 + 26, height: 1, backgroundColor: '#B9CFE8' }} />)}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, right: 46, width: 2, backgroundColor: '#E05A5A' }} />
        <Svg pointerEvents="none" width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', left: 10, top: 150, opacity: 0.1 }}>
          <Circle cx={50} cy={50} r={40} fill="none" stroke="#8B5E3C" strokeWidth={4.5} />
          <Circle cx={52} cy={48} r={44} fill="none" stroke="#8B5E3C" strokeWidth={1.4} strokeDasharray="60 20 40 10" />
        </Svg>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          {opts.badge ? (
            <View style={{ flexShrink: 1, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(31,42,68,0.5)', borderRadius: 999, paddingHorizontal: 12, backgroundColor: 'rgba(255,230,109,0.5)' }}>
              <T v="small" c={INK} numberOfLines={1} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 26 }}>{opts.badge}</T>
            </View>
          ) : <View />}
          <T v="h2" c={INK} numberOfLines={1} style={{ flexShrink: 0, marginLeft: 8, fontFamily: F.ruqaa, fontSize: 22, lineHeight: 34 }}>📓 هامش</T>
        </View>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
          <T v="h1" c={INK} style={{ flex: 1, fontSize: 24, lineHeight: 40 }} numberOfLines={3}>{opts.title || 'ورقة من كشكول هامش'}</T>
          {opts.score ? (
            <View style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 3, borderColor: '#C8102E', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] }}>
              <View style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: 32, borderWidth: 1, borderColor: '#C8102E' }} />
              <T v="h1" center c="#C8102E" style={{ fontSize: 22, lineHeight: 34 }}>{String(opts.score).replace(/\d/g, (d) => arNum(d))}</T>
            </View>
          ) : null}
        </View>

        {opts.verdict ? <T v="h2" c="#C8102E" style={{ fontFamily: F.handBold, fontSize: 17, lineHeight: 30, transform: [{ rotate: '-1.5deg' }] }}>{opts.verdict}</T> : null}
        {opts.body ? <T v="body" c={INK} numberOfLines={7} style={{ fontSize: 14, lineHeight: 26, marginTop: 4 }}>{opts.body}</T> : null}

        {code.length ? (
          <View style={{ backgroundColor: '#FFFDF6', marginTop: 12, padding: 10, borderRadius: 3, borderWidth: 1, borderColor: '#DCE8F5' }}>
            {code.map((ln, i) => <T key={i} v="code" ltr c={INK} numberOfLines={1} style={{ fontSize: 10.5, lineHeight: 17, textAlign: 'left' }}>{ln.slice(0, 62) || ' '}</T>)}
          </View>
        ) : null}

        {opts.note ? (
          <View style={{ alignSelf: 'flex-start', maxWidth: '82%', marginTop: 14, backgroundColor: '#FFF3A3', padding: 10, paddingBottom: 12, transform: [{ rotate: '-2deg' }], borderBottomLeftRadius: 16 }}>
            <T v="note" c={INK} numberOfLines={3} style={{ fontFamily: F.handBold, fontSize: 12.5, lineHeight: 22 }}>{opts.note}</T>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16 }}>
          <View style={{ flexShrink: 1 }}>
            <T v="small" c="#4B5670" style={{ fontFamily: F.hand, fontSize: 11, lineHeight: 18 }}>صاحبك اللي بيكتبلك في الهامش</T>
            {user ? <T v="note" c={INK} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 22 }}>كشكول {user}</T> : null}
          </View>
          {sig?.length ? <Signature strokes={sig} width={104} height={39} color={INK} /> : null}
        </View>
        <Torn w={sheetW} />
      </View>
    </View>
  );
}

export function ShareCardHost() {
  const { width } = useWindowDimensions();
  const profile = useStore((s) => s.profile);
  const [opts, setOpts] = useState(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const cw = Math.min(width - 32, 380);

  useEffect(() => onAnnounce((e) => {
    if (e.type === 'share') { sfx('tear'); haptic('light'); setOpts(e); }
  }), []);

  const grab = async () => {
    // 1080px عرض
    const pxW = 1080;
    const r = sizeRef.current;
    const h = r.h || cw * 1.3;
    return snapshot(ref, { result: 'tmpfile', pxWidth: pxW, pxHeight: Math.round((pxW * h) / (r.w || cw)) });
  };

  const share = async () => {
    setBusy(true);
    const uri = await grab();
    const ok = uri ? await shareImage(uri, opts.filename || `hamish-${Date.now()}.png`, opts.title || 'هامش') : false;
    setBusy(false);
    if (!ok) toast('مقدرتش أجهّز الصورة دلوقتي 😅 جرّب تاني', 'error');
    else if (uri && typeof document !== 'undefined') toast('اتنزّلت الصورة ✓');
  };

  return (
    <Modal visible={!!opts} transparent animationType="fade" onRequestClose={() => setOpts(null)} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(20,14,8,0.82)' }}>
        <Pressable accessibilityLabel="اقفل" onPress={() => setOpts(null)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingVertical: 50, paddingHorizontal: 16, gap: 16 }} showsVerticalScrollIndicator={false}>
          <T v="h2" center c="#F7F1E3">✂ الورقة اتقصّت وجاهزة للمشاركة</T>
          {opts ? (
            <View ref={ref} collapsable={false} onLayout={(e) => { sizeRef.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }; }}>
              <PaperCard opts={opts} width={cw} user={profile.name} sig={profile.signature} />
            </View>
          ) : null}
          <View style={{ flexDirection: 'row-reverse', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Btn title="شارك الصورة" icon="send" variant="primary" busy={busy} onPress={share} />
            <Btn title="إغلاق" onPress={() => setOpts(null)} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
