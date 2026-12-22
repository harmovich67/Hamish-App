// أنا: غلاف الكشكول، الأرقام، خريطة المهارات، الستيكرز، الخطة، والإعدادات
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { arNum, dayKey, seeded } from '../lib/ar';
import { makePlan } from '../lib/actions';
import { exportData, importData } from '../lib/backup';
import { FIELDS, LEVELS, STACK_CHOICES, STICKERS } from '../lib/content';
import { sharePaper, toast } from '../lib/events';
import { sourceList } from '../lib/feeds';
import { haptic, sfx } from '../lib/fx';
import { messageFor } from '../lib/aierr';
import { activeModelLabel, checkKey, clearCool, filterCleanModels } from '../lib/gemini';
import { getKey, setKey } from '../lib/key';
import { fmtHour, hourFor, notificationsGranted, syncNotifications, testNotification } from '../lib/notify';
import { currentStreak } from '../lib/progress';
import { replaceAll, update, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { Dashed, GridPaper, ICard, Sticky } from '../ui/cards';
import { Ruler, Signature, Writing } from '../ui/extras';
import { Icon } from '../ui/icons';
import { confirm } from '../ui/overlays';
import { Page } from '../ui/paper';
import { SkillMap, skillNodes } from '../ui/skillmap';
import { Btn, Chips, InkTitle, MNote, Sticker, STICKER_TONES } from '../ui/sketch';
import { Field, T } from '../ui/text';

const Section = ({ title, color, note, mark, children }) => (
  <View style={{ marginTop: 28 }}>
    {mark ? <MNote top={4}>{mark}</MNote> : null}
    <InkTitle color={color}>{title}</InkTitle>
    {note ? <T v="small">{note}</T> : null}
    {children}
  </View>
);

const Label = ({ children }) => <T v="small" style={{ paddingTop: 12, paddingBottom: 4 }}>{children}</T>;

function Cover({ profile, stickers, notebooks }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 6, backgroundColor: t.cover1, borderTopLeftRadius: 6, borderBottomLeftRadius: 6, borderTopRightRadius: 16, borderBottomRightRadius: 16, padding: 18, boxShadow: `-5px 10px 18px -8px ${t.shadow}` }}>
      <View style={{ position: 'absolute', right: 9, top: 9, bottom: 9, borderRightWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.4)' }} />
      <View style={{ flexDirection: 'row', gap: 4, minHeight: Object.keys(stickers).length ? 36 : 4, paddingLeft: 4 }}>
        {Object.keys(stickers).slice(0, 4).map((code) => (
          <T key={code} style={{ fontSize: 26, lineHeight: 36, transform: [{ rotate: `${seeded(code, -20, 20)}deg` }] }}>{STICKERS[code]?.[0]}</T>
        ))}
      </View>
      <View style={{ backgroundColor: '#FFFDF6', borderRadius: 3, padding: 14, marginTop: 6, transform: [{ rotate: '-1deg' }] }}>
        <T v="small" style={{ color: '#4B5670' }}>هذا الكشكول ملك:</T>
        <T v="h1" style={{ color: '#1F2A44', fontFamily: F.ruqaa, fontSize: 30, lineHeight: 52 }}>{profile.name}</T>
        <T v="small" style={{ color: '#4B5670' }}>{FIELDS[profile.field] || profile.field} · {LEVELS[profile.level]}</T>
        {profile.signature?.length ? <View style={{ alignSelf: 'flex-start' }}><Signature strokes={profile.signature} width={130} height={49} color="#233F8A" /></View> : null}
      </View>
      <T v="note" style={{ color: '#fff', paddingTop: 12 }}>الكشكول رقم {arNum(notebooks + 1)} — سنة {arNum(new Date().getFullYear())}</T>
      {profile.goal ? <T v="small" style={{ color: 'rgba(255,255,255,0.85)' }}>الهدف: {profile.goal}</T> : null}
    </View>
  );
}

