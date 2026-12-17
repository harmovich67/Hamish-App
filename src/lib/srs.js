// Spaced Repetition (SM-2) — 0 نسيت | 3 صعب | 4 تمام | 5 سهل
import { getState, uid, update } from '../store/store';
import { addDays, dayKey } from './ar';
import { activity, checkStickers } from './progress';

export function schedule(card, grade) {
  let { ease = 2.5, interval = 0, reps = 0, lapses = 0 } = card;
  if (grade < 3) {
    reps = 0;
    interval = 1;
    lapses += 1;
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(Math.max(1, interval) * ease);
    if (grade === 5) interval = Math.ceil(interval * 1.15);
  }
  ease = Math.max(1.3, ease + 0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
  interval = Math.min(interval, 365);
  return { ease: Math.round(ease * 1000) / 1000, interval, reps, lapses, due: addDays(dayKey(), interval) };
}

export function addCard(front, back, origin = 'manual', ref = null) {
  const f = String(front || '').trim().slice(0, 500);
  const b = String(back || '').trim().slice(0, 1500);
  if (!f || !b) return false;
  if (getState().cards.list.some((c) => c.front === f)) return false;
  update('cards', (s) => ({ ...s, list: [{ id: uid(), front: f, back: b, origin, ref, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: dayKey(), created: Date.now() }, ...s.list] }));
  return true;
}

export const removeCard = (id) => update('cards', (s) => ({ ...s, list: s.list.filter((c) => c.id !== id) }));

export function review(id, grade) {
  update('cards', (s) => ({ ...s, list: s.list.map((c) => (c.id === id ? { ...c, ...schedule(c, grade), reviewed: Date.now() } : c)) }));
  update('progress', (p) => ({ ...p, reviews: p.reviews + 1 }));
  activity('card');
  checkStickers();
}

export const dueCards = (list, today = dayKey()) =>
  list.filter((c) => c.due <= today).sort((a, b) => b.lapses - a.lapses || a.due.localeCompare(b.due));

export const weakCards = (list) => list.filter((c) => c.lapses > 0).sort((a, b) => b.lapses - a.lapses).slice(0, 4);

/** إضافة يدوية: لو الكارت موجود بنفس الوش بنرجّعه للمراجعة النهارده (زي الموقع). بيرجّع { status: 'new' | 'pulled' | 'waiting' | 'invalid' } */
export function addCardManual(front, back, origin = 'manual') {
  const f = String(front || '').trim().slice(0, 500);
  const b = String(back || '').trim().slice(0, 1500);
  if (!f || !b) return { status: 'invalid' };
  const today = dayKey();
  const dup = getState().cards.list.find((c) => c.front === f);
  if (dup) {
    if (dup.due > today) {
      update('cards', (s) => ({ ...s, list: s.list.map((c) => (c.id === dup.id ? { ...c, due: today } : c)) }));
      return { status: 'pulled', was: dup.due };
    }
    return { status: 'waiting' };
  }
  addCard(f, b, origin);
  return { status: 'new' };
}

export function cardMessage(res) {
  if (res.status === 'new') return ['اتضاف كارت جديد للمراجعة 🗂', 'success'];
  if (res.status === 'pulled') return ['الكارت ده موجود عندك بالفعل — رجّعته للمراجعة النهارده 🔁', 'info'];
  if (res.status === 'waiting') return ['الكارت ده موجود بالفعل ومستنيك في المراجعة 👌', 'info'];
  return ['اكتب وش وضهر الكارت الأول ✍️', 'error'];
}
