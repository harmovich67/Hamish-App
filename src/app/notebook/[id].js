// الكشكول من جوه: غلاف، فهرس، صفحة لكل فصل، وضهر الكشكول
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, View } from 'react-native';
import { arNum } from '../../lib/ar';
import { haptic, sfx } from '../../lib/fx';
import { lessonsOf, removeNotebook } from '../../lib/notebooks';
import { useStore } from '../../store/store';
import { useTheme } from '../../theme/theme';
import { F } from '../../theme/tokens';
import { coverColor } from '../../ui/extras';
import { Icon } from '../../ui/icons';
import { confirm } from '../../ui/overlays';
import { Page } from '../../ui/paper';
import { Back, goTab } from '../../ui/nav';
import { Btn, InkTitle, MNote } from '../../ui/sketch';
import { T } from '../../ui/text';

function Book({ nb, chapters, done, total }) {
  const t = useTheme();
  const count = chapters.length + 3;
  const [page, setPage] = useState(0);
  const turn = useRef(new Animated.Value(0)).current;
  const state = useRef({ page: 0 });
  state.current.page = page;

  const go = (dir) => {
    const next = state.current.page + dir;
    if (next < 0 || next >= count) return;
    haptic('light');
    sfx('flip');
    Animated.timing(turn, { toValue: dir, duration: 170, useNativeDriver: true }).start(() => {
      setPage(next);
      turn.setValue(-dir);
      Animated.timing(turn, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    });
  };
  // زي الكشكول العربي: اسحب لليمين = الصفحة الجاية
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => { if (g.dx > 45) go(1); else if (g.dx < -45) go(-1); },
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const cover = page === 0 || page === count - 1;
  const chapter = chapters[page - 2];
  return (
    <View style={{ marginTop: 14 }}>
      <Animated.View
        {...pan.panHandlers}
        style={{
          minHeight: 330, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 12, borderBottomRightRadius: 12, padding: 16,
          backgroundColor: cover ? coverColor(t, nb.cover) : t.paperWhite, boxShadow: `-4px 10px 18px -8px ${t.shadow}`,
          transform: [{ perspective: 1200 }, { rotateY: turn.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-70deg', '0deg', '70deg'] }) }],
          opacity: turn.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.35, 1, 0.35] }),
        }}
      >
        {cover ? (
          <Pressable accessibilityRole="button" accessibilityLabel={page === 0 ? 'افتح الكشكول' : 'ضهر الكشكول'} onPress={() => (page === 0 ? go(1) : go(-1))} style={{ flex: 1, minHeight: 298, alignItems: 'center', justifyContent: 'center', gap: 22 }}>
            {page === 0 ? (
              <>
                <View style={{ backgroundColor: '#FFFDF6', paddingVertical: 14, paddingHorizontal: 20, maxWidth: '85%', transform: [{ rotate: '-2deg' }] }}>
                  <T v="note" center style={{ color: '#1F2A44', fontFamily: F.handBold, fontSize: 19 }}>{nb.title}</T>
                </View>
                <T v="note" center style={{ color: 'rgba(255,255,255,0.8)' }}>افتح الكشكول ←</T>
              </>
            ) : (
              <T v="note" center style={{ color: 'rgba(255,255,255,0.85)' }}>{done === total ? 'خلّصت الكشكول ده كله 🏆' : `لسه فيه ${arNum(total - done)} درس`}</T>
            )}
          </Pressable>
        ) : page === 1 ? (
          <View>
            <T v="h1" center style={{ fontSize: 26, lineHeight: 52 }}>الفهرس</T>
            {chapters.map((ch, i) => (
              <Pressable key={ch.num} accessibilityRole="button" onPress={() => { setPage(i + 2); sfx('flip'); }} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, minHeight: 34 }}>
                <T v="bold" c="margin">{arNum(ch.num)}.</T>
                <T v="body" numberOfLines={1} style={{ flexShrink: 1 }}>{ch.title}</T>
                <View style={{ flex: 1, borderBottomWidth: 1.5, borderStyle: 'dotted', borderColor: t.pencil }} />
                <T v="small" c="pencil">{arNum(ch.lessons.filter((l) => l.completedAt).length)}/{arNum(ch.lessons.length)}</T>
              </Pressable>
            ))}
          </View>
        ) : (
          <View>
            <T v="display" c="margin" style={{ position: 'absolute', left: 0, top: -6, opacity: 0.35 }}>{arNum(chapter.num)}</T>
            <T v="h2" style={{ paddingLeft: 30 }}>{chapter.title}</T>
            {chapter.lessons.map((l) => (
              <Pressable key={l.id} accessibilityRole="link" onPress={() => router.push(`/lesson/${l.id}`)} style={{ flexDirection: 'row-reverse', gap: 8, paddingVertical: 4 }}>
                <T v="body" c={l.completedAt ? 'greenPen' : 'pencil'}>{l.completedAt ? '✓' : '○'}</T>
                <T v="body" style={{ flex: 1 }}>{l.title}</T>
              </Pressable>
            ))}
          </View>
        )}
      </Animated.View>
      <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16 }}>
        <Btn title="اللي فاتت" icon="arrow-r" small variant="ghost" disabled={page === 0} onPress={() => go(-1)} />
        <T v="small" c="pencil">صفحة {arNum(page + 1)} من {arNum(count)}</T>
        <Btn title="الجاية" icon="arrow-l" small variant="ghost" disabled={page === count - 1} onPress={() => go(1)} />
      </View>
    </View>
  );
}

