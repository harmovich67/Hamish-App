// Client ثابت ومستقر لـ Gemini REST — الأساسي: gemini-3.5-flash-lite (الأسرع والأعلى في الكوتة المجانية).
// - بيفلتر الموديلات المضمونة بس (بدون أي موديلات تجريبية أو ملهاش لزمة).
// - بينظّم الطلبات بفاصل خفيف + يعيد المحاولة تلقائياً عند 429 اللحظي أو تعثّر بحث الويب،
//   وعشان كده مبيفصلش ولا يطلّع رسالة "وصلت لحد الاستخدام" على الفاضي.
import { fetch } from 'expo/fetch';
import { getState, update } from '../store/store';
import { classify, coolSeconds, messageFor, moreImportant, reasonShort } from './aierr';
import { dayKey } from './ar';
import { toast } from './events';
import { getKey, getKeys } from './key';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/** الموديل الأساسي: gemini-3.5-flash-lite + بدائل مضمونة قليلة لو فعلاً فيه كوتة أو عطل */
export const MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_MODELS = { pro: MODEL, lite: MODEL };
export const CURATED_PRO = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-2.0-flash',
];
export const CURATED_LITE = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.6-flash',
  'gemini-2.0-flash',
];

const CURATED_SET = new Set([...CURATED_PRO, ...CURATED_LITE]);
const SKIP_MODEL = /embedding|tts|image|imagen|veo|live|audio|robotics|computer-use|aqa|learnlm|gemma|nano|banana|vision|deep-research|exp|thinking|customtools|dialog|native-audio|preview|-\d{3}$|-latest$|^gemini-1\./i;
const STABLE_FLASH = /^gemini-(2\.\d+|3(?:\.\d+)?)-flash(?:-lite)?$/;

/** بعد كام ms من غير ولا حرف نعتبر هامش «اتأخر» ونطلّع الموسوعة */
export const SLOW_MS = 5500;
const CREDITS_PAUSE = 5 * 60000;
const MODELS_TTL = 24 * 3600000;
const MAX_CHAIN = 3;
const MIN_GAP_MS = 1200; // فاصل بسيط بين الطلبات المتتالية على نفس المفتاح عشان منضربش RPM

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const version = (name) => parseFloat(/gemini-(\d+(?:\.\d+)?)/.exec(name)?.[1] || '0');
const isLite = (n) => /flash-lite/.test(n);
const isGemini3Plus = (n) => version(n) >= 3;

/** يستخرج ثواني الانتظار المطلوبة من رسالة خطأ 429 لو جوجل بعتتها */
function retryDelayMs(e) {
  const blob = `${e?.raw || ''} ${JSON.stringify(e?.details || [])}`;
  const m = /retry in ([\d.]+)s/i.exec(blob) || /"retryDelay":"([\d.]+)s"/.exec(blob);
  if (!m) return 3500;
  return Math.ceil(Number(m[1]) * 1000) + 500;
}

