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
