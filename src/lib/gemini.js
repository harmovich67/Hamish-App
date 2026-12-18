// Client خفيف لـ Gemini REST — موديل واحد بس: gemini-3.5-flash-lite (أسرع وأرخص، thinking = MINIMAL).
// لو الأساسي خلص رصيده/كوتته → المفتاح الاحتياطي بنفس الموديل. ولو الرد اتأخر عن SLOW_MS → onSlow (الموسوعة تلحق).
import { fetch } from 'expo/fetch';
import { getState, update } from '../store/store';
import { classify, coolSeconds, messageFor, moreImportant, reasonShort } from './aierr';
import { dayKey } from './ar';
import { toast } from './events';
import { getKey, getKeys } from './key';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_MODELS = { pro: MODEL, lite: MODEL };
/** بعد كام ms من غير ولا حرف نعتبر هامش «اتأخر» ونطلّع الموسوعة */
export const SLOW_MS = 5000;
const CREDITS_PAUSE = 10 * 60000;

export class AiError extends Error {
  constructor(message, code = 0, kind) {
    super(message);
    this.code = code;
    this.kind = kind || (code === -1 ? 'nokey' : code === 0 ? 'network' : code >= 500 ? 'busy' : 'other');
    this.tried = [];
  }
}

function fromHttp(status, msg, details) {
  const kind = classify(status, msg, details);
  const err = new AiError(messageFor(kind, { backup: !!getState().ai.hasKey2, raw: msg }), status, kind);
  err.raw = msg;
  err.details = details;
  return err;
}

async function request(url, init, timeout = 100000, signal, slot = 0) {
  const key = await getKey(slot);
  if (!key) throw new AiError(messageFor('nokey'), -1, 'nokey');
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
    const timedOut = ctrl.signal.aborted && !signal?.aborted;
    throw new AiError(messageFor(timedOut ? 'timeout' : 'network'), 0, timedOut ? 'timeout' : 'network');
  }
  if (!res.ok) {
    clearTimeout(timer);
    let msg = '';
    let details = [];
    try {
      const d = await res.json();
      const e = d?.error || d?.[0]?.error;
      msg = e?.message || '';
      details = e?.details || [];
    } catch { /* not json */ }
    throw fromHttp(res.status, msg, details);
  }
  return { res, done: () => clearTimeout(timer) };
}

const partsText = (parts = []) => parts.filter((p) => !p.thought).map((p) => p.text || '').join('');