function Stats({ items }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', marginTop: 22, rowGap: 10 }}>
      {items.map(([n, label], i) => (
        <View key={label} style={{ width: '33.33%', paddingHorizontal: 4 }}>
          <View style={{ backgroundColor: t.paperWhite, borderRadius: 4, paddingVertical: 8, alignItems: 'center', transform: [{ rotate: `${i % 2 ? 0.8 : -0.8}deg` }], boxShadow: `0px 5px 10px -7px ${t.shadow}` }}>
            <T v="h1" center c="inkBlue" style={{ lineHeight: 40 }}>{arNum(n)}</T>
            <T v="tiny" center style={{ lineHeight: 18 }}>{label}</T>
          </View>
        </View>
      ))}
    </View>
  );
}

function PageMeter({ xp }) {
  const t = useTheme();
  const page = Math.floor(xp / 100) % 50;
  const rows = Array.from({ length: 5 }, (_, r) => Array.from({ length: 10 }, (__, c) => r * 10 + c));
  return (
    <View accessibilityLabel={`صفحة ${page + 1} من ٥٠`} accessible>
      <View style={{ paddingTop: 10, gap: 5 }}>
        {rows.map((row) => (
          <View key={row[0]} style={{ flexDirection: 'row-reverse', gap: 5 }}>
            {row.map((i) => (
              <View key={i} style={{ flex: 1, aspectRatio: 0.72, borderRadius: 2, borderWidth: 1.2, borderColor: i <= page ? t.inkBlue : t.rule, backgroundColor: i < page ? t.inkBlue : t.paperWhite, overflow: 'hidden', justifyContent: 'flex-end' }}>
                {i === page ? <View style={{ height: `${xp % 100}%`, backgroundColor: t.inkBlue, opacity: 0.55 }} /> : null}
              </View>
            ))}
          </View>
        ))}
      </View>
      <T v="note" c="inkBlue" style={{ paddingTop: 6 }}>صفحة {arNum(page + 1)} من ٥٠</T>
    </View>
  );
}

function Plan({ plan, hasKey }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const make = async () => {
    if (!hasKey) return toast('الخطة محتاجة مفتاح Gemini.', 'error');
    setBusy(true);
    try {
      await makePlan();
      sfx('flip');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  const toggle = (key) => {
    haptic('light');
    update('me', (m) => ({ ...m, plan: { ...m.plan, done: { ...m.plan.done, [key]: !m.plan.done?.[key] } } }));
  };
  return (
    <Section title="خطة أول ٣٠ يوم" color="greenPen">
      {plan ? (
        <>
          <GridPaper style={{ marginTop: 12, padding: 12 }}>
            {(plan.weeks || []).map((w, wi) => (
              <View key={wi} style={{ paddingBottom: 10 }}>
                <T v="bold">الأسبوع {arNum(wi + 1)}: {w.theme}</T>
                {(w.days || []).map((d) => {
                  const key = `${wi}-${d.day}`;
                  const ok = !!plan.done?.[key];
                  return (
                    <Pressable key={key} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} onPress={() => toggle(key)} style={{ flexDirection: 'row-reverse', gap: 8, alignItems: 'flex-start', minHeight: 36, paddingVertical: 3 }}>
                      <T v="note" c={ok ? 'greenPen' : 'pencil'} style={{ width: 52, fontSize: 14 }}>{ok ? '✓' : '○'} يوم {arNum(d.day)}</T>
                      <T v="body" style={[{ flex: 1, fontSize: 14.5, lineHeight: 25 }, ok && { textDecorationLine: 'line-through', color: t.inkSoft }]}>{d.task} <T v="tiny" c="pencil">({arNum(d.minutes)} د)</T></T>
                    </Pressable>
                  );
                })}
                <T v="note" c="redPen">🏁 {w.milestone}</T>
              </View>
            ))}
          </GridPaper>
          {plan.suggested_notebooks?.length ? (
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, alignItems: 'center', paddingTop: 12 }}>
              <T v="small">كشاكيل مقترحة:</T>
              {plan.suggested_notebooks.map((s, i) => <Sticker key={s} label={s} tone={STICKER_TONES[i % 4]} onPress={() => router.push('/books')} />)}
            </View>
          ) : null}
        </>
      ) : null}
      {busy ? <Writing label="هامش بيرسم الخطة" /> : (
        <View style={{ alignItems: 'flex-end', paddingTop: 12 }}>
          <Btn title={plan ? 'اعمل خطة جديدة' : 'اعملي خطة'} icon="sparkle" small variant={plan ? 'ghost' : 'primary'} onPress={make} />
        </View>
      )}
    </Section>
  );
}

