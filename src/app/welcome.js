// أول فتحة: "هذا الكشكول ملك:" — من غير حساب ولا باسورد
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { FIELDS, LEVELS, STACK_CHOICES } from '../lib/content';
import { stamp, toast } from '../lib/events';
import { haptic, sfx } from '../lib/fx';
import { checkKey } from '../lib/gemini';
import { setKey } from '../lib/key';
import { syncNotifications } from '../lib/notify';
import { update } from '../store/store';
import { useTheme } from '../theme/theme';
import { ICard, Sticky } from '../ui/cards';
import { Ruler, SignaturePad } from '../ui/extras';
import { Page } from '../ui/paper';
import { Btn, Chips, InkTitle, Sticker } from '../ui/sketch';
import { Field, T } from '../ui/text';

const Step = ({ title, hint, children }) => (
  <View style={{ marginTop: 26 }}>
    <InkTitle>{title}</InkTitle>
    {hint ? <T v="small" c="pencil">{hint}</T> : null}
    <View style={{ paddingTop: 6 }}>{children}</View>
  </View>
);

export default function Welcome() {
  const t = useTheme();
  const [form, setForm] = useState({ name: '', field: 'backend', level: 2, stack: ['php', 'javascript'], goal: '', dailyMinutes: 30, studyTime: 'evening', signature: [], reminders: true });
  const [key, setKeyText] = useState('');
  const [drawing, setDrawing] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const open = async () => {
    const name = form.name.trim();
    if (name.length < 2) return toast('اكتب اسمك فوق الأول ✍️', 'error');
    setBusy(true);
    try {
      if (key.trim()) {
        await setKey(key.trim());
        try {
          await checkKey();
        } catch (e) {
          if (e.kind === 'badkey') {
            await setKey('');
            toast(e.message, 'error');
            return;
          }
        }
      }
      update('profile', { ...form, name, goal: form.goal.trim(), onboarded: true, createdAt: Date.now() });
      haptic('stamp');
      sfx('stamp');
      router.replace('/');
      setTimeout(() => stamp('كشكولك جاهز!', { green: true }), 350);
      if (form.reminders) syncNotifications({ ask: true }).then((r) => { if (!r.granted) update('profile', { reminders: false }); }).catch(() => update('profile', { reminders: false }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page seed="welcome" header={false} tabs={false} scrollEnabled={!drawing}>
      <View style={{ alignItems: 'center', paddingTop: 28 }}>
        <T v="display" center style={{ fontSize: 64, lineHeight: 104 }}>هامش</T>
        <T v="note" center c="inkSoft">صاحبك اللي بيكتبلك في الهامش ✏️</T>
      </View>

      <Step title="هذا الكشكول ملك:">
        <Field big value={form.name} onChangeText={(name) => set({ name })} maxLength={60} placeholder="اسمك هنا..." autoComplete="name" accessibilityLabel="اسمك" />
        <T v="small" c="pencil">{form.name.trim() ? `أهلاً يا ${form.name.trim()} 👋` : ' '}</T>
      </Step>

      <Step title="المجال:">
        <Chips options={Object.entries(FIELDS).map(([value, label]) => ({ value, label }))} value={form.field} onChange={(field) => set({ field })} />
      </Step>

      <Step title="مستواك دلوقتي:">
        <Ruler value={form.level} onChange={(level) => set({ level })} labels={LEVELS} />
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
          <T v="small">مبتدئ خالص</T>
          <T v="small">خبير</T>
        </View>
      </Step>

      <Step title="بشتغل بـ:" hint="(اختار اللي تحبه — هنجيبلك أخباره)">
        <Chips multi options={Object.entries(STACK_CHOICES).map(([value, label]) => ({ value, label }))} value={form.stack} onChange={(stack) => set({ stack })} />
      </Step>

      <Step title="هدفي:">
        <Sticky tape tilt={-2}>
          <Field value={form.goal} onChangeText={(goal) => set({ goal })} multiline maxLength={200} minHeight={84} placeholder="مثلاً: عايز أبقى Senior Backend خلال سنة" style={{ marginBottom: 0 }} inputStyle={{ color: '#1F2A44' }} accessibilityLabel="هدفك" />
        </Sticky>
      </Step>

      <Step title="وقتي يومياً:">
        <Chips options={[{ value: 15, label: '١٥ دقيقة', emoji: '⏱' }, { value: 30, label: '٣٠ دقيقة', emoji: '⏱' }, { value: 60, label: 'ساعة', emoji: '⏱' }]} value={form.dailyMinutes} onChange={(dailyMinutes) => set({ dailyMinutes })} />
        <View style={{ paddingTop: 20 }}>
          <InkTitle>بذاكر:</InkTitle>
          <Chips options={[{ value: 'morning', label: 'الصبح', emoji: '☀️' }, { value: 'evening', label: 'بالليل', emoji: '🌙' }]} value={form.studyTime} onChange={(studyTime) => set({ studyTime })} />
        </View>
        <View style={{ paddingTop: 16, flexDirection: 'row-reverse' }}>
          <Sticker emoji="⏰" label="فكّرني كل يوم" tone="hlGreen" selected={form.reminders} onPress={() => set({ reminders: !form.reminders })} />
        </View>
      </Step>

      <Step title="مخ هامش:" hint="(اختياري دلوقتي — تقدر تحطه بعدين من صفحة «أنا»)">
        <ICard title="مفتاح Gemini">
          <Field value={key} onChangeText={setKeyText} ltr secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="AIza…" accessibilityLabel="مفتاح Gemini" />
          <Pressable accessibilityRole="link" hitSlop={8} onPress={() => Linking.openURL('https://aistudio.google.com/apikey')}>
            <T v="small" c="inkBlue" style={{ textDecorationLine: 'underline' }}>هات مفتاح مجاني من Google AI Studio ↗</T>
          </Pressable>
          <T v="tiny" c="pencil">بيتحفظ مشفّر على موبايلك، ومفيش حساب ولا سيرفر في النص.</T>
        </ICard>
      </Step>

      <Step title="امضي هنا:" hint="(بصباعك)">
        <SignaturePad value={form.signature} onChange={(signature) => set({ signature })} onDrawing={setDrawing} />
      </Step>

      <View style={{ alignItems: 'center', paddingTop: 24 }}>
        <Btn title="افتح كشكولي" icon="pencil" variant="primary" busy={busy} onPress={open} />
        <View style={{ height: 3, width: 1, backgroundColor: t.paper }} />
      </View>
    </Page>
  );
}
