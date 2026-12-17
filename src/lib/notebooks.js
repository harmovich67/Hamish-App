// الكشاكيل: هيكل بالـ AI، والدروس بتتكتب أول ما تفتحها.
import { getState, uid, update } from '../store/store';
import { aiJson } from './gemini';
import { activity, checkStickers } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';
import { addCard } from './srs';

export const COVERS = ['cover-1', 'cover-2', 'cover-3', 'cover-4'];

const SUGGEST = {
  php: 'PHP الحديث: من 8.0 لآخر إصدار', laravel: 'Laravel من جوه: Service Container و Queues',
  javascript: 'JavaScript: Event Loop و Async بعمق', typescript: 'TypeScript Generics و Types المتقدمة',
  react: 'React: Hooks و Server Components', node: 'Node.js: Streams و Performance',
  python: 'Python النظيف: Typing و Async', go: 'Go Concurrency: Goroutines و Channels',
  docker: 'Docker و Containers من الصفر للإنتاج', postgres: 'PostgreSQL: Indexes و Query Plans',
  rust: 'Rust: Ownership و Borrowing', vue: 'Vue 3: Composition API بعمق',
  flutter: 'Flutter: State Management', ai: 'بناء تطبيقات بـ LLMs: RAG و Agents',
};

export function suggestions(stack) {
  const mine = stack.map((s) => SUGGEST[s]).filter(Boolean);
  return [...new Set([...mine, 'System Design للمبتدئين', 'Git من جوه', 'Clean Code عملي', 'خوارزميات وهياكل بيانات'])].slice(0, 6);
}

export const lessonsOf = (nb, lessons) => nb.lessonIds.map((id) => lessons[id]).filter(Boolean);

export const progressOf = (nb, lessons) => {
  const all = lessonsOf(nb, lessons);
  const done = all.filter((l) => l.completedAt).length;
  return { done, total: all.length, ratio: all.length ? done / all.length : 0 };
};

export async function createNotebook(topic) {
  const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.notebookOutline(topic), schema: SCHEMAS.notebookOutline, temperature: 0.6, required: ['title', 'chapters'] });
  const o = r.data;
  const chapters = (o.chapters || []).filter((c) => c.lessons?.length);
  if (!chapters.length) throw new Error('الهيكل طلع فاضي، جرّب تاني');
  const id = uid();
  const lessons = {};
  const lessonIds = [];
  chapters.forEach((ch, ci) => ch.lessons.forEach((l, li) => {
    const lid = `${id}-${ci + 1}-${li + 1}`;
    lessonIds.push(lid);
    lessons[lid] = { id: lid, nb: id, chapter: ci + 1, chapterTitle: String(ch.title).slice(0, 160), position: li + 1, title: String(l.title || '').slice(0, 200) };
  }));
  const nb = {
    id, title: String(o.title || topic).slice(0, 120), topic, description: String(o.description || '').slice(0, 400),
    cover: COVERS.includes(o.cover) ? o.cover : COVERS[Math.floor(Math.random() * 4)], status: 'active', created: Date.now(), lessonIds,
  };
  update('notebooks', (s) => ({ list: [nb, ...s.list], lessons: { ...s.lessons, ...lessons } }));
  return id;
}

const writing = new Map();

export function ensureLesson(lessonId, { force = false } = {}) {
  if (writing.has(lessonId)) return writing.get(lessonId);
  const job = (async () => {
    const s = getState().notebooks;
    const lesson = s.lessons[lessonId];
    const nb = s.list.find((n) => n.id === lesson?.nb);
    if (!lesson || !nb) throw new Error('الدرس مش موجود');
    if (lesson.body && !force) return;
    const r = await aiJson({ tier: 'pro', system: P.system(), prompt: P.lesson(nb, lesson, lessonsOf(nb, s.lessons)), schema: SCHEMAS.lesson, temperature: 0.6, max: 16000, required: ['body_md', 'quiz'] });
    const d = r.data;
    update('notebooks', (st) => st.lessons[lessonId] ? {
      ...st,
      lessons: {
        ...st.lessons,
        [lessonId]: {
          ...st.lessons[lessonId],
          body: String(d.body_md),
          watchOut: String(d.watch_out || ''),
          summary: String(d.margin_summary || ''),
          quiz: (d.quiz || []).filter((q) => q.options?.length >= 2),
          cards: (d.cards || []).slice(0, 4),
          model: r.model,
        },
      },
    } : st);
  })().finally(() => writing.delete(lessonId));
  writing.set(lessonId, job);
  return job;
}

export function completeLesson(lessonId, score) {
  const s = getState().notebooks;
  const lesson = s.lessons[lessonId];
  const nb = s.list.find((n) => n.id === lesson.nb);
  const first = !lesson.completedAt;
  update('notebooks', (st) => ({ ...st, lessons: { ...st.lessons, [lessonId]: { ...st.lessons[lessonId], completedAt: st.lessons[lessonId].completedAt || Date.now(), score } } }));
  let added = 0;
  if (first) for (const c of lesson.cards || []) if (addCard(c.front, c.back, 'lesson', lessonId)) added += 1;

  const after = getState().notebooks;
  const { done, total } = progressOf(nb, after.lessons);
  const finished = total > 0 && done === total;
  const wasDone = nb.status === 'done';
  update('notebooks', (st) => ({ ...st, list: st.list.map((n) => (n.id === nb.id ? { ...n, status: finished ? 'done' : 'active' } : n)) }));
  let xp = 0;
  if (first) xp += activity('lesson');
  if (finished && !wasDone) xp += activity('notebook_done');
  checkStickers({ perfect: score === 100 });
  const i = nb.lessonIds.indexOf(lessonId);
  return { xp, added, finished, next: nb.lessonIds[i + 1] || null };
}

export function removeNotebook(id) {
  update('notebooks', (s) => {
    const lessons = { ...s.lessons };
    for (const n of s.list) if (n.id === id) for (const l of n.lessonIds) delete lessons[l];
    return { list: s.list.filter((n) => n.id !== id), lessons };
  });
}

/** أقرب درس لسه مخلصش (كمّل من مكانك) */
export function continueLesson() {
  const { list, lessons } = getState().notebooks;
  const lastDone = (n) => Math.max(0, ...lessonsOf(n, lessons).map((l) => l.completedAt || 0));
  const nb = list.filter((n) => n.status === 'active').sort((a, b) => lastDone(b) - lastDone(a) || b.created - a.created)[0];
  if (!nb) return null;
  const l = lessonsOf(nb, lessons).find((x) => !x.completedAt);
  return l ? { id: l.id, title: l.title, chapter: l.chapter, notebook: nb.title, nbId: nb.id, cover: nb.cover } : null;
}