function Settings({ profile }) {
  const set = (patch) => update('profile', patch);
  const [granted, setGranted] = useState(true);
  useEffect(() => { notificationsGranted().then(setGranted); }, [profile.reminders]);
  const remind = async (patch) => {
    const next = { ...profile, ...patch };
    set(patch);
    try {
      const r = await syncNotifications({ ask: !!next.reminders });
      setGranted(r.granted || !next.reminders);
      if (next.reminders && !r.granted) {
        set({ reminders: false });
        toast('الإشعارات مقفولة — افتحها من إعدادات الموبايل.', 'error');
        return;
      }
      if ('reminders' in patch) toast(patch.reminders ? `هفكّرك كل يوم الساعة ${fmtHour(hourFor(next))} ⏰` : 'وقّفت الإشعارات');
    } catch (e) {
      toast('مقدرتش أظبط الإشعارات على الموبايل ده.', 'error');
    }
  };
  const tryNow = async () => {
    try {
      const ok = await testNotification(profile.name);
      toast(ok ? 'هيجيلك إشعار بعد ٣ ثواني — اطلع من التطبيق وشوفه 👀' : 'الإذن مقفول — افتحه من إعدادات الموبايل.', ok ? 'info' : 'error');
    } catch (e) {
      toast('مقدرتش أبعت إشعار تجربة.', 'error');
    }
  };
  return (
    <Section title="الإعدادات" mark="⚙">
      <Field label="الاسم" value={profile.name} onChangeText={(v) => set({ name: v })} maxLength={60} style={{ marginTop: 10 }} />
      <Field label="الهدف" value={profile.goal} onChangeText={(v) => set({ goal: v })} maxLength={200} />
      <Label>المجال</Label>
      <Chips options={Object.entries(FIELDS).map(([value, label]) => ({ value, label }))} value={profile.field} onChange={(field) => set({ field })} />
      <Label>المستوى</Label>
      <Ruler value={profile.level} onChange={(level) => set({ level })} labels={LEVELS} />
      <Label>الستاك</Label>
      <Chips multi options={Object.entries(STACK_CHOICES).map(([value, label]) => ({ value, label }))} value={profile.stack} onChange={(stack) => set({ stack })} />
      <Label>الإضاءة</Label>
      <Chips options={[{ value: 'system', label: 'زي الجهاز', emoji: '📱' }, { value: 'light', label: 'كشكول الصبح', emoji: '☀️' }, { value: 'dark', label: 'كشكول بالليل', emoji: '🌙' }]} value={profile.theme} onChange={(theme) => set({ theme })} />
      <Label>وقت المذاكرة</Label>
      <Chips options={[{ value: 15, label: '١٥ د' }, { value: 30, label: '٣٠ د' }, { value: 60, label: 'ساعة' }]} value={profile.dailyMinutes} onChange={(dailyMinutes) => set({ dailyMinutes })} />
      <View style={{ paddingTop: 10 }}>
        <Chips options={[{ value: 'morning', label: 'الصبح', emoji: '☀️' }, { value: 'evening', label: 'بالليل', emoji: '🌙' }]} value={profile.studyTime} onChange={(studyTime) => remind({ studyTime, remindHour: null })} />
      </View>
      <Label>الموبايل</Label>
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9 }}>
        <Sticker emoji="⏰" label="الإشعارات" tone="hlGreen" selected={profile.reminders} onPress={() => remind({ reminders: !profile.reminders })} />
        <Sticker emoji="📳" label="اهتزاز" tone="hlBlue" selected={profile.haptics} onPress={() => set({ haptics: !profile.haptics })} />
        <Sticker emoji="🔊" label="أصوات الورق والقلم" selected={profile.sfx} onPress={() => { set({ sfx: !profile.sfx }); if (!profile.sfx) setTimeout(() => sfx('flip'), 60); }} />
      </View>
      <View style={{ flexDirection: 'row-reverse', paddingTop: 12 }}>
        <Btn title="فكّرني بحاجة (تاريخ ووقت)" icon="bell" small variant="primary" onPress={() => router.push('/remind')} />
      </View>
      {profile.reminders ? (
        <View>
          <Label>الساعة اللي أفكّرك فيها</Label>
          <Chips options={[8, 9, 12, 15, 18, 21, 22].map((h) => ({ value: h, label: fmtHour(h) }))} value={hourFor(profile)} onChange={(remindHour) => remind({ remindHour })} />
          <Label>إيه اللي يفكّرني؟</Label>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 9 }}>
            <Sticker emoji="📄" label="صفحة النهارده" tone="hlYellow" selected={profile.nDaily !== false} onPress={() => remind({ nDaily: profile.nDaily === false })} />
            <Sticker emoji="🗂️" label="كروت مستنية" tone="hlGreen" selected={profile.nReview !== false} onPress={() => remind({ nReview: profile.nReview === false })} />
            <Sticker emoji="🔥" label="حماية الستريك" tone="hlPink" selected={profile.nStreak !== false} onPress={() => remind({ nStreak: profile.nStreak === false })} />
            <Sticker emoji="🎤" label="سؤال إنترفيو" tone="hlBlue" selected={!!profile.nInterview} onPress={() => remind({ nInterview: !profile.nInterview })} />
          </View>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 12 }}>
            <Btn title="جرّب إشعار دلوقتي" icon="sparkle" small variant="ghost" onPress={tryNow} />
            {!granted ? <Btn title="افتح إعدادات الموبايل" small variant="primary" onPress={() => Linking.openSettings()} /> : null}
          </View>
          {!granted ? <T v="small" c="redPen">إذن الإشعارات مقفول للتطبيق — افتح إعدادات الموبايل وفعّله.</T> : null}
        </View>
      ) : null}
    </Section>
  );
}

