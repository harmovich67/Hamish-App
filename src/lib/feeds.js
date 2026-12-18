// الجريدة: بيجيب RSS/Atom من الموبايل مباشرة، وبعدين Flash-Lite يلخصها بالعربي.
import { fetch } from 'expo/fetch';
import { XMLParser } from 'fast-xml-parser';
import { Platform } from 'react-native';
import { getState, update } from '../store/store';
import { CATS, SOURCES, STACK_REPOS } from './content';
import { aiJson } from './gemini';
import * as P from './prompts';
import { SCHEMAS } from './schemas';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', trimValues: true, processEntities: true, htmlEntities: true, parseTagValue: false });

export function sourceList() {
  const { profile, feeds } = getState();
  const base = SOURCES.map(([name, url, category, tags]) => ({ name, url, category, tags }));
  for (const s of profile.stack) {
    for (const repo of STACK_REPOS[s] || []) {
      base.push({ name: `${repo.split('/')[1]} releases`, url: `https://github.com/${repo}/releases.atom`, category: 'release', tags: [s] });
    }
  }
  const all = [...base, ...feeds.custom.map((c) => ({ ...c, custom: true }))];
  return all.filter((s, i) => all.findIndex((x) => x.url === s.url) === i);
}

const list = (x) => (Array.isArray(x) ? x : x ? [x] : []);
const txt = (x) => (x == null ? '' : typeof x === 'object' ? txt(x['#text'] ?? (Array.isArray(x) ? x[0] : '')) : String(x));
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') {
    const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
  }
  return ENT[e.toLowerCase()] ?? m;
});
export const stripHtml = (s) => decode(decode(String(s)).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

export function cleanUrl(url) {
  const u = String(url || '').trim();
  const [head, query] = u.split('#')[0].split('?');
  if (!query) return head;
  const kept = query.split('&').filter((p) => !/^(utm_[^=]*|ref|source)=/i.test(p));
  return kept.length ? `${head}?${kept.join('&')}` : head;
}

export function parseFeed(xml) {
  const doc = parser.parse(xml);
  let raw = [];
  const channel = doc?.rss?.channel;
  const rdf = doc?.['rdf:RDF'];
  if (channel || rdf) {
    raw = list(channel ? channel.item : rdf.item).map((it) => ({
      url: txt(it.link) || txt(it.guid),
      title: txt(it.title),
      excerpt: txt(it.description) || txt(it['content:encoded']),
      published: txt(it.pubDate) || txt(it['dc:date']),
    }));
  } else if (doc?.feed) {
    raw = list(doc.feed.entry).map((en) => {
      const link = list(en.link).find((l) => !l['@_rel'] || l['@_rel'] === 'alternate') || list(en.link)[0];
      return {
        url: link?.['@_href'] || txt(en.id),
        title: txt(en.title),
        excerpt: txt(en.summary) || txt(en.content),
        published: txt(en.published) || txt(en.updated),
      };
    });
  } else {
    throw new Error('XML مش سليم');
  }
  return raw.slice(0, 30);
}

async function fetchOne(src) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(src.url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8', ...(Platform.OS === 'web' ? {} : { 'User-Agent': 'HamishReader/1.0 (+RSS reader)' }) },
    });
    if (!res.ok) throw new Error(String(res.status));
    return parseFeed(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

const DAY = 86400000;

export async function refreshFeeds({ onProgress } = {}) {
  const sources = sourceList().filter((s) => !getState().feeds.off[s.url]);
  const status = {};
  const found = [];
  let done = 0;
  const queue = [...sources];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let src = queue.shift(); src; src = queue.shift()) {
      try {
        const items = await fetchOne(src);
        status[src.url] = 'ok';
        for (const it of items) found.push({ ...it, src });
      } catch (e) {
        status[src.url] = e?.message || 'error';
      }
      onProgress?.(++done, sources.length);
    }
  }));

  let added = 0;
  update('feeds', (f) => {
    const have = new Set(f.items.map((i) => i.url));
    let nid = f.items.reduce((m, i) => Math.max(m, i.nid), Object.values(f.saved).reduce((m, i) => Math.max(m, i.nid), 0));
    const fresh = [];
    for (const it of found) {
      const title = stripHtml(it.title).slice(0, 300);
      const url = cleanUrl(it.url);
      if (!title || !/^https?:\/\//i.test(url) || have.has(url)) continue;
      const ts = Math.min(Date.parse(it.published) || Date.now(), Date.now());
      if (ts < Date.now() - 14 * DAY) continue;
      have.add(url);
      fresh.push({ nid: ++nid, url, title, excerpt: stripHtml(it.excerpt).slice(0, 700), ts, source: it.src.name, category: it.src.category, tags: it.src.tags || [], importance: 2 });
    }
    added = fresh.length;
    const items = [...fresh, ...f.items].filter((i) => i.ts > Date.now() - 14 * DAY).sort((a, b) => b.ts - a.ts).slice(0, 450);
    const ok = Object.values(status).some((s) => s === 'ok');
    return { ...f, items, status, lastFetch: ok ? Date.now() : f.lastFetch };
  });
  return { added, sources: sources.length, errors: Object.values(status).filter((s) => s !== 'ok').length };
}

