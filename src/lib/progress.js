// XP، الستريك (مع "ورقة إجازة" أسبوعية)، والستيكرز — نفس قواعد الموقع.
import { getState, update } from '../store/store';
import { addDays, dayGap, dayKey, isoWeek } from './ar';
import { STICKERS, XP } from './content';
import { announce } from './events';

function counters() {
  const s = getState();
  const lessons = Object.values(s.notebooks.lessons);
  return {
    lessonsDone: lessons.filter((l) => l.completedAt).length,
    notebooksDone: s.notebooks.list.filter((n) => n.status === 'done').length,
    clippings: Object.keys(s.feeds.saved).length,
    reviews: s.progress.reviews,
    codeReviews: s.reviews.list.length,
    bugs: s.journal.bugs.length,
    challenges: Object.values(s.daily.pages).filter((p) => p.feedback).length,
    journalDays: Object.values(s.journal.days).filter((d) => d.did || d.learned || d.blocked).length,
    mastered: Object.values(s.interview.progress).filter((p) => p.status === 'mastered').length,
    scratches: s.scratch.reviews.length,
    goodHunts: s.hunts.list.filter((h) => h.solvedAt && h.score >= 8).length,
  };
}

export function checkStickers(extra = {}) {
  const s = getState();
  const have = s.progress.stickers;
  const c = counters();
  const h = new Date().getHours();
  const streak = s.progress.streak;
  const rules = {
    first_step: c.lessonsDone >= 1,
    streak_7: streak >= 7,
    streak_30: streak >= 30,
    night_owl: extra.studied && h < 4,
    early_bird: extra.studied && h >= 4 && h < 7,
    reader: c.clippings >= 10,
    reviewer: c.reviews >= 100,
    corrector: c.codeReviews >= 10,
    first_bug: c.bugs >= 1,
    notebook_done: c.notebooksDone >= 1,
    challenger: c.challenges >= 10,
    journalist: c.journalDays >= 7,
    perfect: !!extra.perfect,
    interviewer: c.mastered >= 25,
    interview_pro: c.mastered >= 100,
    sketcher: c.scratches >= 1,
    bug_hunter: c.goodHunts >= 1,
  };
  const fresh = Object.keys(rules).filter((k) => rules[k] && !have[k]);
  if (!fresh.length) return;
  update('progress', (p) => ({ ...p, stickers: { ...p.stickers, ...Object.fromEntries(fresh.map((k) => [k, dayKey()])) } }));
  for (const k of fresh) announce({ type: 'sticker', emoji: STICKERS[k][0], label: STICKERS[k][1] });
}

export function activity(kind, xp) {
  const gain = xp ?? XP[kind] ?? 1;
  const today = dayKey();
  update('progress', (p) => {
    const next = { ...p, xp: p.xp + gain, lastDay: today };
    const act = { ...p.activity, [today]: (p.activity[today] || 0) + gain };
    for (const k of Object.keys(act)) if (k < addDays(today, -200)) delete act[k];
    next.activity = act;
    if (p.lastDay !== today) {
      const gap = p.lastDay ? dayGap(p.lastDay, today) : 99;
      if (gap === 1) next.streak = p.streak + 1;
      else if (gap === 2 && p.leaveWeek !== isoWeek()) {
        next.streak = p.streak + 1;
        next.leaveWeek = isoWeek();
      } else next.streak = 1;
      next.bestStreak = Math.max(next.streak, p.bestStreak);
    }
    return next;
  });
  checkStickers({ studied: true });
  return gain;
}

export function currentStreak(p) {
  if (!p.lastDay) return 0;
  const gap = dayGap(p.lastDay, dayKey());
  if (gap <= 1) return p.streak;
  if (gap === 2 && p.leaveWeek !== isoWeek()) return p.streak;
  return 0;
}
