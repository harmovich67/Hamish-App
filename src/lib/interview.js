// بنك الإنترفيو: نفس منطق Interview.php في الموقع، شغّال أوفلاين على الموبايل.
// الأسئلة الأساسية جاية مع التطبيق (src/data/interview.json) والمولّدة بالـ AI بتتخزن في store.interview.extra.
import data from '../data/interview.json';
import { getState, update } from '../store/store';
import { dayKey, seeded } from './ar';
import { aiJson } from './gemini';
import { activity, checkStickers } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';
import { addCard } from './srs';

export const LEVEL_NAMES = { 1: ['مبتدئ', 'Beginner'], 2: ['متوسط', 'Intermediate'], 3: ['متقدم', 'Advanced'] };
export const VIEWS = { all: 'الكل', new: 'الجديد', todo: 'لسه', saved: 'محفوظة ★', mastered: 'اتقنتها ✓' };
export const PER_PAGE = 30;
export const NEW_DAYS = 14;
const DAY = 86400000;
const REFRESH_GAP = 3 * 3600000;

const FIELD_TOPICS = {
  backend: ['redis', 'api', 'database', 'security', 'architecture', 'php', 'python'],
  frontend: ['frontend', 'javascript'],
  fullstack: ['javascript', 'frontend', 'api', 'database', 'php'],
  mobile: ['mobile', 'javascript', 'frontend'],
  ai: ['ai', 'python'],
  devops: ['devops', 'architecture', 'security'],
  data: ['database', 'python'],
  security: ['security', 'api'],
  games: ['cs'],
};

export const TOPICS = data.topics;
export const topicById = (id) => TOPICS.find((t) => t.id === id) || null;
export const topicLabels = () => TOPICS.map((t) => ({ id: t.id, ar: t.ar }));

const SEEDS = data.questions.map((q) => ({ ...q, source: 'seed', ts: Date.parse(`${q.added}T00:00:00`) || 0 }));

let memoExtra = null;
let memoAll = SEEDS;
export function allQuestions() {
  const extra = getState().interview.extra;
  if (extra !== memoExtra) {
    memoExtra = extra;
    memoAll = [...SEEDS, ...extra];
  }
  return memoAll;
}

export const questionById = (id) => allQuestions().find((q) => q.id === id) || null;
export const isNew = (q) => q.ts >= Date.now() - NEW_DAYS * DAY;
export const progressOf = (id) => getState().interview.progress[id] || { status: 'new', bookmarked: false, attempts: 0, grade: null, answer: '' };
export const masteredCount = () => Object.values(getState().interview.progress).filter((p) => p.status === 'mastered').length;

export function relevance(q) {
  const { profile } = getState();
  const stack = (profile.stack || []).map((s) => String(s).toLowerCase());
  let score = (FIELD_TOPICS[profile.field] || []).includes(q.topic) ? 2 : 0;
  const tags = [q.topic, ...(q.tags || [])].map((t) => String(t).toLowerCase());
  if (tags.some((t) => stack.includes(t))) score += 3;
  return score;
}

export function stats() {
  const all = allQuestions();
  const prog = getState().interview.progress;
  const ids = new Set(all.map((q) => q.id));
  let mastered = 0; let learning = 0; let saved = 0;
  for (const [id, p] of Object.entries(prog)) {
    if (!ids.has(id)) continue;
    if (p.status === 'mastered') mastered += 1;
    else if (p.status === 'learning') learning += 1;
    if (p.bookmarked) saved += 1;
  }
  return { total: all.length, mastered, learning, saved, fresh: all.filter(isNew).length };
}

export function topicList() {
  const all = allQuestions();
  const prog = getState().interview.progress;
  return TOPICS.map((t) => {
    const qs = all.filter((q) => q.topic === t.id);
    return { ...t, count: qs.length, mastered: qs.filter((q) => prog[q.id]?.status === 'mastered').length };
  });
}

