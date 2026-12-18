// موسوعة هامش: كل المصطلحات (بتشتغل من غير نت)، بحث، أقسام، تظليلاتك، ومصطلحاتك اللي هامش شرحهالك.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { arNum } from '../lib/ar';
import { haptic } from '../lib/fx';
import { allHighlights, removeHighlight } from '../lib/highlights';
import { openTerm } from '../lib/termbus';
import { allEntries, CATS, getEntry, search } from '../lib/wiki';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Empty, ICard } from '../ui/cards';
import { copyText } from '../ui/code';
import { Back } from '../ui/nav';
import { confirm } from '../ui/overlays';
import { Page } from '../ui/paper';
import { Btn, Chips } from '../ui/sketch';
import { EntryView } from '../ui/termsheet';
import { Field, T } from '../ui/text';

const PAGE = 40;

function Row({ e, onPress }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${e.term}: ${e.short}`} onPress={onPress}
      style={({ pressed }) => ({ paddingVertical: 10, borderBottomWidth: 1, borderColor: t.rule, opacity: pressed ? 0.7 : 1, gap: 2 })}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
        <T v="bold" ltr style={{ backgroundColor: t.hlYellow, paddingHorizontal: 4 }}>{e.term}</T>
        {e.ar ? <T v="small" c="inkSoft" numberOfLines={1} style={{ flex: 1 }}>{e.ar}</T> : null}
      </View>
      <T v="small" numberOfLines={2}>{e.short}</T>
    </Pressable>
  );
}

function Highlights() {
  const t = useTheme();
  const hl = useStore((s) => s.wiki.hl);
  const list = useMemo(() => allHighlights({ wiki: { hl } }), [hl]);
  if (!list.length) {
    return (
      <Empty emoji="🖍" title="لسه مظللتش حاجة">
        <T v="note" center>اضغط ضغطة طويلة على أي كلام في الدروس أو ردود هامش، واختار لون من «ظلّل» — هيتحفظ هنا.</T>
      </Empty>
    );
  }
  return list.map((h) => (
    <View key={h.id} style={{ borderRightWidth: 5, borderColor: t[h.color], paddingRight: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.rule, gap: 6 }}>
      <T v="body" style={{ backgroundColor: t[h.color], alignSelf: 'flex-end', paddingHorizontal: 4 }}>{h.text}</T>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
        <Btn title="اسأل هامش" icon="send" small variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { sel: h.text, t: String(Date.now()) } })} />
        <Btn title="انسخ" icon="copy" small variant="ghost" onPress={() => copyText(h.text)} />
        {h.path && h.path !== '/wiki' ? <Btn title="روح لمكانه" small variant="ghost" onPress={() => router.push(h.path)} /> : null}
        <Btn title="امسح" icon="trash" small variant="ghost" onPress={async () => { if (await confirm('تمسح التظليل ده؟', h.text.slice(0, 80), 'امسح')) removeHighlight(h.key, h.id); }} />
      </View>
    </View>
  ));
}

export default function Wiki() {
  const params = useLocalSearchParams();
  const learned = useStore((s) => s.wiki.learned);
  const hlCount = useStore((s) => Object.values(s.wiki.hl).reduce((n, l) => n + l.length, 0));
  const recent = useStore((s) => s.wiki.recent);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState(params.tab === 'hl' ? 'hl' : 'all');
  const [cat, setCat] = useState('all');
  const [limit, setLimit] = useState(PAGE);
  const entries = useMemo(() => allEntries(), [learned]); // eslint-disable-line react-hooks/exhaustive-deps
  const mineCount = Object.keys(learned).length;

  const detail = params.id ? getEntry(String(params.id)) : null;
  if (detail) {
    return (
      <Page seed={`wiki-${detail.id}`}>
        <Back label="الموسوعة" to="/wiki" />
        <View style={{ paddingTop: 8 }}><EntryView e={detail} inPage /></View>
      </Page>
    );
  }

  const results = q.trim() ? search(q, 30).map((r) => r.e) : null;
  const cats = [...new Set(entries.map((e) => e.cat))];
  const list = results || (tab === 'mine' ? entries.filter((e) => e.mine) : tab === 'recent' ? (recent || []).map(getEntry).filter(Boolean) : entries.filter((e) => cat === 'all' || e.cat === cat));
  const open = (e) => { haptic('tap'); openTerm(e.id); };

  return (
    <Page seed="wiki">
      <Back label="رجوع" />
      <T v="h1">موسوعة هامش 📚</T>
      <T v="note" c="inkSoft">{arNum(entries.length)} مصطلح بالعامية — بتشتغل من غير نت وبترد فوراً. أي كلمة متظللة في التطبيق تضغط عليها تفتح هنا.</T>
      <Field value={q} onChangeText={(v) => { setQ(v); setLimit(PAGE); }} placeholder="دوّر: closure، الفرق بين SQL و NoSQL، JWT…" accessibilityLabel="دوّر في الموسوعة" style={{ marginTop: 10 }} />
      {!results ? (
        <Chips
          value={tab}
          onChange={(v) => { setTab(v); setLimit(PAGE); }}
          options={[
            { value: 'all', label: 'المصطلحات' },
            { value: 'hl', label: `تظليلاتي (${arNum(hlCount)})` },
            { value: 'mine', label: `مصطلحاتي (${arNum(mineCount)})` },
            { value: 'recent', label: 'شفتها قريب' },
          ]}
        />
      ) : null}
      {!results && tab === 'all' ? (
        <Chips value={cat} onChange={(v) => { setCat(v); setLimit(PAGE); }} options={[{ value: 'all', label: 'الكل', tone: 'hlBlue' }, ...cats.map((c) => ({ value: c, label: CATS[c] || c, tone: 'hlBlue' }))]} />
      ) : null}
      <ICard title={results ? `نتايج «${q.trim()}»` : tab === 'hl' ? 'تظليلاتي' : tab === 'mine' ? 'مصطلحات هامش شرحهالك' : tab === 'recent' ? 'شفتها قريب' : cat === 'all' ? 'كل المصطلحات' : CATS[cat]} style={{ marginTop: 10 }}>
        {!results && tab === 'hl' ? <Highlights /> : list.length ? (
          <>
            {list.slice(0, limit).map((e) => <Row key={e.id} e={e} onPress={() => open(e)} />)}
            {list.length > limit ? <View style={{ alignItems: 'center', paddingTop: 10 }}><Btn title={`اعرض أكتر (${arNum(list.length - limit)})`} small variant="ghost" onPress={() => setLimit((l) => l + PAGE)} /></View> : null}
          </>
        ) : (
          <T v="note" c="inkSoft">
            {results ? 'ملقتش حاجة — جرّب اسم المصطلح بالإنجليزي، أو اسأل هامش.' : tab === 'mine' ? 'لما تضغط على كلمة مش في الموسوعة وتخلي هامش يشرحها، بتتحفظ هنا وبعد كده تطلع فوراً.' : 'لسه مفتحتش مصطلحات.'}
          </T>
        )}
        {results ? <View style={{ alignItems: 'flex-end', paddingTop: 10 }}><Btn title="اسأل هامش بدل كده" icon="send" small variant="primary" onPress={() => router.push({ pathname: '/ask', params: { q: q.trim() } })} /></View> : null}
      </ICard>
      <T v="tiny" c="pencil" center style={{ paddingTop: 12, fontFamily: F.hand }}>تعرف إن المصطلح متظلل ومتسطّر = تقدر تضغط عليه 👆</T>
    </Page>
  );
}
