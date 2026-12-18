// منطق نقي لتحديد النص جوه هامش: تقسيم النص لكلمات، تحديد الجملة، واستخراج النص المحدد.
// (الواجهة في ui/seltext.js — الفصل ده عشان نقدر نختبره في Node من غير React)

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

/** أجزاء السطر بعد تفسير الماركداون: { k: code|bold|link|mark|plain, t: النص المعروض, u?: الرابط } */
export function inlineParts(text, mark) {
  const out = [];
  for (const p of String(text).split(INLINE).filter(Boolean)) {
    if (p.startsWith('`')) { out.push({ k: 'code', t: ` ${p.slice(1, -1)} ` }); continue; }
    if (p.startsWith('**') || p.startsWith('__')) { out.push({ k: 'bold', t: p.slice(2, -2).replace(/`/g, '') }); continue; }
    const link = /^\[([^\]]+)\]\((https?:[^)]+)\)$/.exec(p);
    if (link) { out.push({ k: 'link', t: link[1], u: link[2] }); continue; }
    const at = mark ? p.indexOf(mark) : -1;
    if (at >= 0) {
      if (at > 0) out.push({ k: 'plain', t: p.slice(0, at) });
      out.push({ k: 'mark', t: mark });
      if (at + mark.length < p.length) out.push({ k: 'plain', t: p.slice(at + mark.length) });
    } else out.push({ k: 'plain', t: p });
  }
  return out;
}

/**
 * بيعلّم المصطلحات جوه الأجزاء: plain ← بيتقسم لـ term، و bold/code اللي هو مصطلح ← term.
 * bold قصير مش في الموسوعة ← ask (تضغط عليه يسأل هامش). كل مصطلح بيتعلّم أول مرة بس في الفقرة.
 */
export function withTerms(parts, { find, idFor }) {
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    if (p.k === 'bold' || p.k === 'code') {
      const id = idFor(p.t.trim());
      if (id && !seen.has(id)) { seen.add(id); out.push({ ...p, term: id }); continue; }
      if (!id && p.k === 'bold' && p.t.trim().split(/\s+/).length <= 4 && p.t.trim().length >= 2) { out.push({ ...p, ask: p.t.trim() }); continue; }
      out.push(p);
      continue;
    }
    if (p.k !== 'plain') { out.push(p); continue; }
    let at = 0;
    for (const m of find(p.t)) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      if (m.start > at) out.push({ k: 'plain', t: p.t.slice(at, m.start) });
      out.push({ k: 'term', t: p.t.slice(m.start, m.end), term: m.id });
      at = m.end;
    }
    if (at < p.t.length) out.push({ k: 'plain', t: p.t.slice(at) });
  }
  return out;
}

/** مفتاح ثابت للفقرة (عشان التظليل يرجع لنفس الفقرة) */
export function paraKey(text) {
  let h = 5381;
  const s = String(text);
  for (let i = 0; i < s.length; i += 1) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `p${(h >>> 0).toString(36)}${s.length.toString(36)}`;
}

/** بيقسّم الأجزاء لكلمات ومسافات: [{ t, k, u, term, ask, w, p }] — w = رقم الكلمة (-1 للمسافات)، p = رقم الجزء */
export function tokenize(parts) {
  const out = [];
  let w = 0;
  parts.forEach((part, pi) => {
    for (const piece of part.t.split(/(\s+)/)) {
      if (piece === '') continue;
      const space = /^\s+$/.test(piece);
      out.push({ t: piece, k: part.k, u: part.u, term: part.term, ask: part.ask, w: space ? -1 : w++, p: pi });
    }
  });
  return out;
}

/** التظليلات اللي بتلمس الكلمة w */
export const hlAt = (list, w) => (list || []).find((h) => w >= h.from && w <= h.to) || null;

export const wordCount = (tokens) => tokens.reduce((n, t) => (t.w >= 0 ? n + 1 : n), 0);

const ENDS = /[.!?؟…؛]["'”’)»\]]*$/;

/** لكل كلمة: هل في فاصل جملة قبلها؟ (نهاية جملة قبلها أو سطر جديد) */
function breaks(tokens) {
  const words = tokens.filter((t) => t.w >= 0);
  const br = words.map(() => false);
  if (br.length) br[0] = true;
  let nl = false;
  let prev = -1;
  for (const tok of tokens) {
    if (tok.w < 0) { if (/\n/.test(tok.t)) nl = true; continue; }
    if (prev >= 0 && (nl || ENDS.test(words[prev].t))) br[tok.w] = true;
    nl = false;
    prev = tok.w;
  }
  return br;
}

/** حدود الجملة اللي فيها الكلمة w: [من, إلى] */
export function sentenceRange(tokens, w) {
  const br = breaks(tokens);
  const n = br.length;
  if (!n) return [0, 0];
  const at = Math.min(Math.max(w, 0), n - 1);
  let from = at;
  while (from > 0 && !br[from]) from -= 1;
  let to = at;
  while (to < n - 1 && !br[to + 1]) to += 1;
  return [from, to];
}

/** النص المحدد من كلمة `from` لكلمة `to` (بالمسافات اللي بينهم) */
export function rangeText(tokens, from, to) {
  let a = tokens.findIndex((t) => t.w === from);
  let b = tokens.findIndex((t) => t.w === to);
  if (a < 0 || b < 0) return '';
  if (b < a) [a, b] = [b, a];
  return tokens.slice(a, b + 1).map((t) => t.t).join('').trim();
}

/** التوسيع بزرار «وسّع»: من اللي متحدد → الجملة → الفقرة كلها */
export function expandRange(tokens, from, to) {
  const n = wordCount(tokens);
  const [sa, sb] = sentenceRange(tokens, from);
  const growsSentence = sa <= from && sb >= to && (sa < from || sb > to);
  return growsSentence ? [sa, sb] : [0, n - 1];
}

/**
 * بيخمّن الكلمة اللي اتضغط عليها بالضغطة الطويلة من سطور onTextLayout.
 * lines: [{ text, x, y, width, height }]. بيرجّع رقم كلمة أو null لو مفيش معلومات كفاية.
 */
export function estimateWord(tokens, lines, x, y, { rtl = true } = {}) {
  if (!Array.isArray(lines) || !lines.length || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  let li = lines.findIndex((l) => y >= l.y && y <= l.y + l.height);
  if (li < 0) li = y < lines[0].y ? 0 : lines.length - 1;
  const L = lines[li];
  const width = Math.max(1, L.width || 1);
  const frac = Math.min(1, Math.max(0, rtl ? (L.x + width - x) / width : (x - L.x) / width));
  const before = lines.slice(0, li).reduce((a, l) => a + String(l.text).length, 0);
  const text = String(L.text).replace(/\s+$/, '');
  const lead = rtl ? 1 : 0; // علامة RLM اللي T بيحطها في أول الفقرة
  const off = Math.max(0, before + Math.min(Math.max(text.length - 1, 0), Math.floor(frac * text.length)) - lead);
  let pos = 0;
  let hit = -1;
  for (let i = 0; i < tokens.length; i += 1) {
    pos += tokens[i].t.length;
    if (off < pos) { hit = i; break; }
  }
  if (hit < 0) hit = tokens.length - 1;
  if (hit < 0) return null;
  if (tokens[hit].w >= 0) return tokens[hit].w;
  for (let i = hit + 1; i < tokens.length; i += 1) if (tokens[i].w >= 0) return tokens[i].w;
  for (let i = hit - 1; i >= 0; i -= 1) if (tokens[i].w >= 0) return tokens[i].w;
  return null;
}
