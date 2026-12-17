// Client خفيف لـ Gemini REST + اختيار الموديل والبديل (نفس منطق src/AI في الموقع).
import { fetch } from 'expo/fetch';
import { getState, update } from '../store/store';
import { dayKey } from './ar';
import { getKey } from './key';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const DEFAULT_MODELS = { pro: 'gemini-3.6-flash', lite: 'gemini-3.5-flash-lite' };

export class AiError extends Error {
  constructor(message, code = 0) {
    super(message);
    this.code = code;
  }
}

const NO_KEY = 'حط مفتاح Gemini من صفحة «أنا» عشان هامش يشتغل.';

function friendly(code, msg) {
  if (code === 429) return 'هامش واخد استراحة قصيرة (وصلنا لحد الـ quota بتاع Gemini) — جرّب كمان كام دقيقة.';
  if (code === 400 && /api key/i.test(msg)) return 'مفتاح Gemini مش صح — راجعه من صفحة «أنا».';
  if (code === 403) return 'المفتاح اترفض (403) — اتأكد إنه شغال ومسموح له بـ Generative Language API.';
  if (code === 404) return 'الموديل ده مش متاح لمفتاحك — غيّره من صفحة «أنا».';
  if (code >= 500) return 'سيرفر Gemini مشغول دلوقتي، جرّب كمان شوية.';
  return msg || 'حصلت مشكلة مع Gemini.';
}

async function request(url, init, timeout = 100000, signal) {
  const key = await getKey();
  if (!key) throw new AiError(NO_KEY, -1);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener?.('abort', onAbort);
  let res;
  try {
    res = await fetch(url, {
      ...init,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key, ...(init?.headers || {}) },
    });
  } catch (e) {
    clearTimeout(timer);
    throw new AiError(ctrl.signal.aborted ? 'الرد اتأخر أوي — جرّب تاني.' : 'مفيش نت — هامش مستني الشبكة ترجع.', 0);
  }
  if (!res.ok) {
    clearTimeout(timer);
    let msg = '';
    try {
      const d = await res.json();
      msg = d?.error?.message || d?.[0]?.error?.message || '';
    } catch { /* not json */ }
    const err = new AiError(friendly(res.status, msg), res.status);
    err.raw = msg;
    throw err;
  }
  return { res, done: () => clearTimeout(timer) };
}

const partsText = (parts = []) => parts.filter((p) => !p.thought).map((p) => p.text || '').join('');

function body(contents, opts) {
  const gen = { temperature: opts.temperature ?? 0.7, maxOutputTokens: opts.max ?? 8192 };
  if (opts.schema) {
    gen.responseMimeType = 'application/json';
    gen.responseJsonSchema = opts.schema;
  }
  const out = { contents, generationConfig: gen };
  if (opts.system) out.systemInstruction = { parts: [{ text: opts.system }] };
  if (opts.search) out.tools = [{ google_search: {} }];
  return JSON.stringify(out);
}

function countUsage(meta = {}) {
  const day = dayKey();
  const inT = meta.promptTokenCount || 0;
  const outT = (meta.candidatesTokenCount || 0) + (meta.thoughtsTokenCount || 0);
  update('ai', (s) => {
    const cur = s.usage[day] || { calls: 0, in: 0, out: 0 };
    const usage = { ...s.usage, [day]: { calls: cur.calls + 1, in: cur.in + inT, out: cur.out + outT } };
    for (const k of Object.keys(usage).sort().slice(0, -30)) delete usage[k];
    return { ...s, usage };
  });
}

export function parseJson(text) {
  const clean = String(text).replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(clean); } catch { /* try to cut */ }
  const a = clean.indexOf('{');
  const b = clean.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try { return JSON.parse(clean.slice(a, b + 1)); } catch { return null; }
  }
  return null;
}

