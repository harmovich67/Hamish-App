// حالة التحديد الحالي (واحد بس في التطبيق كله): الفقرة، من كلمة لكلمة، والنص المحدد.
import { useSyncExternalStore } from 'react';

const EMPTY = { id: null, from: 0, to: 0, text: '', canExpand: false, expand: null };
let sel = EMPTY;
const listeners = new Set();
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export const getSel = () => sel;
export const setSel = (next) => { sel = next; listeners.forEach((l) => l()); };
export const clearSel = () => { if (sel.id !== null) setSel(EMPTY); };
/** selector لازم يرجّع قيمة بسيطة (رقم/نص/boolean) */
export const useSel = (selector) => useSyncExternalStore(subscribe, () => selector(sel), () => selector(sel));
