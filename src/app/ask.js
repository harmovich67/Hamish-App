// اسأل هامش: دفتر الأسئلة، والرد بيتكتب بالحبر (streaming)
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MODES, XP } from '../lib/content';
import { shareCard } from '../lib/cardshare';
import { askNewCard, toast } from '../lib/events';
import { selectionQuestion } from '../lib/selection';
import { haptic, sfx } from '../lib/fx';
import { aiStream, clearCool } from '../lib/gemini';
import { askAboutImages, canPersistImageUri } from '../lib/snap';
import { activity } from '../lib/progress';
import { getEntry, localAnswer } from '../lib/wiki';
import { openTerm } from '../lib/termbus';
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
import { AiErrorBox } from '../ui/aierror';
import { SnapBar, SnapExtras, SnapMenu, useSnap } from '../ui/snappanel';
import { Btn, MNote, Sticker } from '../ui/sketch';
import { T } from '../ui/text';

const TONES = ['hlYellow', 'hlPink', 'hlBlue', 'hlGreen'];

function WikiChip({ id }) {
  const t = useTheme();
  const e = getEntry(id);
  if (!e) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`افتح ${e.term} في الموسوعة`} hitSlop={4} onPress={() => openTerm(id)}
      style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 4, minHeight: 32, paddingHorizontal: 10, borderRadius: 16, backgroundColor: t.hlYellow }}>
      <T v="small" ltr style={{ fontFamily: F.sansMed }}>{e.term}</T>
    </Pressable>
  );
}
const EXAMPLES = ['إيه الفرق بين process و thread؟', 'اشرحلي Big-O بمثال من الحياة', 'أعمل إيه عشان أبقى Senior؟'];

