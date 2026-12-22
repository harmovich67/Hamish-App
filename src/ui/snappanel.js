// "صوّر لهامش": زرار الكاميرا/المعرض + معاينة الصورة المتظبطة + أوضاع التحسين.
// وكمان إضافات رد الصورة: النص المقروء، المراجع، وسؤال "عاوز شرح فيديو؟".
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Image, Linking, Modal, Platform, Pressable, View } from 'react-native';
import { toast } from '../lib/events';
import { haptic } from '../lib/fx';
import { SCAN_MODES, clearScanCache, enhanceImage, loadImage } from '../lib/scan';
import { update } from '../store/store';
import { useTheme } from '../theme/theme';
import { copyText } from './code';
import { Icon } from './icons';
import { Btn, Sticker } from './sketch';
import { T } from './text';

const TONES = { scan: 'hlYellow', ink: 'hlBlue', color: 'hlPink', orig: 'hlGreen' };

/** حالة الصورة المرفقة: { src, rotate, mode, base, out, busy } */
export function useSnap() {
  const [snap, setSnap] = useState(null);
  const token = useRef(0);
  const cache = useRef(null);

  useEffect(() => () => clearScanCache(), []);

  const process = async (src, rotate, mode, fallback = null) => {
    const id = ++token.current;
    setSnap((s) => ({ ...(s || {}), src, rotate, mode, busy: true }));
    try {
      const key = `${src}|${rotate}`;
      let base = cache.current?.key === key ? cache.current.base : null;
      if (!base) {
        base = await loadImage(src, { rotate, fallbackBase64: fallback?.base64 || '', fallbackMime: fallback?.mime || 'image/jpeg' });
        cache.current = { key, base };
      }
      const out = await enhanceImage(base, mode);
      if (id !== token.current) return;
      setSnap({ src, rotate, mode, base, out, busy: false });
    } catch (e) {
      if (id !== token.current) return;
      console.warn('snap failed', e?.message);
      // لو التحسين فشل على صورة معينة نرجّع النسخة الأصلية بدل ما نضيع الصورة
      if (mode !== 'orig' && cache.current?.base) {
        const base = cache.current.base;
        setSnap({ src, rotate, mode: 'orig', base, out: { uri: base.uri, base64: base.base64, mime: base.mime || 'image/jpeg', width: base.width, height: base.height, mode: 'orig', ms: 0 }, busy: false });
        toast('سيبنا الصورة الأصلية عشان التحسين تقيل على الصورة دي.');
        return;
      }
      toast('مقدرتش أجهّز الصورة دي — جرّب صورة تانية.', 'error');
      setSnap(null);
    }
  };

  // استرجاع صورة الكاميرا لو أندرويد قفل الشاشة مؤقتاً أثناء التصوير
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    let alive = true;
    ImagePicker.getPendingResultAsync?.().then((res) => {
      if (!alive || !res || 'code' in res || res.canceled || !res.assets?.[0]?.uri) return;
      const a = res.assets[0];
      process(a.uri, 0, 'orig', { base64: a.base64, mime: a.mimeType });
    }).catch(() => {});
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async (source) => {
    try {
      let res;
      const opts = { mediaTypes: ['images'], allowsEditing: false, quality: 0.85, base64: true };
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          toast(perm.canAskAgain === false ? 'إذن الكاميرا مقفول — فعّله من إعدادات الموبايل.' : 'محتاج إذن الكاميرا عشان أصوّر.', 'error');
          if (perm.canAskAgain === false) Linking.openSettings?.().catch(() => {});
          return;
        }
        res = await ImagePicker.launchCameraAsync(opts);
      } else {
        res = await ImagePicker.launchImageLibraryAsync(opts);
      }
      if (res.canceled || !res.assets?.[0]?.uri) return;
      const asset = res.assets[0];
      haptic('light');
      await process(asset.uri, 0, 'orig', { base64: asset.base64, mime: asset.mimeType });
    } catch (e) {
      console.warn('pick failed', e?.message);
      toast('الكاميرا/المعرض مفتحوش — جرّب تاني.', 'error');
    }
  };

  return {
    snap,
    pick,
    setMode: (mode) => snap?.src && !snap.busy && mode !== snap.mode && process(snap.src, snap.rotate, mode),
    rotate: () => snap?.src && !snap.busy && process(snap.src, (snap.rotate + 90) % 360, snap.mode),
    clear: () => { token.current += 1; cache.current = null; clearScanCache(); setSnap(null); },
    restore: (s) => setSnap(s),
  };
}