export function listQuestions({ topic = '', level = 0, view = 'all', q = '', page = 1 } = {}) {
  const prog = getState().interview.progress;
  const needle = String(q || '').trim().toLowerCase().slice(0, 80);
  let rows = allQuestions().filter((x) => {
    const p = prog[x.id];
    if (topic && x.topic !== topic) return false;
    if (level && x.level !== level) return false;
    if (view === 'new' && !isNew(x)) return false;
    if (view === 'saved' && !p?.bookmarked) return false;
    if (view === 'todo' && p?.status === 'mastered') return false;
    if (view === 'mastered' && p?.status !== 'mastered') return false;
    if (needle) {
      const hay = `${x.q_ar} ${x.q_en} ${x.a_ar} ${x.a_en} ${(x.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
  rows = rows
    .map((x) => ({ ...x, _new: isNew(x), _rel: topic ? 0 : relevance(x) }))
    .sort((a, b) => Number(b._new) - Number(a._new) || b._rel - a._rel || a.level - b.level || a.id.localeCompare(b.id));
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const cur = Math.min(Math.max(1, page), pages);
  return { items: rows.slice((cur - 1) * PER_PAGE, cur * PER_PAGE), total, page: cur, pages };
}

export function dailyPick() {
  const { profile, interview } = getState();
  const rows = allQuestions().filter((q) => interview.progress[q.id]?.status !== 'mastered');
  if (!rows.length) return null;
  const lv = Number(profile.level) || 2;
  const want = lv <= 2 ? [1, 2] : lv === 3 ? [2] : [3];
  const day = dayKey();
  const score = (q) => relevance(q) * 100 + (want.includes(q.level) ? 150 : 0) + Math.round(seeded(`${day}|${q.id}`, 0, 99));
  return [...rows].sort((a, b) => score(b) - score(a))[0];
}

/* ------------------------------------------------------------------ الكتابة */
export function addQuestionCard(id) {
  const q = questionById(id);
  if (!q) return false;
  let back = q.a_ar;
  if (q.code && back.length + q.code.length < 1350) back += `\n\n\`\`\`${q.code_lang || ''}\n${q.code}\n\`\`\``;
  return addCard(q.q_ar, back, 'interview', id);
}

export function gradeQuestion(id, grade, answer = '') {
  const q = questionById(id);
  if (!q) return null;
  const status = grade >= 4 ? 'mastered' : 'learning';
  const text = String(answer || '').trim().slice(0, 4000);
  update('interview', (s) => {
    const prev = s.progress[id] || {};
    return { ...s, progress: { ...s.progress, [id]: { ...prev, status, attempts: (prev.attempts || 0) + 1, grade, answer: text || prev.answer || '', at: Date.now() } } };
  });
  const card = grade < 4 ? addQuestionCard(id) : false;
  const day = dayKey();
  const s = getState().interview;
  const n = s.xpDay === day ? s.xpCount : 0;
  let xp = 0;
  if (n < 12) {
    update('interview', { xpDay: day, xpCount: n + 1 });
    xp = activity('interview');
  } else checkStickers();
  return { status, card, xp, mastered: masteredCount() };
}

export function toggleBookmark(id) {
  if (!questionById(id)) return null;
  let next = false;
  update('interview', (s) => {
    const prev = s.progress[id] || { status: 'new', attempts: 0 };
    next = !prev.bookmarked;
    return { ...s, progress: { ...s.progress, [id]: { ...prev, bookmarked: next } } };
  });
  return next;
}

export function setLang(lang) {
  update('interview', { lang: ['ar', 'en', 'both'].includes(lang) ? lang : 'ar' });
}

/* ------------------------------------------------------------------ "هات أسئلة جديدة" */
export const refreshWait = () => Math.max(0, getState().interview.refreshAt + REFRESH_GAP - Date.now());

function clean(v, max) {
  return String(v ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = (Math.imul(h, 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function acceptGenerated(d, source, model, extra) {
  const qAr = clean(d.q_ar, 300);
  const qEn = clean(d.q_en, 300);
  const aAr = String(d.a_ar ?? '').trim().slice(0, 1800);
  const aEn = String(d.a_en ?? '').trim().slice(0, 1800);
  if (qAr.length < 8 || qEn.length < 8 || aAr.length < 40 || aEn.length < 40 || !/[\u0600-\u06FF]/.test(qAr) || !/[A-Za-z]/.test(qEn)) return null;
  const topic = topicById(String(d.topic)) ? String(d.topic) : 'whatsnew';
  const norm = qEn.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const id = `${source === 'feed' ? 'feed' : 'ai'}-${hash(norm)}`;
  const dup = allQuestions().some((q) => q.id === id || q.q_en.toLowerCase() === qEn.toLowerCase());
  if (dup) return null;
  return {
    id, topic, level: Math.max(1, Math.min(3, Number(d.level) || 2)), q_ar: qAr, q_en: qEn, a_ar: aAr, a_en: aEn,
    tags: (d.tags || []).slice(0, 4).map((t) => clean(t, 24).toLowerCase()).filter(Boolean),
    source, model, ts: Date.now(), added: dayKey(), ...extra,
  };
}

function storeExtra(list) {
  if (!list.length) return;
  update('interview', (s) => ({ ...s, extra: [...list, ...s.extra].slice(0, 120) }));
}

async function generateFromFeed(limit = 4) {
  const { feeds, interview } = getState();
  const used = new Set(interview.extra.map((q) => q.feedNid).filter(Boolean));
  const seen = new Set(interview.feedSeen || []);
  const items = feeds.items
    .filter((i) => i.processed && i.importance >= 4 && ['release', 'security', 'ai', 'tool'].includes(i.category) && i.ts > Date.now() - NEW_DAYS * DAY && !used.has(i.nid) && !seen.has(i.nid))
    .sort((a, b) => b.importance - a.importance || b.ts - a.ts)
    .slice(0, limit);
  if (!items.length) return 0;
  const r = await aiJson({ tier: 'lite', system: P.system(), prompt: P.interviewFromFeed(items, topicLabels().map((t) => ({ id: t.id, ar: t.ar }))), schema: SCHEMAS.interviewBatch, temperature: 0.3, required: ['items'] });
  update('interview', (s) => ({ ...s, feedSeen: [...(s.feedSeen || []), ...items.map((i) => i.nid)].slice(-300) }));
  const byNid = new Map(items.map((i) => [i.nid, i]));
  const fresh = [];
  for (const d of r.data.items || []) {
    const src = byNid.get(Number(d.feed_item_id));
    if (!src) continue;
    const q = acceptGenerated(d, 'feed', r.model, { feedNid: src.nid, source_url: src.url, sources: [{ title: src.title, url: src.url }] });
    if (q && !fresh.some((x) => x.id === q.id)) fresh.push(q);
  }
  storeExtra(fresh);
  return fresh.length;
}

async function generateFresh(count = 5) {
  const pool = TOPICS.map((t) => t.id).filter((id) => id !== 'whatsnew');
  const rot = getState().interview.rot || 0;
  const focus = [0, 1, 2].map((i) => pool[(rot + i) % pool.length]);
  update('interview', (s) => ({ ...s, rot: (rot + 3) % pool.length }));
  const existing = allQuestions().filter((q) => focus.includes(q.topic)).slice(-60).map((q) => q.q_en);
  const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.interviewFresh(topicLabels(), focus, existing, count), schema: SCHEMAS.interviewBatch, search: true, temperature: 0.4, max: 8192, required: ['items'] });
  const sources = (r.sources || []).filter((s) => /^https?:\/\//.test(s.url)).slice(0, 5);
  const urls = sources.map((s) => s.url);
  const fresh = [];
  for (const d of (r.data.items || []).slice(0, count)) {
    const url = String(d.source_url || '');
    const q = acceptGenerated(d, 'ai', r.model, { source_url: urls.includes(url) ? url : null, sources });
    if (q && !fresh.some((x) => x.id === q.id)) fresh.push(q);
  }
  storeExtra(fresh);
  return fresh.length;
}

/** بيرجّع { added, fromFeed, fromSearch, error } */
export async function refreshQuestions() {
  update('interview', { refreshAt: Date.now() });
  let error = null;
  let feed = 0;
  let search = 0;
  try { feed = await generateFromFeed(4); } catch (e) { error = e.message; }
  try { search = await generateFresh(5); } catch (e) { error ??= e.message; }
  if (feed + search === 0) update('interview', { refreshAt: error ? 0 : Date.now() });
  return { added: feed + search, fromFeed: feed, fromSearch: search, error: feed + search > 0 ? null : error };
}
