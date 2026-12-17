// تحدّي "امسك إنت القلم الأحمر": كود فيه ٢-٣ أخطاء وإنت تعلّم عليها (مولّد بالـ AI أو من تحديات جاهزة).
import CURATED from '../data/hunts.json';
import { getState, uid, update } from '../store/store';
import { FOCUS } from './content';
import { aiJson } from './gemini';
import { getKey } from './key';
import { activity, checkStickers } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';
import { addCard } from './srs';

export const HUNT_LANGS = ['php', 'javascript', 'typescript', 'python', 'sql', 'go'];
export const HUNT_FOCUS = { all: 'مختلط', bugs: 'أخطاء منطق', security: 'ثغرات أمان', perf: 'مشاكل أداء' };
export const KIND_NAMES = { bug: 'منطق', security: 'أمان', perf: 'أداء' };

function validAi(data, lang) {
  const code = String(data.code || '').replace(/\t/g, '    ').replace(/\s+$/, '');
  const lineCount = code.split('\n').length;
  const seen = new Set();
  const bugs = [];
  for (const b of data.bugs || []) {
    const line = Number(b?.line) || 0;
    if (line < 1 || line > lineCount || seen.has(line) || !b.title) continue;
    seen.add(line);
    bugs.push({ line, kind: ['bug', 'security', 'perf'].includes(b.kind) ? b.kind : 'bug', title: String(b.title), why: String(b.why || ''), fix: String(b.fix || '') });
  }
  if (lineCount < 6 || bugs.length < 2) return null;
  return { title: String(data.title || 'اصطاد الأخطاء'), lang: HUNT_LANGS.includes(data.lang) ? data.lang : lang, code, bugs };
}

function curated(lang, avoid) {
  let pool = CURATED.filter((b) => b.lang === lang && !avoid.includes(b.title));
  if (!pool.length) pool = CURATED.filter((b) => !avoid.includes(b.title));
  if (!pool.length) pool = CURATED;
  return pool[Math.floor(Math.random() * pool.length)];
}

export async function startHunt({ lang = 'php', focus = 'all', curatedOnly = false } = {}) {
  const avoid = getState().hunts.list.slice(0, 6).map((h) => h.title);
  let hunt = null;
  let model = 'curated';
  if (!curatedOnly && (await getKey())) {
    try {
      const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.bugHunt(lang, FOCUS[focus] || FOCUS.all, avoid), schema: SCHEMAS.bugHunt, temperature: 0.65, required: ['title', 'code', 'bugs'] });
      hunt = validAi(r.data, lang);
      if (hunt) model = r.model;
    } catch { /* نكمّل بتحدي جاهز */ }
  }
  if (!hunt) hunt = curated(lang, avoid);
  const rec = { id: uid(), at: Date.now(), lang: hunt.lang, title: hunt.title, code: hunt.code, bugs: hunt.bugs, model, picks: [], score: null, solvedAt: null };
  update('hunts', (s) => ({ list: [rec, ...s.list].slice(0, 30) }));
  return rec;
}

export function checkHunt(id, lines) {
  const hunt = getState().hunts.list.find((h) => h.id === id);
  if (!hunt) throw new Error('التحدي ده مش موجود.');
  const total = hunt.code.split('\n').length;
  let picks = [...new Set(lines.map(Number).filter((l) => l >= 1 && l <= total))];
  if (!picks.length && !hunt.solvedAt) throw new Error('علّم على سطر واحد على الأقل بالقلم الأحمر الأول 🖍️');
  if (hunt.solvedAt) picks = hunt.picks;
  const bugLines = hunt.bugs.map((b) => b.line);
  const found = bugLines.filter((l) => picks.includes(l));
  const missed = bugLines.filter((l) => !picks.includes(l));
  const falseAlarms = picks.filter((l) => !bugLines.includes(l));
  const score = Math.max(0, Math.min(10, Math.round((found.length / Math.max(1, hunt.bugs.length)) * 10) - falseAlarms.length));
  let xp = 0;
  if (!hunt.solvedAt) {
    update('hunts', (s) => ({ list: s.list.map((h) => (h.id === id ? { ...h, picks, score, solvedAt: Date.now() } : h)) }));
    xp = activity('spot_bug');
    if (found.length === hunt.bugs.length && !falseAlarms.length) {
      activity('perfect', 0);
      checkStickers({ perfect: true });
    }
    for (const b of hunt.bugs) {
      if (missed.includes(b.line)) addCard(`🕵️ خلي بالك: ${b.title}`, b.why + (b.fix ? `\n\n${b.fix}` : ''), 'spot_bug', id);
    }
    checkStickers();
  }
  return { score, found, missed, falseAlarms, bugs: hunt.bugs, xp };
}