function Preview({ uri, onClose }) {
  const t = useTheme();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="اقفل المعاينة" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', justifyContent: 'center', padding: 14 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 6, padding: 6, flex: 1, maxHeight: '86%' }}>
          <Image source={{ uri }} resizeMode="contain" style={{ flex: 1 }} />
        </View>
        <T v="small" center style={{ color: '#fff', paddingTop: 10 }}>دوس في أي مكان للقفل</T>
      </Pressable>
    </Modal>
  );
}

/** شريط المعاينة فوق خانة الكتابة */
export function SnapBar({ snap, onMode, onRotate, onClear }) {
  const t = useTheme();
  const [big, setBig] = useState(false);
  if (!snap) return null;
  const uri = snap.out?.uri;
  return (
    <View style={{ backgroundColor: t.paperWhite, borderRadius: 8, padding: 10, marginBottom: 8, gap: 8, boxShadow: `0px 6px 18px -8px ${t.shadow}` }}>
      <View style={{ flexDirection: 'row-reverse', gap: 10, alignItems: 'center' }}>
        <Pressable accessibilityRole="button" accessibilityLabel="كبّر الصورة" onPress={() => uri && setBig(true)} style={{ width: 92, height: 72, borderRadius: 4, backgroundColor: t.paper, overflow: 'hidden', borderWidth: 1, borderColor: t.rule, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-1.5deg' }] }}>
          {uri ? <Image source={{ uri }} resizeMode="cover" style={{ width: '100%', height: '100%', opacity: snap.busy ? 0.35 : 1 }} /> : null}
          {snap.busy ? <T v="tiny" style={{ position: 'absolute' }}>✨</T> : null}
        </Pressable>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="bold" style={{ fontSize: 15 }}>{snap.busy ? 'بيظبط الصورة… ✨' : 'الصورة جاهزة'}</T>
          <T v="tiny" c="pencil">{snap.busy ? 'إضاءة وتباين وحدّة عشان النص يتقري' : SCAN_MODES[snap.mode]?.hint}</T>
        </View>
        <View style={{ gap: 4 }}>
          <Btn icon="close" iconOnly label="شيل الصورة" variant="ghost" small onPress={onClear} />
          <Btn icon="rotate" iconOnly label="لف الصورة" variant="ghost" small disabled={snap.busy} onPress={onRotate} />
        </View>
      </View>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
        {Object.entries(SCAN_MODES).map(([k, m]) => (
          <Sticker key={k} emoji={m.emoji} label={m.label} tone={TONES[k]} selected={snap.mode === k} onPress={() => onMode(k)} />
        ))}
      </View>
      {big && uri ? <Preview uri={uri} onClose={() => setBig(false)} /> : null}
    </View>
  );
}

/** قايمة اختيار المصدر (كاميرا / معرض) */
export function SnapMenu({ onPick, onClose }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, backgroundColor: t.paperWhite, borderRadius: 8, padding: 10, marginBottom: 8, alignItems: 'center', boxShadow: `0px 6px 18px -8px ${t.shadow}` }}>
      <Btn title="صوّر بالكاميرا" icon="camera" small variant="primary" onPress={() => { onClose(); onPick('camera'); }} />
      <Btn title="من المعرض" icon="image" small variant="ghost" onPress={() => { onClose(); onPick('library'); }} />
      <T v="tiny" c="pencil" style={{ flex: 1, minWidth: 140 }}>نص، كود، شاشة خطأ، ورقة بخط إيدك — هامش يقراها ويشرحها.</T>
    </View>
  );
}

