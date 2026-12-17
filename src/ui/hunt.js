// "امسك إنت القلم الأحمر": كود فيه أخطاء مستخبية وإنت تعلّم عليها، وبعدين هامش يكشف الحقيقة.
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { arNum, timeAgo } from '../lib/ar';
import { sharePaper, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { HUNT_FOCUS, HUNT_LANGS, KIND_NAMES, checkHunt, startHunt } from '../lib/hunt';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { GridPaper } from './cards';
import { CodeLine, tokenize } from './code';
import { Writing } from './extras';
import { Score } from './score';
import { Btn, InkTitle, Sticker } from './sketch';
import { T } from './text';

const FOCUS_TONES = { all: 'hlYellow', bugs: 'hlPink', security: 'hlBlue', perf: 'hlGreen' };
const KIND_COLOR = { bug: '#C8102E', security: '#B83280', perf: '#C46A00' };

function Setup({ onStart, busy, hasKey }) {
  const [lang, setLang] = useState('php');
  const [focus, setFocus] = useState('all');
  return (
    <View style={{ marginTop: 14 }}>
      <T v="note" c="inkSoft">هامش هيدس لك كام Bug خبيث في كود حقيقي، وإنت تلاقيهم بالقلم الأحمر قبله.</T>
      <T v="small" style={{ paddingTop: 10 }}>اللغة</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 8, paddingVertical: 8 }}>
        {HUNT_LANGS.map((l, i) => (
          <View key={l} style={{ transform: [{ scaleX: -1 }] }}>
            <Sticker label={l} tone={['hlBlue', 'hlYellow', 'hlGreen', 'hlPink'][i % 4]} selected={lang === l} onPress={() => setLang(l)} />
          </View>
        ))}
      </ScrollView>
      <T v="small">نوع الأخطاء</T>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9, paddingTop: 8 }}>
        {Object.entries(HUNT_FOCUS).map(([k, label]) => <Sticker key={k} label={label} tone={FOCUS_TONES[k]} selected={focus === k} onPress={() => setFocus(k)} />)}
      </View>
      <View style={{ paddingTop: 16, alignItems: 'flex-end' }}>
        <Btn title="هات كود فيه أخطاء" icon="bug" variant="red" busy={busy} onPress={() => onStart({ lang, focus })} />
      </View>
      {!hasKey ? <T v="tiny" c="pencil" style={{ paddingTop: 8 }}>تحديات منسّقة جاهزة (ومن غير مفتاح AI) — حط مفتاح Gemini لو عايز تحديات جديدة كل مرة.</T> : null}
    </View>
  );
}

function Arena({ hunt, onSubmit, onSwap }) {
  const t = useTheme();
  const [picks, setPicks] = useState([]);
  const lines = tokenize(hunt.code, hunt.lang);
  const n = hunt.bugs.length;
  const toggle = (num) => {
    setPicks((p) => {
      if (p.includes(num)) { haptic('tap'); return p.filter((x) => x !== num); }
      if (p.length >= n + 2) { toast(`كفاية علامات — التحدي فيه ${arNum(n)} أخطاء بس!`, 'error'); return p; }
      sfx('pencil'); haptic('tap');
      return [...p, num];
    });
  };
  return (
    <View style={{ marginTop: 10 }}>
      <T v="h2">{hunt.title}</T>
      <T v="small" c="inkSoft">دوس على السطر اللي فيه غلط وعلّم عليه. في <T v="small" c="redPen" style={{ fontFamily: F.handBold }}>{arNum(n)}</T> أخطاء مستخبية.</T>
      <GridPaper style={{ paddingVertical: 8, paddingHorizontal: 0, marginTop: 8 }}>
        {lines.map((tokens, i) => {
          const num = i + 1;
          const on = picks.includes(num);
          return (
            <Pressable key={num} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`سطر ${num}`} onPress={() => toggle(num)} style={{ minHeight: 34, justifyContent: 'center', paddingHorizontal: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <T v="code" ltr c="pencil" style={{ width: 28, textAlign: 'right', marginRight: 8, opacity: 0.7 }}>{num}</T>
                <View style={[{ flex: 1, paddingVertical: 2, borderRadius: 14, borderWidth: 1.6, borderColor: on ? t.redPen : 'transparent' }, on && { backgroundColor: t.dark ? 'rgba(255,107,107,0.14)' : 'rgba(200,16,46,0.07)' }]}>
                  <CodeLine tokens={tokens} t={t} />
                </View>
              </View>
            </Pressable>
          );
        })}
      </GridPaper>
      <T v="note" c="inkSoft" style={{ paddingTop: 8 }}>علّمت {arNum(picks.length)} من {arNum(n)}</T>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 8 }}>
        <Btn title="سلّم الورقة" icon="pen-red" variant="red" onPress={() => onSubmit(picks)} />
        <Btn title="بدّل الكود" icon="refresh" small variant="ghost" onPress={onSwap} />
      </View>
    </View>
  );
}