export default function Notebook() {
  const { id } = useLocalSearchParams();
  const t = useTheme();
  const nb = useStore((s) => s.notebooks.list.find((n) => n.id === id));
  const lessons = useStore((s) => s.notebooks.lessons);
  if (!nb) return <Redirect href="/books" />;
  const all = lessonsOf(nb, lessons);
  const done = all.filter((l) => l.completedAt).length;
  const chapters = [];
  for (const l of all) {
    let ch = chapters.find((c) => c.num === l.chapter);
    if (!ch) chapters.push((ch = { num: l.chapter, title: l.chapterTitle, lessons: [] }));
    ch.lessons.push(l);
  }
  const next = all.find((l) => !l.completedAt);
  const remove = async () => {
    if (await confirm('تشيل الكشكول ده من على الرف؟', 'الدروس والتقدم هيتمسحوا. كروت المراجعة هتفضل.', 'شيله')) {
      goTab('/books', '/notebook');
      removeNotebook(nb.id);
    }
  };
  return (
    <Page seed={nb.id}>
      <Back label="الرف" to="/books" />
      <MNote top={84}>{`${arNum(all.length ? Math.round((done / all.length) * 100) : 0)}٪`}</MNote>
      <T v="h1" style={{ lineHeight: 52 }}>{nb.title}</T>
      <T v="body" c="inkSoft">{nb.description}</T>

      <Book nb={nb} chapters={chapters} done={done} total={all.length} />

      <View style={{ alignItems: 'center', marginTop: 26 }}>
        {next ? (
          <Btn title={`${done ? 'كمّل' : 'ابدأ'}: ${next.title.length > 40 ? `${next.title.slice(0, 39)}…` : next.title}`} icon="pencil" variant="primary" onPress={() => router.push(`/lesson/${next.id}`)} />
        ) : (
          <View style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 4, borderColor: t.greenPen, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] }}>
            <T v="h2" center c="greenPen">خلص ✓</T>
          </View>
        )}
      </View>

      <View style={{ marginTop: 26 }}>
        <InkTitle>كل الدروس</InkTitle>
        {chapters.map((ch) => (
          <View key={ch.num} style={{ paddingTop: 6 }}>
            <T v="bold"><T v="bold" c="margin">{arNum(ch.num)}. </T>{ch.title}</T>
            {ch.lessons.map((l) => (
              <Pressable key={l.id} accessibilityRole="link" onPress={() => router.push(`/lesson/${l.id}`)} style={{ flexDirection: 'row-reverse', gap: 8, paddingRight: 14, minHeight: 34, alignItems: 'flex-start' }}>
                {l.completedAt ? <View style={{ paddingTop: 7 }}><Icon name="check" size={17} color={t.greenPen} width={2.4} /></View> : <T v="body" c="pencil">○</T>}
                <T v="body" c={l.completedAt ? 'inkSoft' : 'ink'} style={[{ flex: 1 }, l.completedAt && { textDecorationLine: 'line-through', textDecorationColor: t.margin }]}>{l.title}</T>
              </Pressable>
            ))}
          </View>
        ))}
      </View>

      <Pressable accessibilityRole="button" onPress={remove} hitSlop={8} style={{ alignSelf: 'center', marginTop: 28 }}>
        <T v="small" center c="pencil" style={{ textDecorationLine: 'underline' }}>شيل الكشكول من الرف</T>
      </Pressable>
    </Page>
  );
}