function Sources() {
  const t = useTheme();
  const feeds = useStore((s) => s.feeds);
  const stack = useStore((s) => s.profile.stack);
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('article');
  const sources = useMemo(() => sourceList(), [feeds.custom, stack]);
  const on = sources.filter((s) => !feeds.off[s.url]).length;

  const toggle = (s) => update('feeds', (f) => {
    const off = { ...f.off };
    if (off[s.url]) delete off[s.url];
    else off[s.url] = true;
    return { ...f, off };
  });
  const add = () => {
    const clean = url.trim();
    if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(clean)) return toast('اكتب رابط RSS كامل يبدأ بـ https://', 'error');
    if (sources.some((s) => s.url === clean)) return toast('المصدر ده عندك قبل كده');
    let host = clean;
    try { host = new URL(clean).hostname.replace(/^www\./, ''); } catch { /* keep */ }
    update('feeds', (f) => ({ ...f, custom: [...f.custom, { name: name.trim() || host, url: clean, category, tags: [] }], lastFetch: 0 }));
    setUrl('');
    setName('');
    toast('المصدر اتضاف — هيظهر في الجريدة 📰');
  };

  return (
    <Section title="مصادر الجريدة" color="inkBlue">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} style={{ minHeight: 40, justifyContent: 'center' }}>
        <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>{open ? 'اقفل القايمة' : `${arNum(on)} مصدر شغال من ${arNum(sources.length)} — اعرضهم`}</T>
      </Pressable>
      {open ? sources.map((s) => (
        <View key={s.url} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: !feeds.off[s.url] }} accessibilityLabel={s.name} onPress={() => toggle(s)} style={{ flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 8, minHeight: 40 }}>
            <T v="body" c={feeds.off[s.url] ? 'pencil' : 'greenPen'}>{feeds.off[s.url] ? '○' : '✓'}</T>
            <T v="small" ltr numberOfLines={1} style={{ flex: 1, textAlign: 'right', color: t.ink }}>{s.name}</T>
            {feeds.status[s.url] && feeds.status[s.url] !== 'ok' ? <T v="small" c="redPen">⚠</T> : null}
          </Pressable>
          {s.custom ? (
            <Btn icon="trash" iconOnly small variant="ghost" label="امسح المصدر" onPress={async () => { if (await confirm('تمسح المصدر؟', s.name)) update('feeds', (f) => ({ ...f, custom: f.custom.filter((c) => c.url !== s.url) })); }} />
          ) : null}
        </View>
      )) : null}
      <ICard title="ضيف مصدر (RSS / Atom)" right={<Icon name="plus" size={20} />}>
        <Field value={url} onChangeText={setUrl} ltr placeholder="https://example.com/feed.xml" autoCapitalize="none" autoCorrect={false} keyboardType="url" accessibilityLabel="رابط المصدر" />
        <Field value={name} onChangeText={setName} placeholder="الاسم" maxLength={80} accessibilityLabel="اسم المصدر" />
        <Chips options={[['article', 'مقالات'], ['news', 'أخبار'], ['release', 'إصدارات'], ['tool', 'أدوات'], ['security', 'أمن'], ['ai', 'AI']].map(([value, label]) => ({ value, label }))} value={category} onChange={setCategory} />
        <View style={{ alignItems: 'flex-start', paddingTop: 10 }}><Btn title="ضيف" small variant="blue" onPress={add} /></View>
      </ICard>
    </Section>
  );
}

