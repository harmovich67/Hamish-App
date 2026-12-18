// «فكّرني» — اكتب إيه اللي تفتكره، اختار التاريخ والوقت، وهجيلك إشعار حتى لو التطبيق مقفول.
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { addDays, arNum, dayKey, fromKey } from '../lib/ar';
import { toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { notificationsGranted } from '../lib/notify';
import { addReminder, cancelReminder, clearFinished, customAt, dayLabel, fmtClock, finished, inLabel, pad2, pending, quickOptions, startCustom, whenLabel } from '../lib/remind';
import { useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Dashed, Empty, ICard } from '../ui/cards';
import { Icon } from '../ui/icons';
import { Back } from '../ui/nav';
import { Page } from '../ui/paper';
import { Btn, Chips, InkTitle, Sticker } from '../ui/sketch';
import { Field, T } from '../ui/text';

const DAYS_AHEAD = 45;

function useNow(ms = 20000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** زرار ± للساعة والدقيقة */
function Stepper({ label, text, onMinus, onPlus }) {
  const t = useTheme();
  const btn = (icon, onPress, name) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name} ${label}`}
      hitSlop={6}
      onPress={() => { haptic('tap'); onPress(); }}
      style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: t.paperWhite }}
    >
      <Icon name={icon} size={20} color={t.ink} />
    </Pressable>
  );
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <T v="tiny" center>{label}</T>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
        {btn('plus', onPlus, 'زوّد')}
        <T v="display" center style={{ fontSize: 32, lineHeight: 50, minWidth: 44, fontFamily: F.handBold }} accessibilityLiveRegion="polite">{text}</T>
        {btn('minus', onMinus, 'قلّل')}
      </View>
    </View>
  );
}

function CustomPicker({ value, onChange, now }) {
  const days = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, i) => dayLabel(fromKey(addDays(dayKey(new Date(now)), i)), new Date(now))), [now]);
  const set = (patch) => onChange({ ...value, ...patch });
  return (
    <View style={{ paddingTop: 4 }}>
      <T v="small">اليوم</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ transform: [{ scaleX: -1 }] }} contentContainerStyle={{ gap: 8, paddingVertical: 8, paddingHorizontal: 2 }} accessibilityLabel="اختار اليوم">
        {days.map((label, i) => (
          <View key={i} style={{ transform: [{ scaleX: -1 }] }}>
            <Sticker label={label} selected={value.dayOffset === i} onPress={() => set({ dayOffset: i })} />
          </View>
        ))}
      </ScrollView>
      <T v="small" style={{ paddingTop: 6 }}>الساعة</T>
      <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 14, alignItems: 'center', paddingVertical: 8 }}>
        <Stepper label="الساعة" text={arNum(value.hour12)} onPlus={() => set({ hour12: value.hour12 % 12 + 1 })} onMinus={() => set({ hour12: (value.hour12 + 10) % 12 + 1 })} />
        <T v="display" style={{ fontSize: 28, marginHorizontal: 2 }}>:</T>
        <Stepper label="الدقيقة" text={arNum(pad2(value.minute))} onPlus={() => set({ minute: (value.minute + 5) % 60 })} onMinus={() => set({ minute: (value.minute + 55) % 60 })} />
      </View>
      <Chips
        options={[{ value: 'am', label: 'الصبح · ص', emoji: '☀️' }, { value: 'pm', label: 'العصر / بالليل · م', emoji: '🌙' }]}
        value={value.pm ? 'pm' : 'am'}
        onChange={(v) => set({ pm: v === 'pm' })}
      />
    </View>
  );
}

function Row({ r, now, onCancel, done, onClear }) {
  return (
    <ICard title={whenLabel(r.at, new Date(now))} right={<T v="small" c={done ? 'greenPen' : 'inkSoft'}>{done ? 'اتفكّرت ✓' : inLabel(r.at, now)}</T>}>
      <T v="bold" style={{ fontSize: 17, lineHeight: 30, opacity: done ? 0.6 : 1 }}>{r.title}</T>
      <View style={{ flexDirection: 'row-reverse', paddingTop: 4 }}>
        {done
          ? <Btn title="امسح" icon="trash" small variant="ghost" onPress={() => onClear(r)} />
          : <Btn title="إلغاء التذكير" icon="x" small variant="ghost" onPress={() => onCancel(r)} />}
      </View>
    </ICard>
  );
}

export default function Remind() {
  const list = useStore((s) => s.remind.list);
  const now = useNow();
  const [title, setTitle] = useState('');
  const [choice, setChoice] = useState('m30');
  const [custom, setCustom] = useState(() => startCustom());
  const [busy, setBusy] = useState(false);
  const [granted, setGranted] = useState(true);
  useEffect(() => { notificationsGranted().then(setGranted); }, []);

  const quick = useMemo(() => quickOptions(now), [Math.floor(now / 60000)]); // eslint-disable-line react-hooks/exhaustive-deps
  const options = [...quick.map(({ value, label }) => ({ value, label })), { value: 'custom', label: 'تاريخ ووقت تاني…', emoji: '📅' }];
  const at = choice === 'custom' ? customAt(custom, now) : (quick.find((q) => q.value === choice) || quick[0]).at;
  const past = at < now + 15000;
  const upcoming = pending(list, now);
  const done = finished(list, now);

  const pick = (value) => {
    if (value === 'custom' && choice !== 'custom') {
      const q = quick.find((x) => x.value === choice);
      if (q) {
        const d = new Date(q.at);
        const h = d.getHours();
        setCustom({ dayOffset: Math.round((fromKey(dayKey(d)) - fromKey(dayKey(new Date(now)))) / 86400000), hour12: h % 12 === 0 ? 12 : h % 12, minute: Math.round(d.getMinutes() / 5) * 5 % 60, pm: h >= 12 });
      }
    }
    setChoice(value);
  };

  const save = async () => {
    if (past) return toast('الوقت ده عدّى — اختار وقت جاي.', 'error');
    setBusy(true);
    try {
      const r = await addReminder({ title, at });
      if (r.ok) {
        haptic('success');
        sfx('pencil');
        toast(`تمام ✓ هفكّرك ${whenLabel(r.reminder.at)}`);
        setTitle('');
        setGranted(true);
      } else if (r.reason === 'denied') {
        setGranted(false);
        toast('الإشعارات مقفولة — افتحها من إعدادات الموبايل.', 'error');
      } else if (r.reason === 'limit') toast('عندك تذكيرات كتير جداً — الغي شوية الأول.', 'error');
      else if (r.reason === 'past') toast('الوقت ده عدّى — اختار وقت جاي.', 'error');
      else toast('مقدرتش أظبط التذكير على الموبايل ده.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (r) => { haptic('light'); await cancelReminder(r.id); sfx('tear'); toast('اتلغى التذكير'); };

  return (
    <Page seed="remind">
      <Back label="رجوع" to="/me" />
      <T v="h1">فكّرني ⏰</T>
      <T v="note" c="inkSoft">اكتب إيه اللي تفتكره، واختار امتى — هيجيلك إشعار حتى لو قفلت التطبيق.</T>

      <View style={{ marginTop: 14 }}>
        <Field label="فكّرني بإيه؟" value={title} onChangeText={setTitle} maxLength={140} placeholder="مثلاً: راجع كروت الـ SQL" returnKeyType="done" onSubmitEditing={save} />
        <InkTitle color="inkBlue">امتى؟</InkTitle>
        <Chips options={options} value={choice} onChange={pick} />
        {choice === 'custom' ? <CustomPicker value={custom} onChange={setCustom} now={now} /> : null}

        <Dashed color={past ? 'redPen' : 'inkBlue'} style={{ marginTop: 14 }}>
          {past ? (
            <T v="note" c="redPen">الوقت ده عدّى — اختار وقت جاي.</T>
          ) : (
            <>
              <T v="small" c="inkSoft">هفكّرك</T>
              <T v="h2" c="inkBlue">{whenLabel(at, new Date(now))}</T>
              <T v="small" c="inkSoft">({inLabel(at, now)})</T>
            </>
          )}
        </Dashed>

        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 6, alignItems: 'center' }}>
          <Btn title="ظبّط التذكير" icon="bell" variant="primary" onPress={save} busy={busy} disabled={past} />
        </View>
        {!granted ? (
          <View style={{ paddingTop: 8 }}>
            <T v="small" c="redPen">إذن الإشعارات مقفول للتطبيق — من غيره التذكير مش هيوصل.</T>
            <View style={{ flexDirection: 'row-reverse', paddingTop: 6 }}>
              <Btn title="افتح إعدادات الموبايل" small variant="primary" onPress={() => Linking.openSettings()} />
            </View>
          </View>
        ) : null}
      </View>

      <View style={{ marginTop: 28 }}>
        <InkTitle>{`تذكيراتي${upcoming.length ? ` (${arNum(upcoming.length)})` : ''}`}</InkTitle>
        {upcoming.length ? (
          <View style={{ gap: 12, paddingTop: 8 }}>{upcoming.map((r) => <Row key={r.id} r={r} now={now} onCancel={cancel} />)}</View>
        ) : (
          <Empty emoji="⏰" title="مفيش تذكيرات جاية">اكتب حاجة فوق واختار وقتها.</Empty>
        )}
      </View>

      {done.length ? (
        <View style={{ marginTop: 22 }}>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
            <InkTitle color="greenPen">اتفكّرت قبل كده</InkTitle>
            <Btn title="امسح الكل" small variant="ghost" onPress={() => { clearFinished(); toast('اتمسحت'); }} />
          </View>
          <View style={{ gap: 12, paddingTop: 8 }}>{done.map((r) => <Row key={r.id} r={r} now={now} done onClear={(x) => cancelReminder(x.id)} />)}</View>
        </View>
      ) : null}
    </Page>
  );
}
