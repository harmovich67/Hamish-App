// تظليلاتي: الكلام اللي إنت ظللته بإيدك (بالألوان) — متخزن بمفتاح الفقرة + من كلمة لكلمة.
import { getState, uid, update } from '../store/store';

export const HL_COLORS = ['hlYellow', 'hlPink', 'hlBlue', 'hlGreen'];
export const HL_NAMES = { hlYellow: 'أصفر', hlPink: 'بينك', hlBlue: 'أزرق', hlGreen: 'أخضر' };
const MAX = 600;

/** يضيف تظليل (ولو بيغطي تظليل قديم في نفس الفقرة بيحل محله) */
export function addHighlight({ key, from, to, color = 'hlYellow', text, path = '' }) {
  const item = { id: uid(), from, to, color, text: String(text).slice(0, 600), path, at: Date.now() };
  update('wiki', (w) => {
    const hl = { ...(w.hl || {}) };
    const list = (hl[key] || []).filter((h) => h.to < from || h.from > to);
    hl[key] = [...list, item].sort((a, b) => a.from - b.from);
    // حد أقصى: نشيل الأقدم
    const all = Object.entries(hl).flatMap(([k, l]) => l.map((h) => [k, h]));
    if (all.length > MAX) {
      all.sort((a, b) => a[1].at - b[1].at);
      for (const [k, h] of all.slice(0, all.length - MAX)) hl[k] = hl[k].filter((x) => x.id !== h.id);
    }
    for (const k of Object.keys(hl)) if (!hl[k].length) delete hl[k];
    return { ...w, hl };
  });
  return item;
}

export function removeHighlight(key, id) {
  update('wiki', (w) => {
    const hl = { ...(w.hl || {}) };
    hl[key] = (hl[key] || []).filter((h) => h.id !== id);
    if (!hl[key].length) delete hl[key];
    return { ...w, hl };
  });
}

/** كل التظليلات — الأحدث الأول */
export function allHighlights(state = getState()) {
  return Object.entries(state.wiki?.hl || {})
    .flatMap(([key, l]) => l.map((h) => ({ ...h, key })))
    .sort((a, b) => b.at - a.at);
}
