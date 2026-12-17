// مراجعة الكود، اليوميات، الذاكرة، خطة الـ ٣٠ يوم، وملخص الأسبوع.
import { getState, uid, update } from '../store/store';
import { addDays, dayKey, isoWeek } from './ar';
import { FOCUS } from './content';
import { aiJson } from './gemini';
import { activity, checkStickers } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';
import { addCard } from './srs';

export async function reviewCode({ code, lang, focus }) {
  const clean = code.replace(/\t/g, '    ').replace(/\s+$/, '').slice(0, 20000);
  const lines = clean.split('\n').length;
  if (clean.trim().length < 5) throw new Error('الصق كود الأول ✍️');
  if (lines > 400) throw new Error('الكود طويل أوي — ابعت لحد ٤٠٠ سطر.');
  const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.codeReview(lang, clean, FOCUS[focus] || FOCUS.all), schema: SCHEMAS.codeReview, temperature: 0.3, max: 12000, required: ['score', 'notes'] });
  const res = r.data;
  res.notes = (res.notes || []).map((n) => {
    const start = Math.max(1, Math.min(lines, Number(n.line_start) || 1));
    return { ...n, line_start: start, line_end: Math.max(start, Math.min(lines, Number(n.line_end) || start)) };
  });
  const review = { id: uid(), at: Date.now(), lang, code: clean, result: res, model: r.model };
  update('reviews', (s) => ({ list: [review, ...s.list].slice(0, 30) }));
  activity('code_review');
  checkStickers({ perfect: res.score === 10 });
  const worst = res.notes.find((n) => (n.kind === 'bug' || n.kind === 'security') && n.detail);
  if (worst) addCard(`خلي بالك: ${worst.note}`, worst.detail + (worst.fix ? `\n\n${worst.fix}` : ''), 'code_review', review.id);
  return review;
}

export function saveJournal(patch) {
  const today = dayKey();
  const prev = getState().journal.days[today] || {};
  const had = prev.did || prev.learned || prev.blocked;
  const next = { ...prev, ...patch };
  update('journal', (j) => ({ ...j, days: { ...j.days, [today]: next } }));
  if (!had && (next.did || next.learned || next.blocked)) activity('journal');
  checkStickers();
}

export function saveBug(bug) {
  update('journal', (j) => ({ ...j, bugs: [{ id: uid(), at: Date.now(), ...bug }, ...j.bugs] }));
  if (bug.problem && bug.solution) addCard(`🐞 ${bug.problem.slice(0, 200)} — حلها إيه؟`, [bug.cause, bug.solution].filter(Boolean).join('\n'), 'bug');
  activity('bug');
  checkStickers();
}

export async function reflect() {
  const { days } = getState().journal;
  const from = addDays(dayKey(), -7);
  const entries = [];
  for (const d of Object.keys(days).sort()) {
    if (d < from) continue;
    for (const [kind, label] of [['did', 'عمل'], ['learned', 'اتعلم'], ['blocked', 'ضايقه']]) {
      if (days[d][kind]) entries.push({ date: d, kind: label, body: days[d][kind].slice(0, 600) });
    }
    if (days[d].mood) entries.push({ date: d, kind: 'المزاج', body: days[d].mood });
  }
  if (!entries.length) throw new Error('اكتب يومية الأول عشان هامش يقراها');
  const r = await aiJson({ tier: 'lite', system: P.system(), prompt: P.journalReflection(entries), schema: SCHEMAS.journalReflection, temperature: 0.7, required: ['advice'] });
  const note = { ...r.data, at: Date.now(), date: dayKey() };
  update('journal', (j) => ({ ...j, reflections: [note, ...j.reflections].slice(0, 12) }));
  remember(r.data.memory || []);
  return note;
}

export function remember(notes) {
  update('me', (m) => {
    const have = new Set(m.memory.map((x) => x.note));
    const fresh = notes.filter((n) => n && !have.has(n)).map((note) => ({ id: uid(), note: String(note).slice(0, 160), at: Date.now() }));
    return { ...m, memory: [...fresh, ...m.memory].slice(0, 30) };
  });
}

export async function makePlan() {
  const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.plan30(), schema: SCHEMAS.plan30, temperature: 0.6, required: ['weeks'] });
  update('me', (m) => ({ ...m, plan: { ...r.data, at: Date.now(), done: {} } }));
}

export async function makeWeekly() {
  const items = getState().feeds.items.filter((i) => i.ts > Date.now() - 7 * 86400000 && i.summary).sort((a, b) => b.importance - a.importance || b.ts - a.ts).slice(0, 40);
  if (items.length < 5) throw new Error('لسه مفيش أخبار كفاية الأسبوع ده — حدّث الجريدة الأول.');
  const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.weeklyDigest(items), schema: SCHEMAS.weeklyDigest, temperature: 0.6, required: ['headline', 'top'] });
  update('feeds', (f) => ({ ...f, weekly: { ...r.data, week: isoWeek() } }));
}

/** صياغة ذكية لوش وضهر كارت من جملة محددها المستخدم */
export async function draftCard(text, context = '') {
  const t = String(text || '').trim().slice(0, 500);
  if (!t) throw new Error('مفيش نص محدد.');
  const r = await aiJson({ tier: 'lite', system: P.system(), prompt: P.cardDraft(t, String(context || '').slice(0, 1000)), schema: SCHEMAS.cardDraft, temperature: 0.4, required: ['front', 'back'] });
  return { front: String(r.data.front), back: String(r.data.back) };
}