function Brain() {
  const ai = useStore((s) => s.ai);
  const [key, setKeyText] = useState('');
  const [key2, setKey2Text] = useState('');
  const [busy, setBusy] = useState(false);
  const [busy2, setBusy2] = useState(false);
  const usage = ai.usage[dayKey()] || { calls: 0, in: 0, out: 0 };
  const cooled = Object.entries(ai.cool || {}).filter(([, until]) => until > Date.now()).length;

  const save = async () => {
    const value = key.trim();
    if (value.length < 20) return toast('المفتاح شكله ناقص — انسخه كله.', 'error');
    setBusy(true);
    try {
      await setKey(value);
      await checkKey();
      setKeyText('');
      haptic('success');
      toast('هامش صحي ✨ المفتاح شغال.');
    } catch (e) {
      if (e.kind === 'badkey') await setKey('');
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveBackup = async () => {
    const value = key2.trim();
    if (value.length < 20) return toast('المفتاح شكله ناقص — انسخه كله.', 'error');
    if (value === (await getKey(0))) return toast('ده نفس المفتاح الأساسي — هات مفتاح من مشروع تاني.', 'error');
    setBusy2(true);
    try {
      await setKey(value, 1);
      await checkKey(1);
      setKey2Text('');
      haptic('success');
      toast('المفتاح الاحتياطي اتحفظ ✓ هيشتغل لو الأساسي خلص رصيده.');
    } catch (e) {
      if (e.kind === 'badkey') await setKey('', 1);
      toast(e.message, 'error');
    } finally {
      setBusy2(false);
    }
  };

  return (
    <Section title="مخ هامش (Gemini)" color="cover4">
      <T v="body">الحالة: {ai.hasKey ? <T v="body" c="greenPen">✓ متوصل</T> : <T v="body" c="redPen">✗ مفيش مفتاح</T>}</T>
      {!ai.hasKey ? (
        <Dashed>
          <T v="note" c="redPen" style={{ fontSize: 15.5, lineHeight: 28 }}>هات مفتاح مجاني من Google AI Studio، انسخه والصقه هنا. بيتحفظ مشفّر على موبايلك بس.</T>
        </Dashed>
      ) : null}
      <Field label={ai.hasKey ? 'غيّر المفتاح' : 'المفتاح'} value={key} onChangeText={setKeyText} ltr secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="AIza…" style={{ marginTop: 10 }} />
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 }}>
        <Btn title="احفظ المفتاح" small variant="primary" busy={busy} onPress={save} />
        <Btn title="هات مفتاح" icon="external" small variant="ghost" onPress={() => Linking.openURL('https://aistudio.google.com/apikey')} />
        {ai.hasKey ? <Btn title="شيل المفتاح" small variant="ghost" onPress={async () => { if (await confirm('تشيل المفتاح من الموبايل؟', 'هامش هيقف لحد ما تحط واحد تاني.', 'شيله')) setKey(''); }} /> : null}
      </View>
      {ai.hasKey ? (
        <View style={{ paddingTop: 10 }}>
          {(() => {
            const cleanModels = filterCleanModels(ai.available || []);
            const choices = cleanModels.length ? cleanModels : ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
            const currentModel = activeModelLabel();
            return (
              <>
                <T v="small">الموديل الشغال: <T v="code" ltr>{currentModel}</T>{ai.auto !== false ? ' (تلقائي — الأولوية لـ 3.5-flash-lite)' : ' (مثبّت يدوياً)'}</T>
                <View style={{ paddingTop: 6, paddingBottom: 4 }}>
                  <T v="tiny" c="pencil" style={{ paddingBottom: 4 }}>اختيار الموديل (المضمون بس):</T>
                  <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
                    <Sticker
                      label="تلقائي (3.5-flash-lite)"
                      tone="hlGreen"
                      selected={ai.auto !== false}
                      onPress={() => { update('ai', { auto: true, models: { pro: 'gemini-3.5-flash-lite', lite: 'gemini-3.5-flash-lite' }, cool: {}, lastFail: null }); toast('الأولوية الآن على gemini-3.5-flash-lite ✓'); }}
                    />
                    {choices.slice(0, 4).map((m) => (
                      <Sticker
                        key={m}
                        label={m.replace(/^gemini-/, '')}
                        tone="hlBlue"
                        selected={ai.auto === false && ai.models?.pro === m}
                        onPress={() => { update('ai', { auto: false, models: { pro: m, lite: m }, cool: {}, lastFail: null }); toast(`ثبتنا الموديل على ${m} ✓`); }}
                      />
                    ))}
                  </View>
                </View>
              </>
            );
          })()}
          <T v="small">لو الرد اتأخر، موسوعة هامش بتلحقك بالإجابة لحد ما يخلص.</T>
          {ai.active?.slot ? <T v="small">آخر رد كان من المفتاح الاحتياطي</T> : null}
          {cooled ? <T v="small" c="redPen">فيه موديل واخد استراحة قصيرة — هامش بيستخدم البديل تلقائياً.</T> : null}
          {ai.lastFail && Date.now() - ai.lastFail.at < 600000 ? <T v="small" c="redPen">{messageFor(ai.lastFail.kind, { backup: ai.hasKey2 })}</T> : null}
          <T v="small">النهارده: {arNum(usage.in + usage.out)} token · {arNum(usage.calls)} نداء</T>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, paddingTop: 8 }}>
            <Btn title="اختبر وحدّث الموديلات" icon="refresh" small variant="ghost" onPress={async () => { try { const list = await checkKey(); toast(list.length ? `المفتاح شغال ✓ (${arNum(list.length)} موديل مضمون)` : 'المفتاح شغال ✓'); } catch (e) { toast(e.message, 'error'); } }} />
            {cooled || ai.lastFail ? <Btn title="صفّر الاستراحات" small variant="ghost" onPress={() => { clearCool(); toast('جرّب دلوقتي ✓'); }} /> : null}
          </View>
          <T v="bold" style={{ paddingTop: 16 }}>مفتاح احتياطي (اختياري)</T>
          <T v="small">لو الرصيد خلص على المفتاح الأساسي، هامش بيكمّل على المفتاح ده. لازم يبقى من مشروع تاني في Google AI Studio.</T>
          <T v="body">الحالة: {ai.hasKey2 ? <T v="body" c="greenPen">✓ محفوظ</T> : <T v="body" c="pencil">مفيش</T>}</T>
          <Field label={ai.hasKey2 ? 'غيّر المفتاح الاحتياطي' : 'المفتاح الاحتياطي'} value={key2} onChangeText={setKey2Text} ltr secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="AIza…" style={{ marginTop: 6 }} />
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 }}>
            <Btn title="احفظ الاحتياطي" small variant="primary" busy={busy2} onPress={saveBackup} />
            {ai.hasKey2 ? <Btn title="شيله" small variant="ghost" onPress={() => setKey('', 1)} /> : null}
          </View>
        </View>
      ) : null}
    </Section>
  );
}

