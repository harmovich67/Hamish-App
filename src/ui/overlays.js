// التنبيهات (ورقة لاصقة)، الأختام وقصاصات الورق، وشيت "كارت جديد".
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { seeded } from '../lib/ar';
import { onAnnounce, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { draftCard } from '../lib/actions';
import { addCardManual, cardMessage } from '../lib/srs';
import { useStore } from '../store/store';
import { uid } from '../store/store';
import { useTheme } from '../theme/theme';
import { ICard, Sticky } from './cards';
import { Btn } from './sketch';
import { Field, T } from './text';

/** تأكيد قبل أي حاجة بتمسح */
export function confirm(title, message, ok = 'امسح') {
  if (Platform.OS === 'web') return Promise.resolve(globalThis.confirm?.(`${title}\n${message}`) ?? true);
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'لأ، سيبها', style: 'cancel', onPress: () => resolve(false) },
      { text: ok, style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}

function Toast({ item, onDone }) {
  const a = useRef(new Animated.Value(0)).current;
  const close = () => Animated.timing(a, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => onDone(item.id));
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 6, useNativeDriver: true }).start();
    const timer = setTimeout(close, item.kind === 'error' ? 5200 : 3400);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-60, 0] }) }] }}>
      <Sticky tape color={item.kind === 'error' ? 'stickyPink' : 'sticky'} tilt={seeded(item.id, -2, 2)} onPress={close} style={{ marginBottom: 4 }}>
        <T v="note" center accessibilityLiveRegion="polite">{item.message}</T>
      </Sticky>
    </Animated.View>
  );
}

const CONFETTI = ['#FFE66D', '#A8F0C6', '#FFB3C7', '#A8DCFF', '#E05A5A', '#F7F1E3'];

function Confetti() {
  const { width, height } = useWindowDimensions();
  const a = useRef(new Animated.Value(0)).current;
  const bits = useRef(Array.from({ length: 46 }, (_, i) => ({
    color: CONFETTI[i % CONFETTI.length],
    dx: (Math.random() - 0.5) * width * 1.1,
    up: 90 + Math.random() * 220,
    spin: Math.random() * 900 - 450,
    size: 7 + Math.random() * 6,
  }))).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 1700, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [a]);
  return bits.map((b, i) => (
    <Animated.View
      key={i}
      pointerEvents="none"
      style={{
        position: 'absolute', left: width / 2, top: height * 0.55, width: b.size, height: b.size, backgroundColor: b.color,
        opacity: a.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, b.dx] }) },
          { translateY: a.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, -b.up, height * 0.3] }) },
          { rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${b.spin}deg`] }) },
        ],
      }}
    />
  ));
}

function Stamp({ item, onDone }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    sfx('stamp');
    haptic('stamp');
    Animated.spring(a, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
    const timer = setTimeout(onDone, 2300);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const color = item.green ? t.greenPen : t.redPen;
  return (
    <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel={`${item.text}. اقفل`} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Confetti />
      <Animated.View style={{ opacity: a, transform: [{ rotate: '-12deg' }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [2.4, 1] }) }] }}>
        <View style={{ width: 210, height: 210, borderRadius: 105, borderWidth: 5, borderColor: color, padding: 6, backgroundColor: t.dark ? 'rgba(20,18,16,0.92)' : 'rgba(255,253,246,0.93)' }}>
          <View style={{ flex: 1, borderRadius: 100, borderWidth: 2, borderColor: color, alignItems: 'center', justifyContent: 'center', padding: 10 }}>
            {item.emoji ? <T v="display" center>{item.emoji}</T> : null}
            <T v="h1" center style={{ color, lineHeight: 46, fontSize: item.text.length > 12 ? 24 : 31 }}>{item.text}</T>
            {item.sub ? <T v="small" center style={{ color, lineHeight: 22 }}>{item.sub}</T> : null}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export function Sheet({ visible, onClose, children }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        <Pressable accessibilityLabel="اقفل" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(20,14,8,0.45)' }} />
        <View style={{ maxHeight: '86%', backgroundColor: t.paper, borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingBottom: insets.bottom + 12, boxShadow: `0px -8px 24px -8px ${t.shadow}` }}>
          <View style={{ alignSelf: 'center', width: 52, height: 5, borderRadius: 4, backgroundColor: t.pencil, opacity: 0.5, marginTop: 10 }} />
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function NewCardSheet({ preset, onClose }) {
  const hasKey = useStore((s) => s.ai.hasKey);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (preset) {
      setFront(preset.front || '');
      setBack(preset.back || '');
    }
  }, [preset]);
  const save = () => {
    const [msg, kind] = cardMessage(addCardManual(front, back, preset?.origin || 'manual'));
    toast(msg, kind);
    if (kind !== 'error') onClose();
  };
  const raw = preset?.rawText || front;
  const polish = async () => {
    if (!hasKey) return toast('الصياغة الذكية محتاجة مفتاح Gemini من صفحة «أنا».', 'error');
    if (!String(raw || '').trim()) return toast('اكتب أو حدد نص الأول ✍️', 'error');
    setBusy(true);
    try {
      const r = await draftCard(preset?.rawText || `${front}\n${back}`.trim(), preset?.context || '');
      setFront(r.front);
      setBack(r.back);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet visible={!!preset} onClose={onClose}>
      <ICard title="كارت جديد">
        <Field label="وش الكارت (السؤال)" value={front} onChangeText={setFront} multiline maxLength={500} />
        <Field label="ضهر الكارت (الإجابة)" value={back} onChangeText={setBack} multiline maxLength={1500} />
      </ICard>
      <View style={{ flexDirection: 'row-reverse', gap: 12, justifyContent: 'center', paddingVertical: 8, flexWrap: 'wrap' }}>
        <Btn title="احفظ الكارت" icon="cards" variant="primary" onPress={save} />
        {preset?.rawText ? <Btn title="صيغها بـ هامش" icon="sparkle" variant="ghost" busy={busy} onPress={polish} /> : null}
        <Btn title="إلغاء" variant="ghost" onPress={onClose} />
      </View>
    </Sheet>
  );
}

export function Overlays() {
  const insets = useSafeAreaInsets();
  const [toasts, setToasts] = useState([]);
  const [stamps, setStamps] = useState([]);
  const [card, setCard] = useState(null);
  useEffect(() => onAnnounce((e) => {
    if (e.type === 'toast') {
      sfx('pencil');
      setToasts((l) => [...l.slice(-2), { ...e, id: uid() }]);
    } else if (e.type === 'stamp') setStamps((l) => [...l, { ...e, id: uid() }]);
    else if (e.type === 'sticker') setStamps((l) => [...l, { id: uid(), text: e.label, emoji: e.emoji, sub: 'ستيكر جديد!' }]);
    else if (e.type === 'newcard') setCard(e);
  }), []);
  return (
    <>
      <View pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + 6, left: 28, right: 28 }}>
        {toasts.map((item) => <Toast key={item.id} item={item} onDone={(id) => setToasts((l) => l.filter((x) => x.id !== id))} />)}
      </View>
      {stamps[0] ? <Stamp key={stamps[0].id} item={stamps[0]} onDone={() => setStamps((l) => l.slice(1))} /> : null}
      <NewCardSheet preset={card} onClose={() => setCard(null)} />
    </>
  );
}


