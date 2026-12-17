// جريدة الهامش
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { arDate, arNum, dayOfYear, isoWeek, timeAgo } from '../lib/ar';
import { makeWeekly } from '../lib/actions';
import { CATS } from '../lib/content';
import { toast } from '../lib/events';
import { digestPending, rankItems, refreshFeeds } from '../lib/feeds';
import { haptic, sfx } from '../lib/fx';
import { checkStickers } from '../lib/progress';
import { addCard } from '../lib/srs';
import { getState, update, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Empty, Sticky } from '../ui/cards';
import { Writing } from '../ui/extras';
import { Page } from '../ui/paper';
import { Btn, MNote } from '../ui/sketch';
import { T } from '../ui/text';
import { RedPill } from '../ui/thread';
import { forNews } from '../lib/redthread';
import { openNews } from './index';
import { router } from 'expo-router';

const TONES = { 'hl-yellow': 'hlYellow', 'hl-green': 'hlGreen', 'hl-blue': 'hlBlue', 'hl-pink': 'hlPink' };

function toggleSave(item) {
  const saved = !!getState().feeds.saved[item.url];
  haptic(saved ? 'tap' : 'success');
  sfx('pencil');
  update('feeds', (f) => {
    const next = { ...f.saved };
    if (saved) delete next[item.url];
    else next[item.url] = { ...item, savedAt: Date.now() };
    return { ...f, saved: next };
  });
  if (!saved) {
    if (item.summary) addCard(`إيه الجديد في: ${item.title.slice(0, 160)}؟`, item.summary, 'feed');
    toast('اتقصّت وبقت في قصاصاتك ✂');
    checkStickers();
  }
}

function Item({ item, saved }) {
  const t = useTheme();
  const rtl = /[\u0600-\u06FF]/.test(item.title);
  const thread = item.manual ? null : forNews(item);
  return (
    <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: t.rule }}>
      {item.mine ? <MNote top={16}>يخصك ✓</MNote> : null}
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
        <T v="small">{CATS[item.category]?.[0] || item.category}</T>
        <T v="small">·</T>
        <T v="small" numberOfLines={1} style={{ flexShrink: 1 }}>{item.source}</T>
        <T v="small">·</T>
        <T v="small">{timeAgo(item.ts)}</T>
        <T v="tiny" c="redPen" style={{ letterSpacing: 1 }}>{'●'.repeat(Math.max(1, Math.min(5, item.importance)))}</T>
      </View>
      <Pressable accessibilityRole="link" onPress={() => openNews(item)}>
        <T v="bold" ltr={!rtl} style={{ textAlign: rtl ? 'right' : 'left', lineHeight: 30 }}>{item.title}</T>
      </Pressable>
      {thread ? (
        <Pressable accessibilityRole="link" hitSlop={6} onPress={() => thread.href && router.push(thread.href)} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, minHeight: 34 }}>
          <RedPill />
          <T v="tiny" c="inkSoft" numberOfLines={1} style={{ flex: 1 }}>{thread.label}: «{thread.snippet}»</T>
        </Pressable>
      ) : null}
      {item.summary ? (
        <>
          <T v="body" c="inkSoft" style={{ fontSize: 15.5, lineHeight: 29 }}>{item.summary}</T>
          {item.why ? <T v="note" c="redPen" style={{ fontSize: 14.5 }}>← {item.why}</T> : null}
        </>
      ) : item.excerpt ? (
        <T v="small" ltr style={{ fontFamily: F.sans, fontSize: 13.5, lineHeight: 22 }} numberOfLines={4}>{item.excerpt}</T>
      ) : null}
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingTop: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, flex: 1, justifyContent: 'flex-start' }}>
          {item.tags.slice(0, 4).map((tag) => (
            <View key={tag} style={{ backgroundColor: t.hlBlue, borderRadius: 3, paddingHorizontal: 7 }}>
              <T v="tiny" ltr style={{ color: t.ink }}>{tag}</T>
            </View>
          ))}
        </View>
        <Btn title={saved ? '✂ محفوظة' : '✂ قصّها'} label={saved ? 'شيلها من القصاصات' : 'قصّها واحفظها'} small variant={saved ? 'primary' : 'ghost'} onPress={() => toggleSave(item)} />
      </View>
    </View>
  );
}

function Weekly({ data }) {
  const t = useTheme();
  return (
    <Sticky color="paperWhite" tilt={0}>
      <T v="small" c="pencil">الملخص الأسبوعي · {data.week}</T>
      <T v="h1" style={{ fontSize: 25, lineHeight: 46 }}>{data.headline}</T>
      {(data.top || []).map((x, i) => (
        <View key={i} style={{ flexDirection: 'row-reverse', gap: 8, paddingBottom: 8 }}>
          <T v="bold" style={{ fontSize: 15.5, lineHeight: 28 }}>{arNum(i + 1)}.</T>
          <View style={{ flex: 1 }}>
            <T v="body" style={{ fontSize: 15.5, lineHeight: 28 }}><T v="bold" style={{ fontSize: 15.5 }}>{x.title}</T> — {x.explain}</T>
            <T v="note" c="redPen" style={{ fontSize: 14.5 }}>← {x.action}</T>
          </View>
        </View>
      ))}
      {data.try_this ? <T v="body"><T v="bold" style={{ backgroundColor: t.hlYellow }}>جرّب الأسبوع ده:</T> {data.try_this}</T> : null}
      <T v="note" c="inkBlue">{data.closing}</T>
    </Sticky>
  );
}