/** يلخّص أهم الأخبار اللي لسه متلخصتش (دفعات ٢٠) */
export async function digestPending(batches = 1) {
  let total = 0;
  for (let b = 0; b < batches; b++) {
    const stack = getState().profile.stack;
    const pending = getState().feeds.items
      .filter((i) => !i.summary && !i.processed)
      .sort((a, c) => Math.min(stackHits(c, stack), 2) - Math.min(stackHits(a, stack), 2) || c.ts - a.ts)
      .slice(0, 20);
    if (!pending.length) break;
    const r = await aiJson({ tier: 'lite', prompt: P.feedDigest(pending), schema: SCHEMAS.feedDigest, system: P.system(), temperature: 0.3, required: ['items'] });
    const byId = new Map((r.data.items || []).map((x) => [Number(x.id), x]));
    const ids = new Set(pending.map((p) => p.nid));
    update('feeds', (f) => ({
      ...f,
      items: f.items.map((i) => {
        if (!ids.has(i.nid)) return i;
        const d = byId.get(i.nid);
        if (!d) return { ...i, processed: true };
        total += 1;
        return { ...i, processed: true, summary: d.summary_ar, why: d.why, category: CATS[d.category] ? d.category : i.category, tags: d.tags?.length ? d.tags : i.tags, importance: d.importance || 2 };
      }),
    }));
  }
  return total;
}

// كلمات كل تقنية في العنوان/المقتطف — عشان الخبر يتحسب "في مجالك" حتى لو لسه متلخصش.
const STACK_RX = {
  php: /\bphp\b|\bcomposer\b|\bwordpress\b|\bsymfony\b/i,
  laravel: /\blaravel\b|\beloquent\b|\blivewire\b|\binertia\b/i,
  javascript: /\bjavascript\b|\bjs\b|\becmascript\b|\btc39\b|\bbun\b|\bdeno\b|\bnpm\b/i,
  typescript: /\btypescript\b|\bts\b(?=[ -]|$)/i,
  node: /\bnode(?:\.?js)?\b|\bnpm\b|\bexpress\b/i,
  react: /\breact\b|\bjsx\b|\bremix\b|\bhooks\b/i,
  nextjs: /\bnext\.?js\b|\bvercel\b/i,
  vue: /\bvue(?:\.?js)?\b|\bnuxt\b|\bpinia\b/i,
  angular: /\bangular\b|\brxjs\b/i,
  tailwind: /\btailwind(?:css)?\b/i,
  python: /\bpython\b|\bpip\b|\bpypi\b|\bnumpy\b|\bpandas\b|\bcpython\b/i,
  django: /\bdjango\b/i,
  fastapi: /\bfastapi\b|\bpydantic\b|\bstarlette\b/i,
  go: /\bgolang\b|\bgo (?:1\.\d+|language|modules?|team)\b|\bgoroutines?\b/i,
  rust: /\brust(?:lang)?\b|\bcargo\b|\bcrates?\.io\b/i,
  java: /\bjava\b|\bjvm\b|\bopenjdk\b|\bjdk\b/i,
  spring: /\bspring(?: boot| framework)?\b/i,
  dotnet: /\.net\b|\bdotnet\b|\basp\.net\b|\bc#|\bblazor\b/i,
  kotlin: /\bkotlin\b|\bjetpack compose\b/i,
  swift: /\bswift(?:ui)?\b|\bxcode\b/i,
  flutter: /\bflutter\b|\bdart\b/i,
  docker: /\bdocker\b|\bcontainers?\b|\bpodman\b/i,
  kubernetes: /\bkubernetes\b|\bk8s\b|\bhelm\b|\bkubectl\b/i,
  postgres: /\bpostgres(?:ql)?\b|\bpgvector\b/i,
  mysql: /\bmysql\b|\bmariadb\b/i,
  redis: /\bredis\b|\bvalkey\b/i,
  ai: /\bai\b|\bllms?\b|\bgpt\b|\bclaude\b|\bgemini\b|\bopenai\b|\banthropic\b|machine learning|\bagents?\b|\bmodels?\b/i,
};

/** كام تقنية من مجال المستخدم الخبر ده بيخصها (tags + كلمات في العنوان) */
export function stackHits(item, stack) {
  const tags = (item.tags || []).map((t) => String(t).toLowerCase());
  const text = `${item.title || ''} ${String(item.excerpt || '').slice(0, 300)} ${item.summary || ''}`;
  let n = 0;
  for (const s of stack || []) {
    if (tags.includes(s) || (STACK_RX[s] && STACK_RX[s].test(text))) n += 1;
  }
  return n;
}

export function rankItems(items, stack) {
  return items
    .map((i) => {
      const hits = stackHits(i, stack);
      const age = (Date.now() - i.ts) / 3600000;
      return { ...i, mine: hits > 0, hits, rank: i.importance * 3 + Math.min(hits, 3) * 4 - age / 12 + (i.summary ? 1 : 0) };
    })
    .sort((a, b) => b.rank - a.rank);
}

export const NEWS_LIMIT = 7;

/**
 * أهم ٧ أخبار بس، وكلها في مجال المستخدم (الستاك اللي حدده).
 * لو المطابقة أقل من ٧ بنكمّل من أهم الأخبار العامة (متعلّمة إنها مش من مجاله).
 */
export function topNews(items, stack, n = NEWS_LIMIT) {
  const ranked = rankItems(items, stack);
  const mine = ranked.filter((i) => i.mine).slice(0, n);
  if (mine.length >= n || !stack?.length) return mine.length ? mine : ranked.slice(0, n);
  const rest = ranked.filter((i) => !i.mine && i.importance >= 3).slice(0, n - mine.length);
  const out = [...mine, ...rest];
  return out.length >= 3 ? out : [...out, ...ranked.filter((i) => !out.includes(i)).slice(0, 3 - out.length)];
}