function Outcome({ hunt, res, onAgain, onBack }) {
  const t = useTheme();
  const lines = tokenize(hunt.code, hunt.lang);
  const bugAt = (num) => res.bugs.find((b) => b.line === num);
  const share = () => {
    const top = res.bugs.find((b) => res.missed.includes(b.line)) || res.bugs[0];
    sharePaper({
      badge: `🕵️ امسك إنت القلم الأحمر · ${hunt.lang}`,
      title: hunt.title,
      score: `${res.score}/10`,
      verdict: res.found.length === res.bugs.length ? 'صدت كل الأخطاء!' : 'الأخطاء بتستخبى كويس 😅',
      body: `اكتشفت ${arNum(res.found.length)} من ${arNum(res.bugs.length)} أخطاء مستخبية في الكود!`,
      code: hunt.code,
      note: top ? `أهم غلطة (سطر ${top.line}): ${top.title}` : '',
      filename: `hamish-bughunt-${hunt.lang}.png`,
    });
  };
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 16, paddingBottom: 12 }}>
        <Score score={res.score} />
        <View style={{ flex: 1 }}>
          <T v="h2" c={res.found.length === res.bugs.length ? 'greenPen' : 'redPen'}>{res.found.length === res.bugs.length ? 'صدتهم كلهم! 🎯' : `صدت ${arNum(res.found.length)} من ${arNum(res.bugs.length)}`}</T>
          {res.xp ? <T v="small" c="inkSoft">+{arNum(res.xp)} XP</T> : null}
        </View>
      </View>

      {res.bugs.map((b) => {
        const got = res.found.includes(b.line);
        const color = got ? t.greenPen : t.redPen;
        return (
          <View key={b.line} style={{ marginBottom: 12, borderRightWidth: 3, borderColor: color, paddingRight: 10 }}>
            <T v="note" style={{ color, fontSize: 15.5, lineHeight: 27 }}>
              <T v="tiny" style={{ color, fontFamily: F.sansBold }}>[{got ? 'صُبتها ✓' : 'فاتتك!'} · {KIND_NAMES[b.kind] || b.kind} · سطر {arNum(b.line)}] </T>{b.title}
            </T>
            {b.why ? <T v="body" style={{ fontSize: 15, lineHeight: 27 }}>{b.why}</T> : null}
            {b.fix ? (
              <View style={{ backgroundColor: t.codeBg, borderRadius: 4, padding: 10, marginTop: 4 }}>
                <ScrollView horizontal>
                  <T v="code" ltr style={{ color: t.codeText, textAlign: 'left' }}>{b.fix.replace(/^```\w*\n?|```$/g, '')}</T>
                </ScrollView>
              </View>
            ) : null}
          </View>
        );
      })}
      {res.falseAlarms.map((l) => <T key={l} v="note" c="pencil" style={{ fontSize: 15, lineHeight: 27 }}>✗ سطر {arNum(l)} سليم — تخمين غلط (−١)</T>)}

      <GridPaper style={{ paddingVertical: 8, paddingHorizontal: 0, marginTop: 8 }}>
        {lines.map((tokens, i) => {
          const num = i + 1;
          const b = bugAt(num);
          const fa = res.falseAlarms.includes(num);
          const color = b ? (res.found.includes(num) ? t.greenPen : t.redPen) : fa ? t.pencil : null;
          return (
            <View key={num} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, minHeight: 26 }}>
              <T v="code" ltr c="pencil" style={{ width: 28, textAlign: 'right', marginRight: 8, opacity: 0.7 }}>{num}</T>
              <View style={[{ flex: 1, borderRadius: 14 }, color && { borderWidth: 1.6, borderColor: color, borderStyle: b && !res.found.includes(num) ? 'dashed' : 'solid' }]}>
                <CodeLine tokens={tokens} t={t} />
              </View>
            </View>
          );
        })}
      </GridPaper>

      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 14 }}>
        <Btn title="تحدي تاني" icon="bug" variant="red" onPress={onAgain} />
        <Btn title="قصّ الورقة وشاركها" icon="scissors" small variant="ghost" onPress={share} />
        <Btn title="رجوع" small variant="ghost" onPress={onBack} />
      </View>
    </View>
  );
}

export function HuntPanel() {
  const hasKey = useStore((s) => s.ai.hasKey);
  const list = useStore((s) => s.hunts.list);
  const [id, setId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const hunt = list.find((h) => h.id === id);
  const prefs = useState({ lang: 'php', focus: 'all' });

  const start = async (opts) => {
    setBusy(true);
    prefs[1](opts);
    try {
      const h = await startHunt({ ...opts, curatedOnly: !hasKey });
      setRes(null);
      setId(h.id);
      sfx('flip');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const submit = (picks) => {
    try {
      const r = checkHunt(hunt.id, picks);
      setRes(r);
      sfx('stamp'); haptic('success');
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const openOld = (h) => {
    setId(h.id);
    if (h.solvedAt) { try { setRes(checkHunt(h.id, [])); } catch { setRes(null); } } else setRes(null);
  };
  const reset = () => { setId(null); setRes(null); };

  if (busy) return <Writing label="هامش بيدس لك كام Bug خبيث في الكود... 🕵️" />;
  return (
    <View>
      {!hunt ? <Setup onStart={start} busy={busy} hasKey={hasKey} /> : res ? (
        <Outcome key={hunt.id} hunt={hunt} res={res} onAgain={() => start({ lang: hunt.lang, focus: prefs[0].focus })} onBack={reset} />
      ) : (
        <Arena key={hunt.id} hunt={hunt} onSubmit={submit} onSwap={() => start({ lang: hunt.lang, focus: prefs[0].focus })} />
      )}
      {list.length && !hunt ? (
        <View style={{ marginTop: 26 }}>
          <InkTitle>تحديات صيد الأخطاء السابقة</InkTitle>
          {list.slice(0, 8).map((h) => (
            <Pressable key={h.id} accessibilityRole="button" onPress={() => openOld(h)} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 48 }}>
              <View style={{ width: 40, height: 30, borderWidth: 2, borderColor: '#C8102E', borderRadius: 18, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
                <T v="note" center c="redPen" style={{ lineHeight: 24, fontFamily: F.handBold }}>{h.solvedAt ? arNum(h.score ?? 0) : '؟'}</T>
              </View>
              <T v="small" numberOfLines={1} style={{ flex: 1 }}>{h.title}</T>
              <T v="tiny" c="pencil">{h.lang} · {timeAgo(h.at)}</T>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
