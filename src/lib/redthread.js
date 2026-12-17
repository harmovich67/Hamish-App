// "الخيط الأحمر": بيربط اللي سجّلته (bugs، مراجعات الكود، تحديات الأخطاء، القصاصات) بأسئلة الإنترفيو والأخبار.
import { getState } from '../store/store';
import { dayKey } from './ar';
import { allQuestions } from './interview';

const BROAD = new Set([
  'php', 'javascript', 'typescript', 'python', 'code', 'bug', 'error', 'data', 'user', 'users', 'file', 'files', 'api', 'app', 'web',
  'http', 'https', 'function', 'class', 'method', 'return', 'value', 'string', 'array', 'list', 'update', 'create', 'delete', 'select',
  'insert', 'issue', 'problem', 'fix',
]);

const AR_SYNONYMS = {
  'كاش': 'cache', 'التخزين المؤقت': 'cache',
  'فهرس': 'index', 'فهارس': 'index', 'الفهرسة': 'index',
  'استعلام': 'query', 'استعلامات': 'query', 'داتابيز': 'sql', 'قاعدة بيانات': 'sql', 'قواعد البيانات': 'sql',
  'أمان': 'security', 'امان': 'security', 'ثغرة': 'security', 'ثغرات': 'security', 'اختراق': 'security',
  'حقن': 'injection',
  'ذاكرة': 'memory', 'تسريب': 'leak',
  'تزامن': 'async', 'قفل': 'lock', 'تضارب': 'race',
  'جلسة': 'session', 'توثيق': 'auth', 'صلاحيات': 'auth',
  'تشفير': 'crypto', 'كلمة سر': 'password', 'باسورد': 'password',
  'أداء': 'perf', 'اداء': 'perf', 'بطء': 'perf', 'سرعة': 'perf',
  'تصفح': 'pagination', 'صفحات': 'pagination',
  'انتهاء': 'ttl', 'صلاحية': 'ttl',
  'طابور': 'queue', 'مهام': 'queue',
  'تحديث': 'update', 'تحقق': 'validation',
  'رياكت': 'react', 'ريديس': 'redis', 'دوكر': 'docker',
};

const SHORT_OK = new Set(['io', 'db', 'ci', 'cd', 'os', 'ai', 'go', 'ts', 'js']);
const cut = (s, n) => (String(s).length > n ? `${String(s).slice(0, n - 1)}…` : String(s));

export function tokens(text) {
  const low = String(text || '').toLowerCase();
  const out = new Set();
  for (const [ar, en] of Object.entries(AR_SYNONYMS)) if (low.includes(ar)) out.add(en);
  for (const w of low.match(/[a-z][a-z0-9_+#-]{1,24}/gi) || []) {
    if (w.length < 3 && !SHORT_OK.has(w)) continue;
    out.add(w);
  }
  if (low.includes('n+1')) out.add('n+1');
  return [...out];
}

let memo = { key: null, anchors: [] };

export function anchors() {
  const { journal, reviews, hunts, feeds } = getState();
  const key = [journal.bugs, reviews.list, hunts.list, feeds.saved];
  if (memo.key && memo.key.every((k, i) => k === key[i])) return memo.anchors;
  const out = [];
  for (const b of journal.bugs.slice(0, 30)) {
    const toks = tokens(`${b.problem} ${b.cause || ''} ${b.tags || ''}`);
    if (toks.length) out.push({ source: 'bug', label: '🐞 Bug يومياتك', snippet: cut(b.problem, 85), date: dayKey(new Date(b.at)), href: '/journal', tokens: toks });
  }
  for (const r of reviews.list.slice(0, 20)) {
    const bad = (r.result?.notes || []).filter((n) => ['bug', 'security', 'perf'].includes(n.kind)).slice(0, 3);
    for (const n of bad) {
      const toks = tokens(`${r.lang} ${n.note || ''} ${n.detail || ''}`);
      if (toks.length) out.push({ source: 'review', label: '🖍️ القلم الأحمر', snippet: cut(n.note || '', 85), date: dayKey(new Date(r.at)), href: '/code-review', tokens: toks });
    }
  }
  for (const h of hunts.list.filter((x) => x.solvedAt).slice(0, 12)) {
    const toks = tokens(`${h.lang} ${h.title} ${(h.bugs || []).map((b) => b.title).join(' ')}`);
    if (toks.length) out.push({ source: 'hunt', label: '🕵️ تحدي الأخطاء', snippet: cut(h.title, 85), date: dayKey(new Date(h.solvedAt)), href: '/code-review', tokens: toks });
  }
  for (const c of Object.values(feeds.saved).sort((a, b) => b.savedAt - a.savedAt).slice(0, 20)) {
    const toks = tokens(`${c.title} ${(c.tags || []).join(' ')} ${c.note || ''}`);
    if (toks.length) out.push({ source: 'clip', label: '✂ قصاصة محفوظة', snippet: cut(c.title, 85), date: dayKey(new Date(c.savedAt)), href: '/gazette', tokens: toks });
  }
  memo = { key, anchors: out };
  return out;
}

function best(list, target) {
  if (!list.length || !target.length) return null;
  const set = new Set(target);
  let top = null;
  let topScore = 0;
  for (const a of list) {
    const shared = a.tokens.filter((t) => set.has(t));
    const specific = shared.filter((t) => !BROAD.has(t)).length;
    if (specific >= 1 || shared.length >= 2) {
      const score = specific * 3 + shared.length + (a.source === 'bug' ? 1 : 0);
      if (score > topScore) {
        topScore = score;
        top = { label: a.label, snippet: a.snippet, href: a.href, date: a.date, hits: shared.slice(0, 3) };
      }
    }
  }
  return top;
}

const qTokens = (q) => tokens(`${q.topic} ${q.q_ar} ${q.q_en} ${(q.tags || []).join(' ')}`);
const nTokens = (n) => tokens(`${n.title} ${n.summary || ''} ${(n.tags || []).join(' ')}`);

export const forQuestion = (q) => { const a = anchors(); return a.length ? best(a, qTokens(q)) : null; };
export const forNews = (item) => { const a = anchors(); return a.length ? best(a, nTokens(item)) : null; };

export function dailyThreads(limit = 2) {
  const a = anchors();
  if (!a.length) return [];
  const out = [];
  const used = new Set();
  const push = (m, kind, title, href) => {
    const key = `${m.label}|${m.snippet}`;
    if (used.has(key)) return false;
    used.add(key);
    out.push({ from_label: m.label, from_snippet: m.snippet, from_href: m.href, to_kind: kind, to_title: title, to_href: href });
    return out.length >= limit;
  };
  for (const q of allQuestions().slice(0, 200)) {
    const m = best(a, qTokens(q));
    if (m && push(m, '🎤 سؤال إنترفيو', q.q_ar, `/interview?open=${encodeURIComponent(q.id)}`)) return out;
  }
  const news = getState().feeds.items
    .filter((i) => i.ts > Date.now() - 7 * 86400000)
    .sort((x, y) => y.importance - x.importance || y.ts - x.ts)
    .slice(0, 60);
  for (const n of news) {
    const m = best(a, nTokens(n));
    if (m && push(m, '📰 في الجريدة', n.title, '/gazette')) return out;
  }
  return out;
}
