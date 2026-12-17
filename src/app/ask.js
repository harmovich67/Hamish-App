// اسأل هامش: دفتر الأسئلة، والرد بيتكتب بالحبر (streaming)
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MODES, XP } from '../lib/content';
import { askNewCard, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { aiStream } from '../lib/gemini';
import { activity } from '../lib/progress';
import * as P from '../lib/prompts';
import { getState, uid, update, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F, TAB_H } from '../theme/tokens';
import { Dashed, Sticky } from '../ui/cards';
import { copyText } from '../ui/code';
import { Icon } from '../ui/icons';
import { Markdown } from '../ui/markdown';
import { useKeyboardShown } from '../ui/nav';
import { confirm } from '../ui/overlays';
import { Page } from '../ui/paper';
import { Btn, MNote, Sticker } from '../ui/sketch';
import { T } from '../ui/text';

const TONES = ['hlYellow', 'hlPink', 'hlBlue', 'hlGreen'];
const EXAMPLES = ['إيه الفرق بين process و thread؟', 'اشرحلي Big-O بمثال من الحياة', 'أعمل إيه عشان أبقى Senior؟'];

export default function Ask() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const messages = useStore((s) => s.chat.messages);
  const hasKey = useStore((s) => s.ai.hasKey);
  const keyboard = useKeyboardShown();
  const [mode, setMode] = useState(MODES[params.mode] ? params.mode : 'explain');
  const [text, setText] = useState(String(params.q || '').slice(0, 500));
  const [live, setLive] = useState(null);
  const scroll = useRef(null);
  const abort = useRef(null);
  const streaming = live !== null;

  useEffect(() => () => abort.current?.abort(), []);
  const toEnd = () => scroll.current?.scrollToEnd?.({ animated: true });
  useEffect(() => { if (!messages.length) return undefined; const x = setTimeout(toEnd, 250); return () => clearTimeout(x); }, [messages.length]);

  const send = async (value = text) => {
    const q = value.trim().slice(0, 12000);
    if (!q || streaming) return;
    if (!hasKey) return toast('حط مفتاح Gemini من صفحة «أنا» عشان هامش يرد.', 'error');
    haptic('light');
    sfx('pencil');
    const history = getState().chat.messages.slice(-10);
    const mine = { id: uid(), role: 'user', content: q, mode };
    update('chat', (c) => ({ messages: [...c.messages, mine].slice(-60) }));
    setText('');
    setLive('');
    const contents = [...history.map((h) => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content.slice(0, 4000) }] })), { role: 'user', parts: [{ text: q }] }];
    abort.current = new AbortController();
    let last = 0;
    try {
      const r = await aiStream({
        tier: 'pro', contents, temperature: 0.8, max: 4096, signal: abort.current.signal,
        system: `${P.system()}\n\nالوضع: ${MODES[mode][0]} — ${MODES[mode][1]}`,
        onText: (full) => {
          const now = Date.now();
          if (now - last > 120) { last = now; setLive(full); toEnd(); }
        },
      });
      update('chat', (c) => ({ messages: [...c.messages, { id: uid(), role: 'model', content: r.text, mode }].slice(-60) }));
      activity('chat', XP.chat);
    } catch (e) {
      // السؤال يرجع لخانة الكتابة بدل ما يضيع
      update('chat', (c) => ({ messages: c.messages.filter((m) => m.id !== mine.id) }));
      setText(q);
      if (!abort.current.signal.aborted) toast(e.message, 'error');
    } finally {
      setLive(null);
    }
  };

  const toCard = (i) => {
    const q = [...messages.slice(0, i)].reverse().find((m) => m.role === 'user');
    askNewCard({ front: (q?.content || '').slice(0, 300), back: messages[i].content.slice(0, 1500), origin: 'chat' });
  };

  const composer = (
    <View style={{ paddingHorizontal: 14, paddingRight: 60, paddingTop: 8, paddingBottom: keyboard ? 8 : TAB_H + insets.bottom + 10 }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 8, backgroundColor: t.paperWhite, borderRadius: 8, padding: 8, boxShadow: `0px 6px 18px -8px ${t.shadow}` }}>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          maxLength={12000}
          placeholder="اكتب سؤالك هنا..."
          placeholderTextColor={t.pencil}
          accessibilityLabel="سؤالك"
          style={{ flex: 1, minHeight: 44, maxHeight: 150, color: t.ink, fontFamily: F.sans, fontSize: 16, textAlign: 'right', writingDirection: 'rtl', paddingHorizontal: 8, paddingVertical: 10, outlineStyle: 'none' }}
        />
        {streaming
          ? <Btn icon="close" iconOnly label="وقّف" variant="ghost" onPress={() => abort.current?.abort()} />
          : <Btn icon="send" iconOnly label="ابعت" variant="primary" disabled={!text.trim()} onPress={() => send()} />}
      </View>
    </View>
  );

  return (
    <Page seed="ask" scrollRef={scroll} footer={composer}>
        <T v="h1">اسأل هامش</T>
        <T v="note" c="inkSoft">دفتر الأسئلة — اسأل أي حاجة، وهامش هيكتبلك الرد ✍️</T>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingTop: 12 }}>
          {Object.entries(MODES).map(([k, [label]], i) => <Sticker key={k} label={label} tone={TONES[i]} selected={mode === k} onPress={() => setMode(k)} />)}
          <Pressable accessibilityRole="link" onPress={() => router.push('/code-review')} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: t.hlPink, borderRadius: 6, paddingHorizontal: 12, minHeight: 40, transform: [{ rotate: '1.4deg' }] }}>
            <Icon name="pen-red" size={17} />
            <T v="note" style={{ fontSize: 15.5 }}>القلم الأحمر</T>
          </Pressable>
        </View>
        {!hasKey ? (
          <Dashed>
            <T v="note" c="redPen" style={{ fontSize: 15.5, lineHeight: 29 }}>هامش لسه مش متوصل بالـ AI — حط مفتاح Gemini وارجع.</T>
            <View style={{ alignItems: 'flex-end', paddingTop: 8 }}><Btn title="حط المفتاح" small variant="primary" onPress={() => router.push('/me')} /></View>
          </Dashed>
        ) : null}

        <View style={{ paddingTop: 18, gap: 18 }}>
          {!messages.length && !streaming ? (
            <Sticky tape tilt={-1.5}>
              <T v="note">جرب تسأل:</T>
              {EXAMPLES.map((q) => (
                <Pressable key={q} accessibilityRole="button" onPress={() => setText(q)} style={{ minHeight: 36, justifyContent: 'center' }}>
                  <T v="note">• {q}</T>
                </Pressable>
              ))}
            </Sticky>
          ) : null}
          {messages.map((m, i) => (m.role === 'user' ? (
            <View key={m.id} style={{ alignSelf: 'flex-end', maxWidth: '92%', backgroundColor: t.hlBlue, borderRadius: 10, borderBottomRightRadius: 2, paddingHorizontal: 14, paddingVertical: 8, transform: [{ rotate: '-0.5deg' }] }}>
              <T v="body">{m.content}</T>
            </View>
          ) : (
            <View key={m.id}>
              <MNote top={4}>{'هامش\n✍'}</MNote>
              <Markdown c="inkBlue">{m.content}</Markdown>
              <View style={{ flexDirection: 'row-reverse', gap: 20 }}>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => toCard(i)} style={{ flexDirection: 'row-reverse', gap: 4, alignItems: 'center', minHeight: 32 }}>
                  <Icon name="star" size={16} color={t.pencil} />
                  <T v="small" c="pencil">حوّله لكارت</T>
                </Pressable>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => copyText(m.content)} style={{ minHeight: 32, justifyContent: 'center' }}>
                  <T v="small" c="pencil">انسخ الرد</T>
                </Pressable>
              </View>
            </View>
          )))}
          {streaming ? (
            <View accessibilityLiveRegion="polite">
              <MNote top={4}>{'هامش\n✍'}</MNote>
              {live ? <Markdown c="inkBlue">{`${live} ▌`}</Markdown> : <T v="note" c="inkBlue">هامش بيكتب… ✍️</T>}
            </View>
          ) : null}
        </View>

        {messages.length && !streaming ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={async () => { if (await confirm('تقطّع الصفحة دي؟', 'المحادثة كلها هتتمسح.', 'قطّعها')) { update('chat', { messages: [] }); sfx('tear'); } }} style={{ alignSelf: 'center', paddingTop: 20 }}>
            <T v="small" center c="pencil" style={{ textDecorationLine: 'underline' }}>قطّع الصفحة دي وابدأ من جديد</T>
          </Pressable>
        ) : null}
    </Page>
  );
}