async function generate(model, contents, opts) {
  const { res, done } = await request(`${BASE}/${encodeURIComponent(model)}:generateContent`, { method: 'POST', body: body(contents, opts) }, opts.timeout, opts.signal);
  let data;
  try {
    data = await res.json();
  } finally {
    done();
  }
  const cand = data.candidates?.[0] || {};
  const text = partsText(cand.content?.parts);
  countUsage(data.usageMetadata);
  if (!text && cand.finishReason !== 'STOP') throw new AiError('الرد رجع فاضي، جرّب تاني.', 0);
  const sources = (cand.groundingMetadata?.groundingChunks || [])
    .map((c) => ({ title: c.web?.title || '', url: c.web?.uri || '' }))
    .filter((s) => /^https?:\/\//.test(s.url))
    .slice(0, 6);
  return { text, sources, model };
}

/** ترتيب الموديلات: المطلوب ← البديل ← الافتراضي (من غير تكرار ومن غير اللي واخد استراحة) */
function modelsFor(tier) {
  const { models, cool = {} } = getState().ai;
  const order = tier === 'pro'
    ? [models.pro, models.lite, DEFAULT_MODELS.pro, DEFAULT_MODELS.lite]
    : [models.lite, models.pro, DEFAULT_MODELS.lite, DEFAULT_MODELS.pro];
  const list = [...new Set(order.filter(Boolean))].filter((m) => !(cool[m] > Date.now()));
  if (!list.length) throw new AiError(friendly(429, ''), 429);
  return list;
}

function coolDown(model, e) {
  if (e.code !== 429) return;
  const m = /retry in ([\d.]+)s/i.exec(e.raw || '');
  const secs = m ? Math.ceil(Number(m[1])) + 2 : /quota/i.test(e.raw || '') ? 3600 : 300;
  update('ai', (s) => ({ ...s, cool: { ...s.cool, [model]: Date.now() + secs * 1000 } }));
}

/** أخطاء مينفعش نبدّل فيها موديل */
const fatal = (e) => e.code === -1 || e.code === 403 || (e.code === 400 && /api key/i.test(e.raw || ''));

async function withFallback(tier, call, signal) {
  let last;
  for (const model of modelsFor(tier).slice(0, 3)) {
    try {
      return await call(model);
    } catch (e) {
      last = e;
      if (signal?.aborted || fatal(e) || e.code === 0 && /نت|اتأخر/.test(e.message)) throw e;
      coolDown(model, e);
    }
  }
  throw last;
}

/** نداء بيرجع JSON مطابق للـ schema */
export async function aiJson({ tier = 'pro', prompt, schema, system, temperature = 0.7, max = 8192, search = false, required = [], images = [], signal }) {
  // images: [{ mime: 'image/png', data: '<base64>' }] — بتتبعت كـ inlineData (للمسودّة بالرؤية)
  const contents = [{ role: 'user', parts: [{ text: prompt }, ...images.map((i) => ({ inlineData: { mimeType: i.mime, data: i.data } }))] }];
  const base = { system, temperature, max, schema, signal, timeout: 120000 };
  return withFallback(tier, async (model) => {
    let r;
    if (search) {
      try {
        r = await generate(model, contents, { ...base, search: true });
        r.json = parseJson(r.text);
      } catch (e) {
        if (e.code !== 400 || fatal(e)) throw e;
      }
      if (!r?.json) {
        // خطوتين: بحث بنص حر ← تحويل لـ JSON
        const free = await generate(model, contents, { ...base, schema: null, search: true });
        const lite = getState().ai.models.lite || DEFAULT_MODELS.lite;
        r = await generate(lite, [{ role: 'user', parts: [{ text: `حوّل المحتوى ده لـ JSON مطابق للـ schema بالظبط. متضيفش معلومات من عندك.\n\n<content>\n${free.text}\n</content>` }] }],
          { ...base, system: 'You convert text to strict JSON.', temperature: 0.2 });
        r.json = parseJson(r.text);
        r.sources = free.sources;
        r.model = model;
      }
    } else {
      r = await generate(model, contents, base);
      r.json = parseJson(r.text);
    }
    if (!r.json || required.some((k) => !(k in r.json))) throw new AiError('هامش رد بشكل غريب، جرّب تاني.', 1);
    return { data: r.json, model: r.model, sources: r.sources || [] };
  }, signal);
}

/** Streaming عبر SSE — كل جزء بيتبعت لـ onText بالنص المتجمع */
export async function aiStream({ tier = 'pro', contents, system, temperature = 0.8, max = 4096, onText, signal }) {
  return withFallback(tier, async (model) => {
    let full = '';
    let meta;
    const { res, done } = await request(`${BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
      { method: 'POST', body: body(contents, { system, temperature, max }) }, 150000, signal);
    try {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        buf += decoder.decode(value, { stream: true });
        let pos;
        while ((pos = buf.indexOf('\n')) !== -1) {
          const line = buf.slice(0, pos).trim();
          buf = buf.slice(pos + 1);
          if (!line.startsWith('data:')) continue;
          let j;
          try { j = JSON.parse(line.slice(5)); } catch { continue; }
          if (j.error) throw new AiError(j.error.message || 'stream error', j.error.code || 500);
          const piece = partsText(j.candidates?.[0]?.content?.parts);
          if (piece) {
            full += piece;
            onText?.(full);
          }
          if (j.usageMetadata) meta = j.usageMetadata;
        }
      }
    } catch (e) {
      // لو الكلام بدأ يوصل نسيبه زي ما هو بدل ما نبدأ من الأول
      if (!full) throw e instanceof AiError ? e : new AiError('الاتصال اتقطع، جرّب تاني.', 0);
    } finally {
      done();
    }
    countUsage(meta);
    if (!full) throw new AiError('هامش مردّش، جرّب تاني.', 1);
    return { text: full, model };
  }, signal);
}

const version = (name) => parseFloat(/gemini-(\d+(?:\.\d+)?)/.exec(name)?.[1] || '0');
const newest = (list, re) => list.filter((n) => re.test(n)).sort((a, b) => version(b) - version(a))[0];

/** يتأكد من المفتاح ويجيب الموديلات المتاحة، ولو التلقائي شغال يختار أحدث flash */
export async function checkKey() {
  const { res, done } = await request(`${BASE}?pageSize=200`, { method: 'GET' }, 20000);
  let data;
  try { data = await res.json(); } finally { done(); }
  const names = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace('models/', ''))
    .filter((n) => n.startsWith('gemini-'));
  update('ai', (s) => {
    const models = { ...s.models };
    if (s.auto) {
      models.pro = newest(names, /^gemini-\d+(\.\d+)?-flash$/) || DEFAULT_MODELS.pro;
      models.lite = newest(names, /^gemini-\d+(\.\d+)?-flash-lite$/) || DEFAULT_MODELS.lite;
    }
    return { ...s, available: names, models, cool: {} };
  });
  return names;
}