export default function Ask() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const messages = useStore((s) => s.chat.messages);
  const hasKey = useStore((s) => s.ai.hasKey);
  const keyboard = useKeyboardShown();
  const [mode, setMode] = useState(MODES[params.mode] ? params.mode : 'explain');
  const [text, setText] = useState(String(params.sel ? selectionQuestion(params.sel) : params.q || '').slice(0, 4000));
  const [live, setLive] = useState(null);
  const [fail, setFail] = useState(null);
  const [reading, setReading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [menu, setMenu] = useState(!!params.snap);
  const snapState = useSnap();
  const { snap } = snapState;
  const scroll = useRef(null);
  const abort = useRef(null);
  const streaming = live !== null;

  useEffect(() => () => abort.current?.abort(), []);
  const toEnd = () => scroll.current?.scrollToEnd?.({ animated: true });
  useEffect(() => { if (!messages.length) return undefined; const x = setTimeout(toEnd, 250); return () => clearTimeout(x); }, [messages.length]);

  // الموسوعة بترد فوراً لو مفيش مفتاح، أو بعد ٥ ثواني لو هامش اتأخر — والرد الكامل بييجي بعدها
  const addWiki = (local, extra = '') => update('chat', (c) => ({
    messages: [...c.messages, { id: uid(), role: 'model', src: 'wiki', content: `${local.md}${extra}`, ids: local.ids, mode }].slice(-60),
  }));

  const send = async (value = text) => {
    const q = value.trim().slice(0, 12000);
    if (!q || streaming) return;
    haptic('light');
    sfx('pencil');
    setFail(null);
    const local = localAnswer(q);
    const history = getState().chat.messages.filter((m) => m.src !== 'wiki').slice(-10);
    const mine = { id: uid(), role: 'user', content: q, mode };
    update('chat', (c) => ({ messages: [...c.messages, mine].slice(-60) }));
    setText('');
    if (!hasKey) {
      if (local.kind !== 'none') addWiki(local, '\n\n_لو فعّلت مخ هامش من صفحة «أنا» هيرد على أي سؤال بالتفصيل._');
      else update('chat', (c) => ({ messages: [...c.messages, { id: uid(), role: 'model', src: 'wiki', content: 'ملقتش ده في الموسوعة لسه 📚 — جرّب تكتب اسم المصطلح بالإنجليزي، أو فعّل مخ هامش من صفحة «أنا» عشان يرد على أي سؤال.', ids: [], mode }].slice(-60) }));
      activity('chat', XP.chat);
      return;
    }
    setLive('');
    setSlow(false);
    let shown = false;
    const showLocal = () => {
      if (shown || local.kind === 'none') { setSlow(true); return; }
      shown = true;
      addWiki(local);
      setSlow(true);
      toEnd();
    };
    const contents = [...history.map((h) => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content.slice(0, 4000) }] })), { role: 'user', parts: [{ text: q }] }];
    abort.current = new AbortController();
    let last = 0;
    try {
      const r = await aiStream({
        tier: 'lite', contents, temperature: 0.7, max: 3072, signal: abort.current.signal,
        system: `${P.system()}\n\nالوضع: ${MODES[mode][0]} — ${MODES[mode][1]}`,
        onSlow: showLocal,
        onText: (full) => {
          const now = Date.now();
          if (now - last > 120) { last = now; setLive(full); toEnd(); }
        },
      });
      const wiki = !shown && (local.kind === 'entry' || local.kind === 'compare') ? local.ids.slice(0, local.kind === 'compare' ? 2 : 1) : [];
      update('chat', (c) => ({ messages: [...c.messages, { id: uid(), role: 'model', content: r.text, mode, wiki }].slice(-60) }));
      activity('chat', XP.chat);
    } catch (e) {
      const aborted = abort.current.signal.aborted;
      // لو الموسوعة لحقت ترد، نسيب السؤال وردها زي ما هما
      if (!aborted && local.kind !== 'none') {
        if (!shown) { shown = true; addWiki(local); }
        if (['credits', 'quota', 'quota_day', 'badkey', 'denied'].includes(e.kind)) setFail({ kind: e.kind, message: e.message, tried: e.tried || [], q, soft: true });
        else toast('هامش مش متاح دلوقتي — رديت عليك من الموسوعة 📚');
      } else if (!shown) {
        // السؤال يرجع لخانة الكتابة بدل ما يضيع
        update('chat', (c) => ({ messages: c.messages.filter((m) => m.id !== mine.id) }));
        setText(q);
        if (!aborted) {
          if (['credits', 'quota', 'quota_day', 'busy', 'badkey', 'nomodel', 'denied'].includes(e.kind)) setFail({ kind: e.kind, message: e.message, tried: e.tried || [], q });
          else toast(e.message, 'error');
        }
      }
    } finally {
      setLive(null);
      setSlow(false);
    }
  };

  // صوّر لهامش: الصورة المتظبطة + السؤال ← شرح + مراجع + سؤال الفيديو
  const sendSnap = async () => {
    if (!snap?.out || snap.busy || streaming) return;
    if (!snap.out.base64) return toast('الصورة لسه مجهزتش — اختارها تاني.', 'error');
    if (!hasKey) return toast('حط مفتاح Gemini من صفحة «أنا» عشان هامش يرد.', 'error');
    haptic('light');
    sfx('pencil');
    setFail(null);
    const q = text.trim().slice(0, 4000);
    const used = snap;
    const mine = { id: uid(), role: 'user', content: q || 'اقرا الصورة دي وساعدني', mode, hasImg: true, ...(canPersistImageUri(used.out.uri) ? { img: used.out.uri } : {}) };
    update('chat', (c) => ({ messages: [...c.messages, mine].slice(-60) }));
    setText('');
    snapState.clear();
    setMenu(false);
    setLive('');
    setReading(true);
    abort.current = new AbortController();
    try {
      const r = await askAboutImages({
        question: q, mode: MODES[mode][0], enhanced: used.mode !== 'orig', signal: abort.current.signal,
        images: [{ mime: used.out.mime || 'image/jpeg', data: used.out.base64 }],
      });
      const body = r.answer || 'مقدرتش أقرا الصورة دي — صوّرها تاني بإضاءة أحسن.';
      update('chat', (c) => ({
        messages: [...c.messages, { id: uid(), role: 'model', content: body, mode, snap: { kind: r.kind, extracted: r.extracted, refs: r.refs, videos: r.videos, topic: r.topic } }].slice(-60),
      }));
      activity('chat', XP.chat);
    } catch (e) {
      // الصورة والسؤال يرجعوا زي ما كانوا بدل ما يضيعوا
      update('chat', (c) => ({ messages: c.messages.filter((m) => m.id !== mine.id) }));
      setText(q);
      snapState.restore(used);
      if (!abort.current.signal.aborted) {
        if (['credits', 'quota', 'quota_day', 'busy', 'badkey', 'nomodel', 'denied'].includes(e.kind)) setFail({ kind: e.kind, message: e.message, tried: e.tried || [], snap: true });
        else toast(e.message, 'error');
      }
    } finally {
      setLive(null);
      setReading(false);
    }
  };

  // «اسأل هامش» من تحديد نص (جوه التطبيق أو من أي تطبيق تاني) ← بيسأل لوحده
  const handled = useRef('');
  useEffect(() => {
    const sel = String(params.sel || '');
    if (!sel) return;
    const sig = `${sel}|${params.t || ''}`;
    if (handled.current === sig) return;
    handled.current = sig;
    const q = selectionQuestion(sel);
    setMode('explain');
    setText(q);
    if (!streaming) send(q);
  }, [params.sel, params.t]); // eslint-disable-line react-hooks/exhaustive-deps

  const toCard = (i) => {
    const q = [...messages.slice(0, i)].reverse().find((m) => m.role === 'user');
    askNewCard({ front: (q?.content || '').slice(0, 300), back: messages[i].content.slice(0, 1500), origin: 'chat' });
  };

  const shareReply = (i) => {
    const q = [...messages.slice(0, i)].reverse().find((m) => m.role === 'user');
    shareCard({ front: q?.content || 'سؤال لهامش', back: messages[i].content, origin: 'chat', id: messages[i].id });
  };

  const composer = (
    <View style={{ paddingHorizontal: 14, paddingRight: 60, paddingTop: 8, paddingBottom: keyboard ? 8 : TAB_H + insets.bottom + 10 }}>
      {menu && !snap ? <SnapMenu onPick={snapState.pick} onClose={() => setMenu(false)} /> : null}
      <SnapBar snap={snap} onMode={snapState.setMode} onRotate={snapState.rotate} onClear={snapState.clear} />
      <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 8, backgroundColor: t.paperWhite, borderRadius: 8, padding: 8, boxShadow: `0px 6px 18px -8px ${t.shadow}` }}>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          maxLength={12000}
          placeholder={snap ? 'اسأل عن الصورة (اختياري)...' : 'اكتب سؤالك هنا...'}
          placeholderTextColor={t.pencil}
          accessibilityLabel="سؤالك"
          style={{ flex: 1, minHeight: 44, maxHeight: 150, color: t.ink, fontFamily: F.sans, fontSize: 16, textAlign: 'right', writingDirection: 'rtl', paddingHorizontal: 8, paddingVertical: 10, outlineStyle: 'none' }}
        />
        {streaming
          ? <Btn icon="close" iconOnly label="وقّف" variant="ghost" onPress={() => abort.current?.abort()} />
          : <>
            <Btn icon="camera" iconOnly label="صوّر لهامش" variant="ghost" onPress={() => setMenu((v) => !v)} />
            <Btn icon="send" iconOnly label="ابعت" variant="primary" disabled={snap ? snap.busy : !text.trim()} onPress={() => (snap ? sendSnap() : send())} />
          </>}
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
          <Pressable accessibilityRole="link" onPress={() => router.push('/wiki')} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: t.hlBlue, borderRadius: 6, paddingHorizontal: 12, minHeight: 40, transform: [{ rotate: '-1.2deg' }] }}>
            <T v="note" style={{ fontSize: 15.5 }}>📚 الموسوعة</T>
          </Pressable>
        </View>
        {fail ? <AiErrorBox kind={fail.kind} message={fail.message} tried={fail.tried} onRetry={() => { clearCool(); if (fail.snap) sendSnap(); else send(fail.q); }} style={{ marginTop: 12 }} /> : null}
        {!hasKey ? (
          <Dashed>
            <T v="note" c="inkSoft" style={{ fontSize: 15.5, lineHeight: 29 }}>اسأل عادي — الموسوعة هترد عليك على طول 📚. ولو فعّلت مخ هامش هيرد على أي سؤال بالتفصيل.</T>
            <View style={{ alignItems: 'flex-end', paddingTop: 8 }}><Btn title="فعّل مخ هامش" small variant="ghost" onPress={() => router.push('/me')} /></View>
          </Dashed>
        ) : null}

        <View style={{ paddingTop: 18, gap: 18 }}>
          {!messages.length && !streaming ? (
            <Sticky tape tilt={-1.5}>
              <T v="note">جرب تسأل — أو صوّر نص/كود/شاشة خطأ 📷:</T>
              {EXAMPLES.map((q) => (
                <Pressable key={q} accessibilityRole="button" onPress={() => setText(q)} style={{ minHeight: 36, justifyContent: 'center' }}>
                  <T v="note">• {q}</T>
                </Pressable>
              ))}
            </Sticky>
          ) : null}
          {messages.map((m, i) => (m.role === 'user' ? (
            <View key={m.id} style={{ alignSelf: 'flex-end', maxWidth: '92%', backgroundColor: t.hlBlue, borderRadius: 10, borderBottomRightRadius: 2, paddingHorizontal: 14, paddingVertical: 8, transform: [{ rotate: '-0.5deg' }] }}>
              {m.img ? <Image source={{ uri: m.img }} resizeMode="cover" accessibilityLabel="الصورة اللي صوّرتها" style={{ width: 200, height: 150, borderRadius: 4, marginBottom: 6, backgroundColor: t.paper }} /> : m.hasImg ? <T v="small" c="inkSoft">📷 صورة</T> : null}
              <T v="body">{m.content}</T>
            </View>
          ) : (
            <View key={m.id}>
              <MNote top={4}>{m.src === 'wiki' ? 'الموسوعة\n📚' : 'هامش\n✍'}</MNote>
              {m.src === 'wiki' ? <T v="tiny" c="pencil" style={{ marginBottom: 4 }}>📚 من موسوعة هامش — بترد على طول من غير نت</T> : null}
              <Markdown c={m.src === 'wiki' ? 'ink' : 'inkBlue'}>{m.content}</Markdown>
              {m.src === 'wiki' && m.ids?.length ? (
                <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingBottom: 6 }}>
                  {m.ids.slice(0, 4).map((id) => <WikiChip key={id} id={id} />)}
                </View>
              ) : null}
              {m.wiki?.length ? (
                <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, paddingBottom: 6 }}>
                  <T v="tiny" c="pencil">📚 في الموسوعة:</T>
                  {m.wiki.map((id) => <WikiChip key={id} id={id} />)}
                </View>
              ) : null}
              {m.snap ? <SnapExtras m={m} /> : null}
              <View style={{ flexDirection: 'row-reverse', gap: 20 }}>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => toCard(i)} style={{ flexDirection: 'row-reverse', gap: 4, alignItems: 'center', minHeight: 32 }}>
                  <Icon name="star" size={16} color={t.pencil} />
                  <T v="small" c="pencil">حوّله لكارت</T>
                </Pressable>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => shareReply(i)} style={{ flexDirection: 'row-reverse', gap: 4, alignItems: 'center', minHeight: 32 }}>
                  <Icon name="scissors" size={16} color={t.pencil} />
                  <T v="small" c="pencil">شاركه كصورة</T>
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
              {live ? <Markdown c="inkBlue" sel={false}>{`${live} ▌`}</Markdown> : <T v="note" c="inkBlue">{reading ? 'هامش بيقرا الصورة ويدوّر على مراجع… 🔎' : slow ? 'هامش لسه بيكتب الرد الكامل… ✍️' : 'هامش بيكتب… ✍️'}</T>}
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