/** يصفّي قايمة الموديلات ويسيب المضمون والشغال بس — مفيش موديلات تجريبية أو ملهاش لزمة */
export function filterCleanModels(names = []) {
  const clean = [];
  for (const raw of names) {
    const n = String(raw || '').replace(/^models\//, '').trim();
    if (!n || SKIP_MODEL.test(n)) continue;
    if (CURATED_SET.has(n) || STABLE_FLASH.test(n)) {
      if (!clean.includes(n)) clean.push(n);
    }
  }
  return clean.sort((a, b) => {
    const ia = CURATED_PRO.indexOf(a);
    const ib = CURATED_PRO.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return version(b) - version(a) || a.localeCompare(b);
  });
}

export function pickDefaults(available = []) {
  const clean = filterCleanModels(available);
  if (!clean.length) return { ...DEFAULT_MODELS };
  const primary = CURATED_PRO.find((m) => clean.includes(m)) || clean.find(isLite) || clean[0];
  return { pro: primary, lite: primary };
}

export function activeModelLabel() {
  const ai = getState().ai;
  if (ai.auto === false && ai.models?.pro) return ai.models.pro;
  if (ai.active?.model) return ai.active.model;
  return pickDefaults(ai.available).pro;
}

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

// تنظيم بسيط للطلبات على نفس المفتاح عشان مكالمتين ورا بعض ميضربوش 429 RPM
const lastCallAt = new Map();
async function paceSlot(slot, signal) {
  const prev = lastCallAt.get(slot) || 0;
  const wait = MIN_GAP_MS - (Date.now() - prev);
  if (wait > 0) {
    await sleep(wait);
    if (signal?.aborted) throw new AiError('اتلغى الطلب', 0, 'network');
  }
  lastCallAt.set(slot, Date.now());
}

async function request(url, init, timeout = 90000, signal, slot = 0, skipPace = false) {
  const key = await getKey(slot);
  if (!key) throw new AiError(messageFor('nokey'), -1, 'nokey');
  if (!skipPace) await paceSlot(slot, signal);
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
    signal?.removeEventListener?.('abort', onAbort);
    const timedOut = ctrl.signal.aborted && !signal?.aborted;
    throw new AiError(messageFor(timedOut ? 'timeout' : 'network'), 0, timedOut ? 'timeout' : 'network');
  }
  if (!res.ok) {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', onAbort);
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
  return {
    res,
    done: () => {
      clearTimeout(timer);
      signal?.removeEventListener?.('abort', onAbort);
    },
  };
}

const partsText = (parts = []) => parts.filter((p) => !p.thought).map((p) => p.text || '').join('');

function body(model, contents, opts, minimal = false) {
  const gen = { maxOutputTokens: opts.max ?? 8192 };
  // Gemini 3.5+ مبيقبلش أو بيتجاهل temperature — نبعتها لـ 2.x بس
  if (!minimal && !isGemini3Plus(model) && opts.temperature != null) {
    gen.temperature = opts.temperature;
  }
  // في 2.5-flash بس نوقف التفكير في الطلبات البسيطة عشان السرعة
  if (!minimal && !opts.search && !opts.schema && /^gemini-2\.5-flash$/.test(model)) {
    gen.thinkingConfig = { thinkingBudget: 0 };
  }
  if (opts.schema) {
    gen.responseMimeType = 'application/json';
    if (minimal) gen.responseSchema = opts.schema;
    else gen.responseJsonSchema = opts.schema;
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

async function generateOnce(model, contents, opts, slot, minimal = false) {
  const { res, done } = await request(
    `${BASE}/${encodeURIComponent(model)}:generateContent`,
    { method: 'POST', body: body(model, contents, opts, minimal) },
    opts.timeout,
    opts.signal,
    slot,
  );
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

async function generate(model, contents, opts, slot) {
  try {
    return await generateOnce(model, contents, opts, slot, false);
  } catch (e) {
    if (opts.signal?.aborted) throw e;
    // لو 400 بسبب schema أو thinkingConfig أو temperature → نجرب بنفس الموديل بـ payload نضيف
    if (e.kind === 'unsupported' && !opts.search) {
      return generateOnce(model, contents, opts, slot, true);
    }
    // لو السيرفر مضغوط لحظياً أو رد فاضي → إعادة محاولة سريعة مرة واحدة
    if (e.kind === 'busy' || e.kind === 'other') {
      await sleep(1200);
      if (opts.signal?.aborted) throw e;
      return generateOnce(model, contents, opts, slot, false);
    }
    // لو 429 RPM لحظي بمدة انتظار قصيرة (≤ 10 ثواني) → نستنى ونعيد على نفس الموديل بدل ما نفصل!
    if (e.kind === 'quota' && !opts.search) {
      const wait = retryDelayMs(e);
      if (wait <= 10000) {
        await sleep(wait);
        if (opts.signal?.aborted) throw e;
        return generateOnce(model, contents, opts, slot, false);
      }
    }
    throw e;
  }
}

/* ------------------------------------------------------------------ الموديلات والاستراحة والمفتاح الاحتياطي */
const coolKey = (slot, model) => `${slot}|${model}`;
const coolUntil = (slot, model) => getState().ai.cool?.[coolKey(slot, model)] || 0;
const isCool = (slot, model) => coolUntil(slot, model) > Date.now();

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
  update('ai', { cool: {}, creditsUntil: {}, lastFail: null });
}

let ensurePromise = null;
/** يتأكد مرة في اليوم من قايمة الموديلات النضيفة المتاحة لمفتاحك بدون ما يبطئ الطلب */
async function ensureModels() {
  const ai = getState().ai;
  const clean = filterCleanModels(ai.available || []);
  if (clean.length && Date.now() - (ai.availableAt || 0) < MODELS_TTL) return;
  if (ensurePromise) return ensurePromise;
  ensurePromise = checkKey(0).catch(() => null).finally(() => { ensurePromise = null; });
  await ensurePromise;
}

/**
 * يرجّع الموديل المختار أولاً (افتراضياً gemini-3.5-flash-lite).
 * لو المستخدم مثبّت موديل بعينه → بيفضل عليه (مع بديل واحد بس في حالة nomodel/404 أو كوتة).
 * لو تلقائي → gemini-3.5-flash-lite الأول + بديلين مضمونين بس (مفيش موديلات عشوائية).
 */
function chainFor(tier, slot) {
  const { models, auto, available = [] } = getState().ai;
  const clean = filterCleanModels(available);
  const curated = tier === 'lite' ? CURATED_LITE : CURATED_PRO;
  const pinned = auto === false ? (models?.pro || models?.lite) : null;

  if (pinned && !SKIP_MODEL.test(pinned)) {
    const backups = (clean.length ? curated.filter((m) => clean.includes(m)) : curated).filter((m) => m !== pinned);
    const list = [pinned, ...backups.slice(0, 1)];
    const ready = list.filter((m) => !isCool(slot, m));
    return ready.length ? ready : [pinned];
  }

  const ordered = [...new Set([...curated, ...clean])];
  const valid = clean.length ? ordered.filter((m) => clean.includes(m)) : ordered;
  const base = (valid.length ? valid : curated).slice(0, MAX_CHAIN);
  const ready = base.filter((m) => !isCool(slot, m));
  if (ready.length) return ready;
  const soonest = [...base].sort((a, b) => coolUntil(slot, a) - coolUntil(slot, b))[0];
  return soonest ? [soonest] : [MODEL];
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
  if (!first || !(slot > 0)) return;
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
  update('ai', { lastFail: { kind, at: Date.now(), tried: tried.slice(0, 6) } });
  return err;
}

/** بيجرّب الموديلات المضمونة بالترتيب (وبعدها المفتاح الاحتياطي) لحد ما حد يرد */
async function withFallback(tier, call, signal) {
  const keys = await getKeys();
  if (!keys.length) throw new AiError(messageFor('nokey'), -1, 'nokey');
  await ensureModels();
  const tried = [];
  let best = null;
  for (const { slot } of keys) {
    if (keyPaused(slot) && keys.length > 1) {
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
        if (kind === 'nokey' || kind === 'badkey') break;
        if (kind === 'network' || kind === 'timeout') { e.tried = tried; throw e; }
        if (kind === 'credits') { credits += 1; if (credits >= 2) break; continue; }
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
  const contents = [{ role: 'user', parts: [{ text: prompt }, ...images.map((i) => ({ inlineData: { mimeType: i.mime, data: i.data } }))] }];
  const base = { system, temperature, max, schema, signal, timeout: 100000 };
  return withFallback(tier, async (model, slot) => {
    let r;
    if (search) {
      try {
        r = await generate(model, contents, { ...base, search: true }, slot);
        r.json = parseJson(r.text);
      } catch (e) {
        // لو المفتاح نفسه غلط أو مفيش نت نوقف؛ غير كده (حتى 429 بتاع Google Search Grounding!) نكمل بدون search
        if (['nokey', 'badkey', 'credits', 'nomodel', 'denied', 'network', 'timeout'].includes(e.kind)) throw e;
      }
      // لو بحث الويب تعثّر أو وصل لحد البحث المجاني، نكمّل فوراً بنفس الموديل بدون بحث بدل ما نضرب 429 على الفاضي!
      if (!r?.json) {
        r = await generate(model, contents, { ...base, search: false }, slot);
        r.json = parseJson(r.text);
      }
    } else {
      r = await generate(model, contents, base, slot);
      r.json = parseJson(r.text);
    }
    if (!r.json || required.some((k) => !(k in r.json))) throw new AiError('هامش رد بشكل غريب، جرّب تاني.', 1, 'other');
    return { data: r.json, model: r.model, sources: r.sources || [] };
  }, signal);
}

/** Streaming عبر SSE — ولو الـ stream فصل أو ضرب 429 لحظي بيعيد ويكمّل بـ generate المستقر */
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
    const opts = { system, temperature, max, signal, timeout: 120000 };
    let req;
    try {
      req = await request(
        `${BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        { method: 'POST', body: body(model, contents, opts) },
        120000,
        signal,
        slot,
      );
    } catch (e) {
      if (signal?.aborted) throw e;
      // لو 429 لحظي أو 400/500 على الـ stream → نستنى ونكمل بـ generate العادي (اللي فيه retry)
      if (e.kind === 'quota' || e.kind === 'busy' || e.kind === 'unsupported') {
        const wait = e.kind === 'quota' ? retryDelayMs(e) : 1200;
        if (wait <= 10000) {
          await sleep(wait);
          if (signal?.aborted) throw e;
          const r = await generate(model, contents, opts, slot);
          onText?.(r.text);
          return { text: r.text, model: r.model };
        }
      }
      throw e;
    }
    const { res, done } = req;
    if (!res.body || typeof res.body.getReader !== 'function') {
      done();
      const r = await generate(model, contents, opts, slot);
      onText?.(r.text);
      return { text: r.text, model: r.model };
    }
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
      if (signal?.aborted) throw e;
      if (!full) {
        if (e instanceof AiError && ['badkey', 'nokey', 'credits', 'quota_day', 'nomodel', 'denied'].includes(e.kind)) throw e;
        if (e instanceof AiError && e.kind === 'quota') {
          const wait = retryDelayMs(e);
          if (wait > 10000) throw e;
          await sleep(wait);
        }
        const r = await generate(model, contents, opts, slot);
        onText?.(r.text);
        return { text: r.text, model: r.model };
      }
    } finally {
      done();
    }
    countUsage(meta);
    if (!full) {
      const r = await generate(model, contents, opts, slot);
      onText?.(r.text);
      return { text: r.text, model: r.model };
    }
    return { text: full, model };
  }, signal);
}

/** يتأكد من المفتاح ويجيب الموديلات المضمونة والنضيفة بس المتاحة لمفتاحك */
export async function checkKey(slot = 0) {
  const { res, done } = await request(`${BASE}?pageSize=200`, { method: 'GET' }, 20000, undefined, (await getKey(slot)) ? slot : 0, true);
  let data;
  try { data = await res.json(); } finally { done(); }
  const raw = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace('models/', ''));
  const clean = filterCleanModels(raw);
  const picked = pickDefaults(clean);
  update('ai', (s) => {
    const keepUser = s.auto === false && s.models?.pro && clean.includes(s.models.pro);
    return {
      ...s,
      available: clean,
      availableAt: Date.now(),
      models: keepUser ? s.models : picked,
      cool: {},
      creditsUntil: {},
      lastFail: null,
    };
  });
  return clean;
}
