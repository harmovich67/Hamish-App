// "قصّ الورقة وشاركها": ورقة كشكول مقصوصة بحواف مسننة، سطور، هامش أحمر، كود على ورق مربعات وإمضاءك → صورة PNG.
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { arNum } from '../lib/ar';
import { saveToGallery, shareImage, snapshot } from '../lib/capture';
import { onAnnounce, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { useStore } from '../store/store';
import { F } from '../theme/tokens';
import { Signature } from './extras';
import { Btn, Sticker } from './sketch';
import { T } from './text';

export const PALS = {
  day: { desk: '#2B2622', paper: '#F7F1E3', ink: '#1F2A44', blue: '#2B5FA5', rule: '#B9CFE8', margin: '#E05A5A', code: '#FFFDF6', codeLine: '#DCE8F5', soft: '#4B5670', stamp: '#C8102E', tape: 'rgba(255,214,90,0.78)', badgeBg: 'rgba(255,230,109,0.5)', badgeLine: 'rgba(31,42,68,0.5)', ring: '#8B5E3C' },
  night: { desk: '#0E0C0A', paper: '#1D2338', ink: '#EDE6D3', blue: '#8FB8FF', rule: '#2E3A5C', margin: '#C8566B', code: '#141829', codeLine: '#2E3A5C', soft: '#9AA6C8', stamp: '#FF6B81', tape: 'rgba(255,196,80,0.6)', badgeBg: 'rgba(255,200,87,0.16)', badgeLine: 'rgba(237,230,211,0.5)', ring: '#C9A27A' },
};
const STICKY = '#FFF3A3';
const STICKY_INK = '#1F2A44';

function Torn({ w, color }) {
  const pts = [];
  const step = 13;
  for (let x = w, i = 0; x >= -step; x -= step, i += 1) pts.push(`L${Math.max(0, x)} ${i % 2 ? 4 : 13}`);
  return (
    <Svg width={w} height={16} style={{ position: 'absolute', left: 0, bottom: 0 }} pointerEvents="none">
      <Path d={`M0 16 L${w} 16 L${w} 13 ${pts.join(' ')} L0 16Z`} fill={color} />
    </Svg>
  );
}

export function PaperCard({ opts, width, user, sig, pal = PALS.day }) {
  const INK = pal.ink;
  const [h, setH] = useState(0);
  const sheetW = width - 28;
  const lines = Math.ceil(h / 32);
  const code = opts.code ? String(opts.code).replace(/\r/g, '').split('\n').slice(0, 10) : [];
  return (
    <View collapsable={false} style={{ width, backgroundColor: pal.desk, padding: 14 }}>
      <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ backgroundColor: pal.paper, paddingTop: 16, paddingBottom: 34, paddingRight: 60, paddingLeft: 18, overflow: 'hidden' }}>
        {Array.from({ length: lines }, (_, i) => <View key={i} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: i * 32 + 26, height: 1, backgroundColor: pal.rule }} />)}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, right: 46, width: 2, backgroundColor: pal.margin }} />
        <Svg pointerEvents="none" width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', left: 10, top: 150, opacity: 0.1 }}>
          <Circle cx={50} cy={50} r={40} fill="none" stroke={pal.ring} strokeWidth={4.5} />
          <Circle cx={52} cy={48} r={44} fill="none" stroke={pal.ring} strokeWidth={1.4} strokeDasharray="60 20 40 10" />
        </Svg>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          {opts.badge ? (
            <View style={{ flexShrink: 1, borderWidth: 1.5, borderStyle: 'dashed', borderColor: pal.badgeLine, borderRadius: 999, paddingHorizontal: 12, backgroundColor: pal.badgeBg }}>
              <T v="small" c={INK} numberOfLines={1} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 26 }}>{opts.badge}</T>
            </View>
          ) : <View />}
          <T v="h2" c={INK} numberOfLines={1} style={{ flexShrink: 0, marginLeft: 8, fontFamily: F.ruqaa, fontSize: 22, lineHeight: 34 }}>📓 هامش</T>
        </View>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
          <T v="h1" c={INK} style={{ flex: 1, fontSize: 24, lineHeight: 40 }} numberOfLines={3}>{opts.title || 'ورقة من كشكول هامش'}</T>
          {opts.score ? (
            <View style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 3, borderColor: pal.stamp, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] }}>
              <View style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: 32, borderWidth: 1, borderColor: pal.stamp }} />
              <T v="h1" center c={pal.stamp} style={{ fontSize: 22, lineHeight: 34 }}>{String(opts.score).replace(/\d/g, (d) => arNum(d))}</T>
            </View>
          ) : null}
        </View>

        {opts.verdict ? <T v="h2" c={pal.stamp} style={{ fontFamily: F.handBold, fontSize: 17, lineHeight: 30, transform: [{ rotate: '-1.5deg' }] }}>{opts.verdict}</T> : null}
        {opts.body ? <T v="body" c={INK} numberOfLines={7} style={{ fontSize: 14, lineHeight: 26, marginTop: 4 }}>{opts.body}</T> : null}

        {code.length ? (
          <View style={{ backgroundColor: pal.code, marginTop: 12, padding: 10, borderRadius: 3, borderWidth: 1, borderColor: pal.codeLine }}>
            {code.map((ln, i) => <T key={i} v="code" ltr c={INK} numberOfLines={1} style={{ fontSize: 10.5, lineHeight: 17, textAlign: 'left' }}>{ln.slice(0, 62) || ' '}</T>)}
          </View>
        ) : null}

        {opts.note ? (
          <View style={{ alignSelf: 'flex-start', maxWidth: '82%', marginTop: 14, backgroundColor: STICKY, padding: 10, paddingBottom: 12, transform: [{ rotate: '-2deg' }], borderBottomLeftRadius: 16 }}>
            <T v="note" c={STICKY_INK} numberOfLines={3} style={{ fontFamily: F.handBold, fontSize: 12.5, lineHeight: 22 }}>{opts.note}</T>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16 }}>
          <View style={{ flexShrink: 1 }}>
            <T v="small" c={pal.soft} style={{ fontFamily: F.hand, fontSize: 11, lineHeight: 18 }}>صاحبك اللي بيكتبلك في الهامش</T>
            {user ? <T v="note" c={INK} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 22 }}>كشكول {user}</T> : null}
          </View>
          {sig?.length ? <Signature strokes={sig} width={104} height={39} color={INK} /> : null}
        </View>
        <Torn w={sheetW} color={pal.desk} />
      </View>
    </View>
  );
}

