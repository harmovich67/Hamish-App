// مسودّة الشخبطة: الرسم بيتحفظ لكل صفحة، وبيتبعت لـ Gemini Vision للمراجعة.
import { getState, uid, update } from '../store/store';
import { aiJson } from './gemini';
import { activity } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';

export const VW = 800;
export const VH = 600;
export const INK = { ink: '#1F2A44', blue: '#1D4ED8', red: '#C8102E', green: '#15803D' };
export const TAGS = {
  bug: { label: 'غلط/مشكلة', tone: 'red' },
  missing: { label: 'ناقص هنا', tone: 'orange' },
  tip: { label: 'فكرة أحلى', tone: 'blue' },
  question: { label: 'سؤال لك', tone: 'pink' },
};

export const loadDrawing = (key) => getState().scratch.drawings[key] || { items: [], note: '' };
export const hasDrawing = (key) => (getState().scratch.drawings[key]?.items?.length || 0) > 0;

export function saveDrawing(key, items, note) {
  update('scratch', (s) => {
    const drawings = { ...s.drawings };
    if (!items.length && !String(note || '').trim()) delete drawings[key];
    else drawings[key] = { items: items.slice(0, 200), note: String(note || '').slice(0, 600), updatedAt: Date.now() };
    const keys = Object.keys(drawings).sort((a, b) => (drawings[b].updatedAt || 0) - (drawings[a].updatedAt || 0));
    for (const k of keys.slice(40)) delete drawings[k];
    return { ...s, drawings };
  });
}

export const historyFor = (key) => getState().scratch.reviews.filter((r) => r.key === key).slice(0, 5);

const hourly = [];

export async function reviewDrawing({ png, key, title, body, note }) {
  const now = Date.now();
  while (hourly.length && hourly[0] < now - 3600000) hourly.shift();
  if (hourly.length >= 15) throw new Error('راجعت مسودّات كتير الساعة دي 😅 خد نفس وارجع كمان شوية.');
  if (!png || png.length < 200) throw new Error('صورة المسودّة مش سليمة — ارسم حاجة وجرّب تاني 📐');
  const r = await aiJson({
    tier: 'pro',
    system: P.system(),
    prompt: P.scratchVision(title, body, note),
    schema: SCHEMAS.scratchVision,
    images: [{ mime: 'image/png', data: png }],
    temperature: 0.4,
    required: ['reads_as', 'score', 'margin_notes'],
  });
  hourly.push(now);
  const res = r.data;
  res.score = Math.max(1, Math.min(10, Number(res.score) || 5));
  res.good = (res.good || []).map((g) => (typeof g === 'string' ? g.trim() : '')).filter(Boolean);
  res.margin_notes = (res.margin_notes || []).filter((n) => n && n.note);
  res.model = r.model;
  const rec = { id: uid(), key, title: title || '', note: note || '', result: res, at: now };
  update('scratch', (s) => ({ ...s, reviews: [rec, ...s.reviews].slice(0, 60) }));
  const xp = activity('scratch');
  return { rec, xp };
}
