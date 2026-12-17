// قصاصة خارجية (من «مشاركة» أو رابط بتلصقه): بتتحفظ في الجريدة / كارت / كشكول الأخطاء.
import { getState, update } from '../store/store';
import { checkStickers } from './progress';
import { addCardManual, cardMessage } from './srs';
import { saveBug } from './actions';

export const SOURCE = 'قصاصاتي الخارجية';

export const firstUrl = (s) => (String(s || '').match(/https?:\/\/[^\s<>"')]+/i) || [''])[0];

export function normalize({ title = '', url = '', text = '' }) {
  const t = String(text || '').trim();
  const u = String(url || '').trim() || firstUrl(t);
  const body = t.replace(u, '').trim();
  const ttl = String(title || '').trim() || body.split('\n')[0].slice(0, 120) || u;
  return { title: ttl.slice(0, 200), url: u, text: body.slice(0, 3000) };
}

/** يحفظ القصاصة في الجريدة كخبر "يدوي" ويحطها في قصاصاتي */
export function saveToGazette(clip) {
  const c = normalize(clip);
  if (!c.title) return { ok: false, message: 'اكتب عنوان أو الصق رابط الأول ✍️' };
  const url = c.url || `hamesh://clip/${Date.now()}`;
  const f = getState().feeds;
  if (f.saved[url]) return { ok: true, message: 'القصاصة دي محفوظة عندك بالفعل ✂', dup: true };
  const nid = [...f.items, ...Object.values(f.saved)].reduce((m, i) => Math.max(m, i.nid || 0), 0) + 1;
  const item = { nid, url, title: c.title, excerpt: c.text.slice(0, 700), summary: '', ts: Date.now(), source: SOURCE, category: 'all', tags: [], importance: 2, manual: true, savedAt: Date.now() };
  update('feeds', (s) => ({ ...s, saved: { ...s.saved, [url]: item } }));
  checkStickers();
  return { ok: true, message: 'اتقصّت وبقت في قصاصاتك ✂' };
}

export function makeCard(clip) {
  const c = normalize(clip);
  if (!c.title) return ['اكتب عنوان أو الصق رابط الأول ✍️', 'error'];
  const back = [c.text, c.url].filter(Boolean).join('\n\n') || c.title;
  return cardMessage(addCardManual(`إيه أهم حاجة في: ${c.title.slice(0, 160)}؟`, back, 'share'));
}

export function logBug(clip) {
  const c = normalize(clip);
  if (!c.title) return false;
  saveBug({ problem: c.title, cause: '', solution: [c.text, c.url].filter(Boolean).join('\n'), tags: 'share', lang: '' });
  return true;
}
