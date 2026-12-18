// موسوعة هامش: بحث محلي سريع (من غير نت ولا AI) + بناء إجابة + اكتشاف المصطلحات جوه أي نص.
// المحتوى في wiki-data.js (مولّد من tools/wiki/*.md) + المصطلحات اللي المستخدم اتعلمها من هامش (store: wiki.learned).
import { getState } from '../store/store';
import { ENTRIES } from './wiki-data';

export const CATS = {
  basics: 'أساسيات', dsa: 'Data Structures & Algorithms', js: 'JavaScript', web: 'الويب', react: 'React',
  mobile: 'الموبايل', backend: 'الباك إند', security: 'الأمان', db: 'الداتابيز', arch: 'المعمارية والتصميم',
  devops: 'DevOps', oop: 'OOP', patterns: 'Design Patterns', git: 'Git', testing: 'الاختبارات', ai: 'AI',
  career: 'الشغل والإنترفيو', mine: 'مصطلحاتي',
};

/** توحيد النص للبحث: حروف صغيرة، من غير تشكيل، أ/إ/آ ← ا، ة ← ه، ى ← ي */
export function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^a-z0-9\u0621-\u064A\u0660-\u0669+#.\s-]/g, ' ')
    .replace(/[-_.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set(('ايه اي هو هي يعني الفرق فرق بين اشرح اشرحلي اشرحها اشرحه وضح وضحلي ازاي ازاى امتي ليه في فى من على علي عن و او ولا ما مش انا انت عايز عاوز اعرف قولي قوللي '
  + 'بيعمل تعمل اعمل استخدم استخدام مثال بمثال معني معنى الكلمه المصطلح النص ده دي دا كده بالعربي ممكن لو كان '
  + 'what is the a an of in on to how why vs versus difference between explain and or with for do does').split(' '));

/** أسماء ممكن تتظلل جوه نص (مصطلحات واضحة مش كلمات عامة) */
const NO_HIGHLIGHT = new Set(['object', 'objects', 'map', 'set', 'sets', 'list', 'key', 'keys', 'type', 'types', 'sort', 'image', 'test', 'tests', 'repo',
  'call', 'apply', 'bind', 'this', 'process', 'thread', 'threads', 'error', 'value', 'values', 'gateway', 'layers', 'roles', 'permissions', 'review',
  'login', 'events', 'listener', 'subscribe', 'contract', 'instance', 'interface', 'functions', 'function', 'methods', 'method', 'string', 'strings',
  'loops', 'loop', 'for', 'while', 'bool', 'true', 'false', 'id', 'bug', 'bugs', 'debug', 'domain', 'request', 'response', 'container', 'image',
  'tokens', 'token', 'state', 'props', 'prop', 'hook', 'hooks', 'merge', 'commit', 'branch', 'branches', 'pipeline', 'cloud', 'mock', 'fake', 'stub',
  'agile', 'standup', 'sprint', 'model', 'vector', 'vectors', 'prompt', 'prompts', 'patterns', 'nodes', 'edges', 'node', 'queue', 'stack', 'heap',
  'tree', 'trees', 'graph', 'array', 'arrays', 'set', 'class', 'classes', 'extends', 'private', 'public', 'protected', 'abstract', 'actions', 'filters',
  'functions', 'scheduler', 'logs', 'log', 'env', 'secrets', 'plugins', 'plugin', 'extension', 'woo', 'wp', 'py', 'ts', 'rn', 'dp', 'di', 'pr', 'mr', 'ci', 'cd', 'db']);

const latin = (s) => /^[\x20-\x7E]+$/.test(s);

let INDEX = null;
let learnedRef = null;

function names(e) {
  const out = [e.term, e.id.replace(/-/g, ' '), ...String(e.ar || '').split('/'), ...(e.aka || [])];
  return [...new Set(out.map((x) => String(x).trim()).filter(Boolean))];
}

function build() {
  const learned = getState().wiki?.learned || {};
  if (INDEX && learnedRef === learned) return INDEX;
  learnedRef = learned;
  const all = [...ENTRIES, ...Object.values(learned).map((e) => ({ ...e, cat: 'mine', mine: true }))];
  const byId = new Map();
  const items = [];
  for (const e of all) {
    if (byId.has(e.id)) continue;
    byId.set(e.id, e);
    const nm = names(e);
    items.push({
      e,
      names: nm.map(norm).filter((n) => n.length >= 2),
      shortN: norm(`${e.ar} ${e.short}`),
      bodyN: norm(`${e.body || ''} ${e.tip || ''}`),
    });
  }
  // أسماء التظليل: الإنجليزي (مصطلح + بدائله) + العربي اللي كلمتين أو أكتر
  const hl = [];
  for (const { e } of items) {
    for (const n of names(e)) {
      const low = n.toLowerCase();
      if (NO_HIGHLIGHT.has(low)) continue;
      if (latin(n) ? n.replace(/[^A-Za-z0-9]/g, '').length >= 2 : n.trim().split(/\s+/).length >= 2) hl.push({ n, id: e.id, latin: latin(n), primary: norm(n) === norm(e.term) });
    }
  }
  hl.sort((a, b) => b.n.length - a.n.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = hl.length ? new RegExp(hl.map((h) => esc(h.n)).join('|'), 'gi') : null;
  // لو اسم مشترك بين مصطلحين (useEffect في hooks و use-effect) الأولوية للي هو اسمه الأساسي
  const hlMap = new Map();
  for (const h of hl) {
    const k = h.n.toLowerCase();
    const old = hlMap.get(k);
    if (!old || (h.primary && !old.primary)) hlMap.set(k, h);
  }
  INDEX = { all: items, byId, re, hlMap };
  return INDEX;
}

export const allEntries = () => build().all.map((x) => x.e);
export const getEntry = (id) => build().byId.get(id) || null;
export const entryCount = () => build().all.length;

const isLatinWord = (c) => !!c && /[A-Za-z0-9_]/.test(c);
const isArabicWord = (c) => !!c && /[\u0621-\u064A\u0660-\u0669]/.test(c);

/**
 * المصطلحات اللي في نص: [{ start, end, id }] — أول ظهور لكل مصطلح بس (عشان التظليل ميبقاش زحمة).
 */
export function findTerms(text, { all = false } = {}) {
  const { re, hlMap } = build();
  const s = String(text || '');
  if (!re || !s) return [];
  const out = [];
  const seen = new Set();
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(s))) {
    const h = hlMap.get(m[0].toLowerCase());
    if (!h) continue;
    const before = s[m.index - 1];
    const after = s[m.index + m[0].length];
    const bad = h.latin ? isLatinWord(before) || isLatinWord(after) : isArabicWord(before) || isArabicWord(after);
    if (bad) { re.lastIndex = m.index + 1; continue; }
    if (all || !seen.has(h.id)) {
      out.push({ start: m.index, end: m.index + m[0].length, id: h.id });
      seen.add(h.id);
    }
  }
  return out;
}

/** لو النص كله (كلمة bold مثلاً) هو اسم مصطلح */
export function termIdFor(text) {
  const n = norm(text);
  if (!n) return null;
  const { all } = build();
  for (const it of all) if (norm(it.e.term) === n) return it.e.id;
  for (const it of all) if (it.names.includes(n)) return it.e.id;
  return null;
}

/** «الدوكر» / «بالـ cache» / «والجافا» ← من غير أداة التعريف */
const stripAl = (w) => (w.length > 4 ? w.replace(/^(?:وال|بال|فال|كال|لل|ال)/, '') : w);
const words = (q) => [...new Set(norm(q).split(' ').filter((w) => w && !STOP.has(w) && w.length > 1).flatMap((w) => [w, stripAl(w)]))].filter((w) => w.length > 1 && !STOP.has(w));
const hasPhrase = (hay, needle) => (` ${hay} `).includes(` ${needle} `);

/** بحث بالترتيب: [{ e, score }] */
export function search(query, limit = 8) {
  const q = norm(query);
  if (!q) return [];
  const q2 = q.split(' ').map(stripAl).join(' ');
  const ws = words(query);
  const res = [];
  for (const it of build().all) {
    let score = 0;
    for (const n of it.names) {
      if (n === q || n === q2) score = Math.max(score, 60);
      else if (hasPhrase(q, n) || hasPhrase(q2, n)) score = Math.max(score, 25 + Math.min(n.length, 20));
      else if (n.startsWith(q) && q.length >= 3) score = Math.max(score, 18);
    }
    for (const w of ws) {
      if (it.names.some((n) => hasPhrase(n, w))) score += 5;
      else if (it.names.some((n) => n.startsWith(w) && w.length >= 3)) score += 3;
      if (hasPhrase(it.shortN, w)) score += 1.5;
      else if (hasPhrase(it.bodyN, w)) score += 0.4;
    }
    if (score > 0) res.push({ e: it.e, score });
  }
  res.sort((a, b) => b.score - a.score);
  return res.slice(0, limit);
}

/** نص Markdown لمصطلح (للإجابة المحلية والشيت) */
export function entryMd(e, { body = true } = {}) {
  const head = `### ${e.term}${e.ar ? ` — ${e.ar}` : ''}`;
  const parts = [head, e.short];
  if (body && e.body) parts.push(e.body);
  if (e.tip) parts.push(`> 💡 ${e.tip}`);
  return parts.filter(Boolean).join('\n\n');
}

const COMPARE = /(فرق|الفرق|\bvs\b|versus|ولا|مقارن|احسن من|أحسن من|difference)/i;

/**
 * إجابة من الموسوعة على سؤال: { kind: entry|compare|near|none, md, ids }
 * entry = لقينا المصطلح نفسه، compare = مقارنة بين اتنين، near = حاجات قريبة.
 */
export function localAnswer(question) {
  const q = String(question || '');
  const inQ = [];
  for (const t of findTerms(q)) if (!inQ.includes(t.id)) inQ.push(t.id);
  // كمان أي مصطلح اسمه مذكور حرفياً (حتى العامة زي stack و queue)
  const ranked = search(q, 6);
  for (const r of ranked) if (r.score >= 25 && !inQ.includes(r.e.id)) inQ.push(r.e.id);

  if (inQ.length >= 2 && COMPARE.test(q)) {
    const [a, b] = inQ.slice(0, 2).map(getEntry);
    const md = [
      `**${a.term}** ولا **${b.term}**؟ من موسوعة هامش 📚`,
      `- **${a.term}**: ${a.short}`,
      `- **${b.term}**: ${b.short}`,
      entryMd(a), entryMd(b),
    ].join('\n\n');
    return { kind: 'compare', md, ids: [a.id, b.id] };
  }
  const best = ranked[0];
  if (best && best.score >= 18) {
    const e = best.e;
    const rel = (e.rel || []).map(getEntry).filter(Boolean).slice(0, 4);
    const more = rel.length ? `\n\n**كمّل بـ:** ${rel.map((r) => r.term).join(' · ')}` : '';
    return { kind: 'entry', md: `${entryMd(e)}${more}`, ids: [e.id, ...rel.map((r) => r.id)] };
  }
  const near = ranked.filter((r) => r.score >= 4);
  if (near.length) {
    const top = near.slice(0, 3).map((r) => r.e);
    return {
      kind: 'near',
      md: `ملقتش إجابة مباشرة في الموسوعة، بس دول قريبين من سؤالك:\n\n${top.map((e) => `- **${e.term}**: ${e.short}`).join('\n')}`,
      ids: top.map((e) => e.id),
    };
  }
  return { kind: 'none', md: '', ids: [] };
}

/** مصطلح اليوم (ثابت طول اليوم) — للصفحة الاحتياطية */
export function entryOfDay(seed) {
  const list = ENTRIES.filter((e) => e.body && e.tip);
  return list[Math.abs(seed) % list.length];
}

/** يحوّل مصطلح لشكل «سطر اليوم» بتاع الصفحة */
export function entryAsConcept(e) {
  const code = /```(\w*)\n([\s\S]*?)```/.exec(e.body || '');
  const text = (e.body || '').replace(/```[\s\S]*?```/g, '').trim();
  return {
    title: `${e.term} — ${e.ar}`,
    explain_md: `${e.short}\n${text}`.trim(),
    highlight: '',
    code: code ? code[2].trim() : '',
    lang: code ? code[1] || 'text' : '',
    margin_note: '📚 من الموسوعة',
    wiki: e.id,
  };
}

/** للاختبار: يمسح الكاش */
export const _reset = () => { INDEX = null; learnedRef = null; };
