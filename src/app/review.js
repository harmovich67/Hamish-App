// كروت المراجعة: رصّة كروت فهرسة، تقليب، سحب يمين/شمال، SM-2
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { addDays, arDate, arNum, dayKey } from '../lib/ar';
import { shareCard } from '../lib/cardshare';
import { toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { addCardManual, cardMessage, dueCards, removeCard, review } from '../lib/srs';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { ICard, Progress } from '../ui/cards';
import { Markdown } from '../ui/markdown';
import { confirm } from '../ui/overlays';
import { Page } from '../ui/paper';
import { Btn, InkTitle, MNote } from '../ui/sketch';
import { Field, T } from '../ui/text';

const ORIGIN = { lesson: '📖 درس', feed: '📰 خبر', bug: '🐞 bug', challenge: '🧩 تحدي', code_review: '🖍 مراجعة كود', chat: '💬 سؤال', manual: '✍ بإيدك', interview: '🎤 إنترفيو', scratch: '📐 مسودّة', spot_bug: '🕵️ صيد أخطاء', share: '✂ قصاصة' };

function Deck({ card, position, left, onGrade }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [flipped, setFlipped] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const pos = useRef(new Animated.ValueXY()).current;
  const enter = useRef(new Animated.Value(0)).current;
  const live = useRef({});
  const gone = useRef(false);

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [enter]);

  const turn = () => {
    if (live.current.flipped) return;
    haptic('light');
    sfx('flip');
    Animated.timing(flip, { toValue: 1, duration: 140, useNativeDriver: true }).start(() => {
      setFlipped(true);
      flip.setValue(-1);
      Animated.timing(flip, { toValue: 0, duration: 180, useNativeDriver: true }).start();
    });
  };
  const throwTo = (grade, dir) => {
    if (gone.current) return;
    gone.current = true;
    haptic(grade >= 4 ? 'success' : 'tap');
    sfx('pencil');
    Animated.timing(pos, { toValue: { x: dir * width * 1.1, y: dir ? 30 : -320 }, duration: 320, useNativeDriver: true }).start(() => onGrade(grade));
  };
  live.current = { flipped, turn, throwTo };

  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, g) => pos.setValue({ x: g.dx, y: g.dy * 0.2 }),
    onPanResponderRelease: (_, g) => {
      if (g.dx > 90) live.current.throwTo(4, 1);
      else if (g.dx < -90) live.current.throwTo(0, -1);
      else Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: true }).start();
    },
  }), [pos]);

  const rotate = pos.x.interpolate({ inputRange: [-width, 0, width], outputRange: ['-18deg', '0deg', '18deg'] });
  return (
    <View>
      <View style={{ height: 390, marginTop: 6 }}>
        {[[3, 6, 8], [-2, -4, 4]].map(([r, x, y]) => (
          <View key={r} style={{ position: 'absolute', left: 4, right: 4, top: 4, height: 370, backgroundColor: t.paperWhite, borderRadius: 4, opacity: 0.75, boxShadow: `0px 6px 14px -10px ${t.shadow}`, transform: [{ translateX: x }, { translateY: y }, { rotate: `${r}deg` }] }} />
        ))}
        <Animated.View
          {...pan.panHandlers}
          style={{ opacity: enter, transform: [{ translateX: pos.x }, { translateY: Animated.add(pos.y, enter.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] })) }, { rotate }, { perspective: 1200 }, { rotateY: flip.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-90deg', '0deg', '90deg'] }) }] }}
        >
          <ICard title={flipped ? 'الإجابة' : ORIGIN[card.origin] || '🗂'} right={<T v="small" c="pencil">{flipped ? (card.lapses ? `اتنست ${arNum(card.lapses)} مرة` : '') : position}</T>} style={{ height: 370, marginVertical: 0 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={flipped ? card.back : `${card.front}. اقلب الكارت`} onPress={turn} style={{ flex: 1 }} disabled={flipped}>
              <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={flipped} contentContainerStyle={{ flexGrow: 1 }} scrollEnabled={flipped}>
                {flipped ? <Markdown>{card.back}</Markdown> : (
                  <Pressable accessible={false} onPress={turn} style={{ flex: 1, justifyContent: 'center' }}>
                    <T v="bold" center style={{ fontSize: 19, lineHeight: 34 }}>{card.front}</T>
                  </Pressable>
                )}
              </ScrollView>
            </Pressable>
          </ICard>
        </Animated.View>
      </View>
      {flipped ? (
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 8 }}>
          <Btn title="نسيت" small variant="red" onPress={() => throwTo(0, -1)} />
          <Btn title="صعب" small variant="pink" onPress={() => throwTo(3, 0)} />
          <Btn title="تمام" small variant="blue" onPress={() => throwTo(4, 1)} />
          <Btn title="سهل" small variant="green" onPress={() => throwTo(5, 1)} />
        </View>
      ) : (
        <T v="small" center c="pencil">لمسة عشان تشوف الإجابة</T>
      )}
      <View style={{ alignItems: 'center', paddingTop: 4 }}>
        <Btn title="شارك الكارت" icon="scissors" small variant="ghost" onPress={() => shareCard(card)} />
      </View>
      <T v="tiny" center c="pencil" style={{ paddingTop: 6 }}>باقي {arNum(left)} كارت · اسحب يمين = عارفها · شمال = لسه</T>
    </View>
  );
}