export default function Me() {
  const t = useTheme();
  const profile = useStore((s) => s.profile);
  const progress = useStore((s) => s.progress);
  const { list, lessons } = useStore((s) => s.notebooks);
  const codeReviews = useStore((s) => s.reviews.list.length);
  const pages = useStore((s) => s.daily.pages);
  const me = useStore((s) => s.me);
  const hasKey = useStore((s) => s.ai.hasKey);
  const nodes = useMemo(() => skillNodes(profile, list, lessons, STACK_CHOICES), [profile.stack, profile.level, list, lessons]);

  const wipe = async () => {
    if (!(await confirm('تقطّع الكشكول كله؟', 'الكشاكيل والكروت واليوميات والمفتاح هيتمسحوا ومش هيرجعوا. صدّر نسخة الأول لو محتاجها.', 'قطّعه'))) return;
    sfx('tear');
    update('profile', { reminders: false });
    await syncNotifications().catch(() => {});
    await setKey('');
    await setKey('', 1);
    await replaceAll({});
    router.replace('/welcome');
  };

  return (
    <Page seed="me">
      <Cover profile={profile} stickers={progress.stickers} notebooks={Math.floor(progress.xp / 5000)} />
      <Stats items={[
        [currentStreak(progress), `🔥 ستريك · أحسن ${arNum(progress.bestStreak)}`],
        [progress.xp, 'XP'],
        [Object.values(lessons).filter((l) => l.completedAt).length, 'درس خلص'],
        [progress.reviews, 'مراجعة كارت'],
        [Object.values(pages).filter((p) => p.feedback).length, 'تحدي'],
        [codeReviews, 'مراجعة كود'],
      ]} />
      <View style={{ alignItems: 'flex-end', paddingTop: 12 }}>
        <Btn
          title="قصّ بطاقة كشكولك وشاركها"
          icon="scissors"
          small
          variant="ghost"
          onPress={() => sharePaper({
            badge: '📓 بطاقة كشكولي',
            title: `كشكول ${profile.name}`,
            score: `🔥${currentStreak(progress)}`,
            verdict: `${FIELDS[profile.field] || profile.field} · ${LEVELS[profile.level]}`,
            body: [profile.goal && `الهدف: ${profile.goal}`, `صفحة ${arNum(Math.floor(progress.xp / 100) % 50 + 1)} من الكشكول · ${arNum(progress.xp)} XP`, Object.keys(progress.stickers).length ? `الستيكرز: ${Object.keys(progress.stickers).map((k) => STICKERS[k]?.[0]).join(' ')}` : ''].filter(Boolean).join('\n'),
            note: `ستريك ${arNum(currentStreak(progress))} · دروس ${arNum(Object.values(lessons).filter((l) => l.completedAt).length)} · مراجعات ${arNum(progress.reviews)}`,
            filename: 'hamish-me.png',
          })}
        />
      </View>

      <Section title="الكشكول اتملا قد إيه؟" note="كل ١٠٠ XP = صفحة · كل ٥٠ صفحة = كشكول كامل على الرف">
        <PageMeter xp={progress.xp} />
      </Section>

      <Section title="خريطة المهارات" color="inkBlue" note="اسمك في النص، والمهارات حواليك. كل ما الدايرة اتملت بالخطوط كتر، يبقى مستواك فيها أعلى.">
        <SkillMap name={profile.name} nodes={nodes} />
      </Section>

      <Section title="الستيكرز" color="cover4">
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', paddingTop: 12, rowGap: 14 }}>
          {Object.entries(STICKERS).map(([code, [emoji, label, desc]]) => {
            const has = !!progress.stickers[code];
            return (
              <Pressable key={code} accessibilityRole="button" accessibilityLabel={`${label}: ${desc}${has ? '' : ' (لسه)'}`} onPress={() => toast(`${emoji} ${desc}`)} style={{ width: '25%', alignItems: 'center', opacity: has ? 1 : 0.35, transform: [{ rotate: `${seeded(code, -8, 8)}deg` }] }}>
                <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: has ? t.paperWhite : 'transparent', borderWidth: has ? 0 : 1.5, borderStyle: 'dashed', borderColor: t.pencil, alignItems: 'center', justifyContent: 'center', boxShadow: has ? `0px 5px 9px -5px ${t.shadow}` : undefined }}>
                  <T center style={{ fontSize: 26, lineHeight: 38 }}>{emoji}</T>
                </View>
                <T v="tiny" center numberOfLines={2} style={{ lineHeight: 18 }}>{label}</T>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Plan plan={me.plan} hasKey={hasKey} />

      <View style={{ marginTop: 26 }}>
        <Sticky tape tilt={-1.5} onPress={() => router.push('/journal')}>
          <T v="h2">📔 يومياتي</T>
          <T v="small">اكتب يومك + كشكول الأخطاء</T>
        </Sticky>
        <Sticky tape color="stickyPink" tilt={1.4} delay={80} onPress={() => router.push('/code-review')}>
          <T v="h2">🖍️ القلم الأحمر</T>
          <T v="small">هامش يصحح كودك</T>
        </Sticky>
      </View>

      {me.memory.length ? (
        <Section title="هامش فاكر عنك">
          {me.memory.slice(0, 10).map((m) => (
            <Pressable key={m.id} accessibilityRole="button" accessibilityLabel={`${m.note} — دوس عشان ينساها`} onPress={async () => { if (await confirm('هامش ينسى دي؟', m.note, 'انساها')) update('me', (s) => ({ ...s, memory: s.memory.filter((x) => x.id !== m.id) })); }}>
              <T v="note" c="inkBlue">• {m.note}</T>
            </Pressable>
          ))}
        </Section>
      ) : null}

      <Settings profile={profile} />
      <Sources />
      <Brain />

      <View style={{ marginTop: 30, gap: 12 }}>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12 }}>
          <Btn title="صدّر بياناتي" icon="download" small variant="ghost" onPress={() => exportData().catch((e) => toast(e.message, 'error'))} />
          <Btn title="استرجع نسخة" icon="upload" small variant="ghost" onPress={async () => {
            if (!(await confirm('تسترجع نسخة؟', 'البيانات الحالية هتتبدل باللي في الملف.', 'استرجع'))) return;
            try { if (await importData()) toast('الكشكول رجع زي ما كان ✓'); } catch (e) { toast(e.message, 'error'); }
          }} />
        </View>
        <Pressable accessibilityRole="button" onPress={wipe} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <T v="small" c="redPen" style={{ textDecorationLine: 'underline' }}>قطّع الكشكول كله (مسح البيانات)</T>
        </Pressable>
        <T v="tiny" center c="pencil" style={{ paddingTop: 10 }}>من إبداع سعيد محمود</T>
      </View>
    </Page>
  );
}