function body(contents, opts) {
  const gen = { temperature: opts.temperature ?? 0.7, maxOutputTokens: opts.max ?? 8192 };
  // أقل تفكير = أسرع رد (مع البحث بنسيب الافتراضي عشان الأداة متقفلش بدري)
  if (!opts.search) gen.thinkingConfig = { thinkingLevel: 'MINIMAL' };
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

async function generate(model, contents, opts, slot) {
  const { res, done } = await request(`${BASE}/${encodeURIComponent(model)}:generateContent`, { method: 'POST', body: body(contents, opts) }, opts.timeout, opts.signal, slot);
  let data;
  try {
    data = await res.json();
  } finally {
    done();
  }
  const cand = data.candidates?.[0] || {};
  const text = partsText(cand.content?.parts);
  countUsage(data.usageMetadata);
  if (!text && cand.finishReason !== 'STOP') throw new AiError('الرد رجع فاضي، جرّب تاني.', 1, 'other');
  const sources = (cand.groundingMetadata?.groundingChunks || [])
    .map((c) => ({ title: c.web?.title || '', url: c.web?.uri || '' }))
    .filter((s) => /^https?:\/\//.test(s.url))
    .slice(0, 6);
  return { text, sources, model };
}

/* ------------------------------------------------------------------ الموديل والمفتاح الاحتياطي */
const coolKey = (slot, model) => `${slot}|${model}`;
const isCool = (slot, model) => (getState().ai.cool?.[coolKey(slot, model)] || 0) > Date.now();

function coolDown(slot, model, kind, e) {
  const secs = coolSeconds(kind, e.raw || '', e.details || []);
  if (!secs) return;
  update('ai', (s) => {
    const cool = { ...s.cool };
    const now = Date.now();
    for (const k of Object.keys(cool)) if (cool[k] < now) delete cool[k];
    cool[coolKey(slot, model)] = now + secs * 1000;
    return { ...s, cool };
  });
}

const keyPaused = (slot) => (getState().ai.creditsUntil?.[slot] || 0) > Date.now();
const pauseKey = (slot) => update('ai', (s) => ({ ...s, creditsUntil: { ...s.creditsUntil, [slot]: Date.now() + CREDITS_PAUSE } }));

/** يمسح فترات الاستراحة (بعد ما المستخدم يشحن الرصيد أو يضغط «جرّب تاني») */
export function clearCool() {
  update('ai', { cool: {}, creditsUntil: {} });
}

/** موديل واحد بس — لو واخد استراحة على المفتاح ده نروح للاحتياطي */
function chainFor(_tier, slot) {
  return isCool(slot, MODEL) ? [] : [MODEL];
}

/** بيشغّل onSlow مرة واحدة لو الرد مخلصش (أو مبدأش) في SLOW_MS */
export function slowTimer(onSlow, ms = SLOW_MS) {
  if (!onSlow) return { stop() {}, fired: () => false };
  let fired = false;
  const t = setTimeout(() => { fired = true; try { onSlow(); } catch { /* ignore */ } }, ms);
  return { stop() { clearTimeout(t); }, fired: () => fired };
}

const lastToast = new Map();
function noteSwitch(model, slot, tried) {
  const first = tried[0];
  update('ai', { active: { model, slot, at: Date.now() } });
  if (!first) return;
  if (!(slot > 0)) return;
  const text = `المفتاح الأساسي ${reasonShort(first.kind)} — شغّال دلوقتي على المفتاح الاحتياطي ✓`;
  if (Date.now() - (lastToast.get(text) || 0) < 20 * 60000) return;
  lastToast.set(text, Date.now());
  toast(text);
}

function summarize(best, tried) {
  const kind = best?.kind || 'other';
  const n = new Set(tried.filter((t) => t.model).map((t) => t.model)).size;
  const err = new AiError(messageFor(kind, { n, backup: !!getState().ai.hasKey2, raw: best?.raw || best?.message }), best?.code ?? 0, kind);
  err.raw = best?.raw;
  err.tried = tried;
  update('ai', { lastFail: { kind, at: Date.now(), tried: tried.slice(0, 8) } });
  return err;
}

/** بيجرّب الموديلات بالترتيب (وبعدها المفتاح الاحتياطي) لحد ما حد يرد */
async function withFallback(tier, call, signal) {
  const keys = await getKeys();
  if (!keys.length) throw new AiError(messageFor('nokey'), -1, 'nokey');
  const tried = [];
  let best = null;
  for (const { slot } of keys) {
    if (keyPaused(slot)) {
      best = moreImportant(best, new AiError(messageFor('credits'), 429, 'credits'));
      tried.push({ slot, kind: 'credits', paused: true });
      continue;
    }
    const chain = chainFor(tier, slot);
    if (!chain.length) {
      best = moreImportant(best, new AiError(messageFor('quota'), 429, 'quota'));
      continue;
    }
    let credits = 0;
    for (const model of chain) {
      try {
        const r = await call(model, slot);
        noteSwitch(model, slot, tried);
        if (tried.length || getState().ai.lastFail) update('ai', { lastFail: null });
        return r;
      } catch (e) {
        if (signal?.aborted) throw e;
        const kind = e.kind || 'other';
        tried.push({ model, slot, kind });
        best = moreImportant(best, e);
        if (kind === 'nokey' || kind === 'badkey') break; // المفتاح ده مش هينفع بأي موديل
        if (kind === 'network' || kind === 'timeout') { e.tried = tried; throw e; }
        if (kind === 'credits') { credits += 1; if (credits >= 2) break; continue; } // الرصيد على الحساب كله، كفاية موديلين
        coolDown(slot, model, kind, e);
      }
    }
    if (credits) pauseKey(slot);
  }
  throw summarize(best, tried);
}

/** نداء بيرجع JSON مطابق للـ schema */
export async function aiJson({ tier = 'pro', prompt, schema, system, temperature = 0.7, max = 8192, search = false, required = [], images = [], signal, onSlow }) {
  const slow = slowTimer(onSlow);
  try { return await aiJsonInner({ tier, prompt, schema, system, temperature, max, search, required, images, signal }); } finally { slow.stop(); }
}

async function aiJsonInner({ tier, prompt, schema, system, temperature, max, search, required, images, signal }) {
  // images: [{ mime: 'image/png', data: '<base64>' }] — بتتبعت كـ inlineData (للمسودّة بالرؤية)
  const contents = [{ role: 'user', parts: [{ text: prompt }, ...images.map((i) => ({ inlineData: { mimeType: i.mime, data: i.data } }))] }];
  const base = { system, temperature, max, schema, signal, timeout: 120000 };
  return withFallback(tier, async (model, slot) => {
    let r;
    if (search) {
      try {
        r = await generate(model, contents, { ...base, search: true }, slot);
        r.json = parseJson(r.text);
      } catch (e) {
        if (e.kind !== 'unsupported') throw e;
      }
      if (!r?.json) {
        // خطوتين: بحث بنص حر ← تحويل لـ JSON
        const free = await generate(model, contents, { ...base, schema: null, search: true }, slot);
        const convert = [{ role: 'user', parts: [{ text: `حوّل المحتوى ده لـ JSON مطابق للـ schema بالظبط. متضيفش معلومات من عندك.\n\n<content>\n${free.text}\n</content>` }] }];
        const cheap = MODEL;
        const opts = { ...base, system: 'You convert text to strict JSON.', temperature: 0.2 };
        r = await generate(cheap, convert, opts, slot);
        r.json = parseJson(r.text);
        r.sources = free.sources;
        r.model = model;
      }
    } else {
      r = await generate(model, contents, base, slot);
      r.json = parseJson(r.text);
    }
    if (!r.json || required.some((k) => !(k in r.json))) throw new AiError('هامش رد بشكل غريب، جرّب تاني.', 1, 'other');
    return { data: r.json, model: r.model, sources: r.sources || [] };
  }, signal);
}

/** Streaming عبر SSE — كل جزء بيتبعت لـ onText بالنص المتجمع */
export async function aiStream({ tier = 'pro', contents, system, temperature = 0.8, max = 4096, onText, signal, onSlow }) {
  let got = false;
  const slow = slowTimer(onSlow && (() => { if (!got) onSlow(); }));
  try {
    return await streamInner({ tier, contents, system, temperature, max, signal, onText: (full) => { got = true; slow.stop(); onText?.(full); } });
  } finally { slow.stop(); }
}

async function streamInner({ tier, contents, system, temperature, max, onText, signal }) {
  return withFallback(tier, async (model, slot) => {
    let full = '';
    let meta;
    const { res, done } = await request(`${BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
      { method: 'POST', body: body(contents, { system, temperature, max }) }, 150000, signal, slot);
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
          if (j.error) throw fromHttp(Number(j.error.code) || 500, j.error.message || 'stream error', j.error.details);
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
      if (!full) throw e instanceof AiError ? e : new AiError(messageFor('network'), 0, 'network');
    } finally {
      done();
    }
    countUsage(meta);
    if (!full) throw new AiError('هامش مردّش، جرّب تاني.', 1, 'other');
    return { text: full, model };
  }, signal);
}

/** يتأكد من المفتاح ويجيب الموديلات المتاحة، ولو التلقائي شغال يختار أحدث flash */
export async function checkKey(slot = 0) {
  const { res, done } = await request(`${BASE}?pageSize=200`, { method: 'GET' }, 20000, undefined, (await getKey(slot)) ? slot : 0);
  let data;
  try { data = await res.json(); } finally { done(); }
  const names = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace('models/', ''))
    .filter((n) => n.startsWith('gemini-'));
  update('ai', (s) => ({ ...s, available: names, availableAt: Date.now(), models: { ...DEFAULT_MODELS }, cool: {}, creditsUntil: {} }));
  return names;
}