const LEVEL_ALPHA = [0, 0.25, 0.45, 0.7, 1];
function Heat({ activity }) {
  const t = useTheme();
  const today = dayKey();
  const weeks = Array.from({ length: 12 }, (_, w) => Array.from({ length: 7 }, (__, d) => {
    const key = addDays(today, -(83 - (w * 7 + d)));
    const xp = activity[key] || 0;
    return { key, xp, level: xp === 0 ? 0 : xp < 15 ? 1 : xp < 40 ? 2 : xp < 80 ? 3 : 4 };
  }));
  return (
    <View style={{ flexDirection: 'row-reverse', gap: 5, paddingTop: 10 }}>
      {weeks.map((w) => (
        <View key={w[0].key} style={{ flex: 1, gap: 5 }}>
          {w.map((c) => (
            <View key={c.key} accessibilityLabel={c.level ? `${arDate(c.key, false)}: ${c.xp} XP` : undefined} style={{ aspectRatio: 1, borderRadius: 20, borderWidth: c.level ? 0 : 1.2, borderColor: t.dark ? 'rgba(237,230,214,0.25)' : 'rgba(31,42,68,0.22)', backgroundColor: c.level ? t.redPen : 'transparent', opacity: c.level ? LEVEL_ALPHA[c.level] : 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export default function Review() {
  const t = useTheme();
  const cards = useStore((s) => s.cards.list);
  const activity = useStore((s) => s.progress.activity);
  const [queue, setQueue] = useState(() => dueCards(cards).slice(0, 30).map((c) => c.id));
  const [turn, setTurn] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(queue.length);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [showAll, setShowAll] = useState(false);

  // كروت جديدة اتضافت وانت واقف هنا
  useEffect(() => {
    const fresh = dueCards(cards).filter((c) => !c.reviewed && !queue.includes(c.id)).map((c) => c.id);
    if (fresh.length) {
      setQueue((q) => [...q, ...fresh]);
      setSessionTotal((n) => n + fresh.length);
    }
  }, [cards]); // eslint-disable-line react-hooks/exhaustive-deps

  const card = queue.map((id) => cards.find((c) => c.id === id)).find(Boolean);
  const today = dayKey();
  const reviewedToday = cards.filter((c) => c.reviewed && dayKey(new Date(c.reviewed)) === today).length;
  const upcoming = Object.entries(cards.filter((c) => c.due > today).reduce((m, c) => ({ ...m, [c.due]: (m[c.due] || 0) + 1 }), {})).sort().slice(0, 4);

  const grade = (g) => {
    review(card.id, g);
    // المنسية بترجع آخر الرصّة
    setQueue((q) => {
      const rest = q.filter((id) => id !== card.id);
      return g === 0 ? [...rest, card.id] : rest;
    });
    setTurn((n) => n + 1);
  };

  const save = () => {
    if (!front.trim() || !back.trim()) return toast('اكتب الوش والضهر الأول ✍️', 'error');
    const [msg, kind] = cardMessage(addCardManual(front, back));
    toast(msg, kind);
    if (kind !== 'error') { setFront(''); setBack(''); }
  };

  return (
    <Page seed="review">
      <MNote top={70}>{`راجعت\n${arNum(reviewedToday)}`}</MNote>
      <T v="h1">كروت المراجعة</T>
      <T v="note" c="inkSoft">اللمسة بتقلب الكارت · اسحب يمين = عارفها · شمال = لسه</T>

      {card ? (
        <View style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
            <T v="small" c="pencil">{arNum(sessionTotal)} كارت النهارده</T>
            <T v="small" c="pencil">المجموع: {arNum(cards.length)}</T>
          </View>
          <Progress value={sessionTotal ? 1 - new Set(queue).size / sessionTotal : 0} color="hlGreen" style={{ marginBottom: 10 }} />
          <Deck key={`${card.id}-${turn}`} card={card} position={`${arNum(Math.min(sessionTotal, sessionTotal - queue.length + 1))} / ${arNum(sessionTotal)}`} left={queue.length} onGrade={grade} />
        </View>
      ) : (
        <View style={{ alignItems: 'center', paddingVertical: 26 }}>
          <View style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 5, borderColor: t.greenPen, padding: 5, transform: [{ rotate: '-12deg' }] }}>
            <View style={{ flex: 1, borderRadius: 60, borderWidth: 1.5, borderColor: t.greenPen, alignItems: 'center', justifyContent: 'center' }}>
              <T v="h2" center c="greenPen" style={{ fontFamily: F.ruqaa, fontSize: 24, lineHeight: 34 }}>{'خلصت\nالنهارده'}</T>
            </View>
          </View>
          <T v="note" center c="inkSoft" style={{ paddingTop: 18 }}>{cards.length ? 'مفيش كروت مستنية دلوقتي. ارجع بكرة ✌️' : 'لسه معندكش كروت — خلّص درس أو احفظ خبر وهتتعمل لوحدها.'}</T>
        </View>
      )}

      <View style={{ marginTop: 28 }}>
        <InkTitle>✚ كارت جديد بإيدك</InkTitle>
        <ICard title="الوش (سؤال)">
          <Field value={front} onChangeText={setFront} maxLength={500} accessibilityLabel="وش الكارت" />
          <Field label="الضهر (الإجابة)" value={back} onChangeText={setBack} multiline maxLength={1500} />
          <View style={{ alignItems: 'flex-start' }}><Btn title="ضيف الكارت" small variant="primary" onPress={save} /></View>
        </ICard>
      </View>

      <View style={{ marginTop: 22 }}>
        <InkTitle color="redPen">أختام آخر ١٢ أسبوع</InkTitle>
        <Heat activity={activity} />
        {upcoming.length ? (
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, paddingTop: 12, alignItems: 'center' }}>
            <T v="small">الجاي:</T>
            {upcoming.map(([d, n]) => (
              <View key={d} style={{ backgroundColor: t.hlGreen, borderRadius: 3, paddingHorizontal: 8 }}>
                <T v="tiny" style={{ color: t.ink }}>{arDate(d, false)}: {arNum(n)}</T>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {cards.length ? (
        <View style={{ marginTop: 22 }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: showAll }} onPress={() => setShowAll((v) => !v)} style={{ minHeight: 44, justifyContent: 'center' }}>
            <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>{showAll ? 'اقفل صندوق الكروت' : `🗂 كل كروتي (${arNum(cards.length)})`}</T>
          </Pressable>
          {showAll ? cards.slice(0, 60).map((c) => (
            <View key={c.id} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderColor: t.rule, borderStyle: 'dashed', paddingVertical: 6 }}>
              <View style={{ flex: 1 }}>
                <T v="body" numberOfLines={2} style={{ fontSize: 15, lineHeight: 26 }}>{c.front}</T>
                <View style={{ flexDirection: 'row-reverse', gap: 8, alignItems: 'center' }}>
                  <View style={{ backgroundColor: c.due <= today ? t.hlYellow : t.hlBlue, borderRadius: 3, paddingHorizontal: 7 }}>
                    <T v="tiny" style={{ color: t.ink }}>{c.due <= today ? 'النهارده' : arDate(c.due, false)}</T>
                  </View>
                  <T v="tiny" c="pencil">{ORIGIN[c.origin] || ''}</T>
                </View>
              </View>
              <Btn icon="scissors" iconOnly small label="شارك الكارت" variant="ghost" onPress={() => shareCard(c)} />
              <Btn icon="trash" iconOnly small label="امسح الكارت" variant="ghost" onPress={async () => { if (await confirm('تمسح الكارت ده؟', c.front.slice(0, 120))) removeCard(c.id); }} />
            </View>
          )) : null}
          {showAll && cards.length > 60 ? <T v="small" c="pencil" style={{ paddingTop: 8 }}>…ومعاهم كمان {arNum(cards.length - 60)} كارت</T> : null}
        </View>
      ) : null}
    </Page>
  );
}