const openUrl = (url) => Linking.openURL(url).catch(() => toast('مقدرتش أفتح الرابط.', 'error'));

function Row({ icon, title, sub, onPress }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={title} onPress={onPress} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, minHeight: 42, paddingVertical: 4, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: t.rule }}>
      <Icon name={icon} size={17} color={t.inkBlue} />
      <View style={{ flex: 1 }}>
        <T v="small" ltr={false} style={{ color: t.inkBlue, textDecorationLine: 'underline' }} numberOfLines={2}>{title}</T>
        {sub ? <T v="tiny" c="pencil" numberOfLines={1}>{sub}</T> : null}
      </View>
    </Pressable>
  );
}

/** تحت رد الصورة: النص المقروء + المراجع + سؤال الفيديو */
export function SnapExtras({ m }) {
  const t = useTheme();
  const s = m.snap;
  const [showText, setShowText] = useState(false);
  if (!s) return null;
  const answer = (video) => {
    haptic('light');
    update('chat', (c) => ({ messages: c.messages.map((x) => (x.id === m.id ? { ...x, snap: { ...x.snap, video } } : x)) }));
  };
  return (
    <View style={{ gap: 12, paddingTop: 6, paddingBottom: 8 }}>
      {s.extracted ? (
        <View>
          <Pressable accessibilityRole="button" onPress={() => setShowText((v) => !v)} style={{ minHeight: 36, justifyContent: 'center' }}>
            <T v="small" c="inkBlue">{showText ? '▾' : '◂'} النص اللي هامش قراه من الصورة</T>
          </Pressable>
          {showText ? (
            <View style={{ backgroundColor: t.paperWhite, borderRadius: 6, padding: 10, gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: t.rule }}>
              <T v="small" ltr selectable style={{ lineHeight: 24 }}>{s.extracted}</T>
              <View style={{ alignItems: 'flex-end' }}><Btn title="انسخ النص" icon="copy" small variant="ghost" onPress={() => copyText(s.extracted)} /></View>
            </View>
          ) : null}
        </View>
      ) : null}

      {s.refs?.length ? (
        <View>
          <T v="bold" style={{ fontSize: 15.5 }}>📚 مراجع</T>
          {s.refs.map((r) => <Row key={r.url} icon="external" title={r.title} sub={r.search ? 'بحث جوجل عن المرجع' : r.host} onPress={() => openUrl(r.url)} />)}
        </View>
      ) : null}

      {s.videos?.length ? (
        <View style={{ backgroundColor: t.hlYellow, borderRadius: 8, padding: 12, gap: 8, transform: [{ rotate: '0.4deg' }] }}>
          {!s.video ? (
            <>
              <T v="bold" style={{ fontSize: 15.5 }}>🎬 عاوز شرح فيديو{s.topic ? ` لـ «${s.topic}»` : ''}؟</T>
              <T v="tiny" c="inkSoft">لو أيوه هجيبلك لينكات يوتيوب مناسبة.</T>
              <View style={{ flexDirection: 'row-reverse', gap: 10, flexWrap: 'wrap' }}>
                <Btn title="أيوه، هاتلي فيديوهات" icon="video" small variant="primary" onPress={() => answer('yes')} />
                <Btn title="لأ، كفاية" small variant="ghost" onPress={() => answer('no')} />
              </View>
            </>
          ) : s.video === 'yes' ? (
            <>
              <T v="bold" style={{ fontSize: 15.5 }}>▶ فيديوهات على يوتيوب</T>
              {s.videos.map((v) => <Row key={v.url} icon="video" title={v.title} sub={v.direct ? 'فيديو مباشر' : `بحث يوتيوب: ${v.query}`} onPress={() => openUrl(v.url)} />)}
            </>
          ) : (
            <T v="small" c="inkSoft">تمام 👍 لو غيّرت رأيك اسألني «هاتلي فيديو».</T>
          )}
        </View>
      ) : null}
    </View>
  );
}