export default function Gazette() {
  const t = useTheme();
  const feeds = useStore((s) => s.feeds);
  const stack = useStore((s) => s.profile.stack);
  const hasKey = useStore((s) => s.ai.hasKey);
  const [cat, setCat] = useState('all');
  const [limit, setLimit] = useState(25);
  const [busy, setBusy] = useState(null);
  const [weeklyBusy, setWeeklyBusy] = useState(false);
  const alive = useRef(true);

  const refresh = async () => {
    try {
      setBusy('بيجيب الجرايد');
      const r = await refreshFeeds({ onProgress: (d, n) => alive.current && setBusy(`بيجيب الجرايد ${arNum(d)}/${arNum(n)}`) });
      if (r.errors === r.sources) toast('مفيش مصدر رد — اتأكد من النت.', 'error');
      else if (r.added) toast(`${arNum(r.added)} خبر جديد 📰`);
      if (hasKey) {
        setBusy('هامش بيلخّص بالعربي');
        await digestPending(2);
      }
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  useEffect(() => {
    alive.current = true;
    if (Date.now() - getState().feeds.lastFetch > 2 * 3600000) refresh();
    else if (hasKey && getState().feeds.items.some((i) => !i.summary && !i.processed)) digestPending(1).catch(() => {});
    return () => { alive.current = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const clips = cat === 'clips';
  const week = Date.now() - 7 * 86400000;
  const all = clips
    ? Object.values(feeds.saved).sort((a, b) => b.savedAt - a.savedAt)
    : rankItems(feeds.items.filter((i) => i.ts > week && (cat === 'all' || i.category === cat)), stack);
  const shown = all.slice(0, limit);
  const tabs = [...Object.entries(CATS).map(([key, [label, tone]]) => ({ key, label, tone: TONES[tone] })), { key: 'clips', label: '✂ قصاصاتي', tone: 'sticky' }];

  return (
    <Page seed="gazette" onRefresh={refresh}>
      <View style={{ borderTopWidth: 4, borderBottomWidth: 4, borderColor: t.ink, paddingVertical: 3, marginTop: 4 }}>
        <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.ink, paddingVertical: 4 }}>
          <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
            <T v="tiny">العدد {arNum(dayOfYear() + 1)}</T>
            <T v="tiny">{arDate()}</T>
            <T v="tiny">السعر: ١٥ دقيقة من وقتك</T>
          </View>
          <T v="display" center style={{ fontSize: 42, lineHeight: 72 }}>جريدة الهامش</T>
          <T v="tiny" center>كل جديد في عالم السوفت وير — بالعربي</T>
          <T v="tiny" center c="pencil">آخر تحديث: {feeds.lastFetch ? timeAgo(feeds.lastFetch) : 'لسه'}</T>
        </View>
      </View>

      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginTop: 14 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
          {tabs.map((x) => (
            <Pressable key={x.key} accessibilityRole="tab" accessibilityState={{ selected: cat === x.key }} onPress={() => { haptic('tap'); setCat(x.key); setLimit(25); }} style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 10, transform: [{ scaleX: -1 }] }}>
              {cat === x.key ? <View style={{ position: 'absolute', left: 2, right: 2, top: 14, bottom: 8, backgroundColor: t[x.tone], borderRadius: 3, transform: [{ rotate: '-1.5deg' }] }} /> : null}
              <T v="note" center style={{ fontSize: 15.5, fontFamily: cat === x.key ? F.handBold : F.hand }}>{x.label}</T>
            </Pressable>
          ))}
        </ScrollView>
        <Btn icon="refresh" iconOnly label="هات الجديد" small busy={!!busy} onPress={refresh} />
      </View>
      {busy ? <Writing label={busy} /> : null}
      <Pressable accessibilityRole="link" onPress={() => router.push('/share')} style={{ minHeight: 40, justifyContent: 'center' }}>
        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>✂ قصّ رابط خارجي بإيدك</T>
      </Pressable>

      {cat === 'all' ? (
        <View style={{ marginTop: 8 }}>
          {feeds.weekly ? <Weekly data={feeds.weekly} /> : null}
          {hasKey && feeds.weekly?.week !== isoWeek() && feeds.items.length ? (
            <View style={{ alignItems: 'flex-end', paddingVertical: 8 }}>
              <Btn title="اكتبلي ملخص الأسبوع" icon="sparkle" small variant="ghost" busy={weeklyBusy} onPress={async () => { setWeeklyBusy(true); try { await makeWeekly(); } catch (e) { toast(e.message, 'error'); } finally { setWeeklyBusy(false); } }} />
            </View>
          ) : null}
        </View>
      ) : null}

      {!shown.length && !busy ? (
        clips ? <Empty emoji="✂️" title="مفيش قصاصات لسه">دوس «قصّها» على أي خبر عشان تحفظه.</Empty> : (
          <Empty emoji="📰" title="الجريدة لسه ما اتطبعتش">
            محتاجة نت مرة واحدة.
          </Empty>
        )
      ) : null}
      {!shown.length && !busy && !clips ? <View style={{ alignItems: 'center' }}><Btn title="اطبعها دلوقتي" icon="refresh" variant="primary" onPress={refresh} /></View> : null}
      {shown.map((item) => <Item key={item.url} item={clips ? { ...item, mine: false } : item} saved={!!feeds.saved[item.url]} />)}
      {all.length > shown.length ? (
        <View style={{ alignItems: 'center', paddingTop: 18 }}><Btn title={`اقلب الصفحة (${arNum(all.length - shown.length)} كمان)`} small variant="ghost" onPress={() => setLimit((l) => l + 25)} /></View>
      ) : null}
      {!hasKey && shown.length && !clips ? <T v="small" center c="pencil" style={{ paddingTop: 12 }}>حط مفتاح Gemini وهامش يلخّص لك كل خبر بالعربي.</T> : null}
    </Page>
  );
}
