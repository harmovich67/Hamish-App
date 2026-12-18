// شيت المصطلح: مين المفتوح دلوقتي (id من الموسوعة، أو نص مش موجود فيها لسه)
import { useSyncExternalStore } from 'react';
import { update } from '../store/store';

let cur = null; // { id } | { text }
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export function openTerm(id, text) {
  cur = id ? { id, at: Date.now() } : { text: String(text || '').trim(), at: Date.now() };
  if (id) update('wiki', (w) => ({ ...w, recent: [id, ...(w.recent || []).filter((x) => x !== id)].slice(0, 30) }));
  emit();
}
export const closeTerm = () => { cur = null; emit(); };
export const useTerm = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => cur, () => cur);