/** كارت فهرسة: وش (س) وضهر (ج) بشريط لاصق وخط أحمر — مخصوص للكروت */
export function IndexCard({ opts, width, user, sig, pal = PALS.day }) {
  const [h, setH] = useState(0);
  const front = opts.front || opts.title || 'كارت من كشكول هامش';
  const back = opts.back || opts.body || '';
  const code = opts.code ? String(opts.code).replace(/\r/g, '').split('\n').slice(0, 9) : [];
  const lines = Math.max(0, Math.ceil((h - 70) / 30));
  const Round = ({ ch, color }) => (
    <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 2.5, borderColor: color, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: ch === 'س' ? '-8deg' : '6deg' }] }}>
      <T v="h2" center c={color} style={{ fontFamily: F.ruqaa, fontSize: 22, lineHeight: 36, includeFontPadding: false }}>{ch}</T>
    </View>
  );
  return (
    <View collapsable={false} style={{ width, backgroundColor: pal.desk, paddingHorizontal: 22, paddingTop: 34, paddingBottom: 26 }}>
      <View style={{ transform: [{ rotate: '-1.3deg' }] }}>
        <View pointerEvents="none" style={{ position: 'absolute', top: -15, left: '50%', marginLeft: -46, width: 92, height: 28, backgroundColor: pal.tape, transform: [{ rotate: '3deg' }], zIndex: 5 }} />
        <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ backgroundColor: pal.paper, borderRadius: 6, overflow: 'hidden', paddingBottom: 18, boxShadow: '0px 12px 24px -8px rgba(0,0,0,0.65)' }}>
          {Array.from({ length: lines }, (_, i) => <View key={i} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 70 + i * 30, height: 1, backgroundColor: pal.rule }} />)}
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingTop: 20, paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: 2.5, borderBottomColor: pal.margin }}>
            {opts.badge ? (
              <View style={{ flexShrink: 1, borderWidth: 1.5, borderStyle: 'dashed', borderColor: pal.badgeLine, borderRadius: 999, paddingHorizontal: 12, backgroundColor: pal.badgeBg }}>
                <T v="small" c={pal.ink} numberOfLines={1} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 26 }}>{opts.badge}</T>
              </View>
            ) : <View />}
            <T v="h2" c={pal.ink} numberOfLines={1} style={{ flexShrink: 0, marginLeft: 8, fontFamily: F.ruqaa, fontSize: 22, lineHeight: 34 }}>📓 هامش</T>
          </View>

          <View style={{ flexDirection: 'row-reverse', gap: 12, paddingHorizontal: 16, paddingTop: 16, alignItems: 'flex-start' }}>
            <Round ch="س" color={pal.stamp} />
            <T v="bold" c={pal.ink} style={{ flex: 1, fontSize: 21, lineHeight: 36 }} numberOfLines={7}>{front}</T>
          </View>

          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginHorizontal: 16, marginVertical: 16 }}>
            <T v="small" c={pal.soft} style={{ fontSize: 15, lineHeight: 24 }}>✂</T>
            <View style={{ flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: pal.soft }} />
            <T v="small" c={pal.soft} style={{ fontFamily: F.hand, fontSize: 12.5, lineHeight: 22 }}>اقلب الكارت</T>
          </View>

          <View style={{ flexDirection: 'row-reverse', gap: 12, paddingHorizontal: 16, alignItems: 'flex-start' }}>
            <Round ch="ج" color={pal.blue} />
            <View style={{ flex: 1 }}>
              {back ? <T v="body" c={pal.blue} style={{ fontFamily: F.hand, fontSize: 17, lineHeight: 30 }} numberOfLines={11}>{back}</T> : null}
              {code.length ? (
                <View style={{ backgroundColor: pal.code, marginTop: 8, padding: 10, borderRadius: 3, borderWidth: 1, borderColor: pal.codeLine }}>
                  {code.map((ln, i) => <T key={i} v="code" ltr c={pal.ink} numberOfLines={1} style={{ fontSize: 10.5, lineHeight: 17, textAlign: 'left' }}>{ln.slice(0, 58) || ' '}</T>)}
                </View>
              ) : null}
            </View>
          </View>

          <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 18 }}>
            <View style={{ flexShrink: 1 }}>
              <T v="small" c={pal.soft} style={{ fontFamily: F.hand, fontSize: 11, lineHeight: 18 }}>كارت مراجعة من كشكول</T>
              {user ? <T v="note" c={pal.ink} style={{ fontFamily: F.handBold, fontSize: 13, lineHeight: 22 }}>{user}</T> : null}
            </View>
            {sig?.length ? <Signature strokes={sig} width={104} height={39} color={pal.ink} /> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

export function ShareCardHost() {
  const { width } = useWindowDimensions();
  const profile = useStore((s) => s.profile);
  const [opts, setOpts] = useState(null);
  const [busy, setBusy] = useState(null);
  const [look, setLook] = useState('paper');
  const [night, setNight] = useState(false);
  const [saved, setSaved] = useState(false);
  const ref = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const cw = Math.min(width - 32, 380);
  const pal = night ? PALS.night : PALS.day;

  useEffect(() => onAnnounce((e) => {
    if (e.type === 'share') {
      sfx('tear'); haptic('light');
      setLook(e.kind === 'card' ? 'card' : 'paper');
      setSaved(false);
      setOpts(e);
    }
  }), []);

  const grab = async () => {
    // 1080px عرض
    const pxW = 1080;
    const r = sizeRef.current;
    const h = r.h || cw * 1.3;
    return snapshot(ref, { result: 'tmpfile', pxWidth: pxW, pxHeight: Math.round((pxW * h) / (r.w || cw)) });
  };
  const fileName = () => opts.filename || `hamesh-${look}-${Date.now()}.png`;

  const share = async () => {
    setBusy('share');
    const uri = await grab();
    const ok = uri ? await shareImage(uri, fileName(), opts.title || opts.front || 'هامش') : false;
    setBusy(null);
    if (!ok) toast('مقدرتش أجهّز الصورة دلوقتي 😅 جرّب تاني', 'error');
    else if (uri && typeof document !== 'undefined') toast('اتنزّلت الصورة ✓');
  };

  const save = async () => {
    setBusy('save');
    const uri = await grab();
    const r = uri ? await saveToGallery(uri, fileName()) : { ok: false, reason: 'capture' };
    setBusy(null);
    if (r.ok) { setSaved(true); haptic('success'); toast(r.web ? 'اتنزّلت الصورة ✓' : 'اتحفظت في المعرض — ألبوم Hamesh ✓'); }
    else if (r.reason === 'denied') toast('محتاج إذن الصور عشان أحفظ — فعّله من إعدادات الموبايل أو استخدم «شارك الصورة».', 'error');
    else toast('مقدرتش أحفظ الصورة دلوقتي 😅 جرّب «شارك الصورة»', 'error');
  };

  const Card = look === 'card' ? IndexCard : PaperCard;
  return (
    <Modal visible={!!opts} transparent animationType="fade" onRequestClose={() => setOpts(null)} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(20,14,8,0.82)' }}>
        <Pressable accessibilityLabel="اقفل" onPress={() => setOpts(null)} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingVertical: 50, paddingHorizontal: 16, gap: 16 }} showsVerticalScrollIndicator={false}>
          <T v="h2" center c="#F7F1E3">{opts?.kind === 'card' ? '🗂️ الكارت جاهز للمشاركة' : '✂ الورقة اتقصّت وجاهزة للمشاركة'}</T>
          <View style={{ flexDirection: 'row-reverse', gap: 9, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Sticker emoji="🗂️" label="بطاقة" tone="hlYellow" selected={look === 'card'} onPress={() => setLook('card')} />
            <Sticker emoji="📓" label="ورقة كشكول" tone="hlPink" selected={look === 'paper'} onPress={() => setLook('paper')} />
            <Sticker emoji={night ? '🌙' : '☀️'} label={night ? 'ليلي' : 'نهاري'} tone="hlBlue" selected={night} onPress={() => setNight((n) => !n)} />
          </View>
          {opts ? (
            <View ref={ref} collapsable={false} onLayout={(e) => { sizeRef.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }; }}>
              <Card opts={opts} width={cw} user={profile.name} sig={profile.signature} pal={pal} />
            </View>
          ) : null}
          <View style={{ flexDirection: 'row-reverse', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Btn title="شارك الصورة" icon="send" variant="primary" busy={busy === 'share'} disabled={!!busy} onPress={share} />
            <Btn title={saved ? 'اتحفظت ✓' : 'احفظها في المعرض'} icon="download" variant="green" busy={busy === 'save'} disabled={!!busy} onPress={save} />
            <Btn title="إغلاق" variant="primary" onPress={() => setOpts(null)} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
