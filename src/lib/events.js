// قناة صغيرة للإعلانات: toast (ورقة لاصقة) وأختام الإنجازات
const listeners = new Set();
export const onAnnounce = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const announce = (e) => listeners.forEach((l) => l(e));
export const toast = (message, kind = 'info') => announce({ type: 'toast', message, kind });
export const stamp = (text, opts = {}) => announce({ type: 'stamp', text, ...opts });
export const askNewCard = (preset = {}) => announce({ type: 'newcard', ...preset });
/** يفتح مسودّة الشخبطة. ctx: { key, title, body } (اختياري — من غيره بياخد مفتاح الصفحة الحالية) */
export const openScratch = (ctx = {}) => announce({ type: 'scratch', ...ctx });
/** يقصّ ورقة ويعرضها للمشاركة. opts: { badge, title, score, verdict, body, code, note, filename } */
export const sharePaper = (opts = {}) => announce({ type: 'share', ...opts });
