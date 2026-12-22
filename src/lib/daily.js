// "صفحة النهارده" — مرة في اليوم، بـ fallback محلي لو الـ AI مش متاح.
import { getState, update } from '../store/store';
import { dayKey, dayOfYear } from './ar';
import { CHALLENGES, CONCEPTS, QUOTES } from './content';
import { aiJson, clearCool } from './gemini';
import { entryAsConcept, entryOfDay } from './wiki';
import { ENTRIES } from './wiki-data';
import { getKey } from './key';
import { continueLesson } from './notebooks';
import { activity, checkStickers } from './progress';
import * as P from './prompts';
import { SCHEMAS } from './schemas';
import { addCard, weakCards } from './srs';
import { NEWS_LIMIT, refreshFeeds, topNews } from './feeds';

export function relevantNews(limit = NEWS_LIMIT + 5) {
  const { feeds, profile } = getState();
  const fresh = feeds.items.filter((i) => i.ts > Date.now() - 72 * 3600000);
  return topNews(fresh.length >= 3 ? fresh : feeds.items, profile.stack, limit);
}

export function fallbackPage(news) {
  const { profile } = getState();
  const seed = dayOfYear() + 1;
  const greetings = [
    `صباح الفل يا ${profile.name} ☕ يلا نكتب سطر جديد.`,
    `أهلاً يا ${profile.name}! صفحة النهارده فاضية ومستنياك.`,
    `يا ${profile.name}، ١٥ دقيقة النهارده أحسن من ساعتين بكرة.`,
  ];
  return {
    greeting: greetings[seed % 3],
    // سطر اليوم: بالدور من الأفكار الجاهزة + موسوعة هامش (١٩٠+ مصطلح)
    concept: (seed % (CONCEPTS.length + ENTRIES.length)) < CONCEPTS.length ? CONCEPTS[seed % CONCEPTS.length] : entryAsConcept(entryOfDay(seed)),
    challenge: CHALLENGES[seed % CHALLENGES.length],
    news_picks: news.slice(0, NEWS_LIMIT).map((n) => ({ feed_item_id: n.nid, why_for_you: n.why || 'خبر جديد في مجالك' })),
    fresh: [],
    quote: QUOTES[seed % QUOTES.length],
    review_nudge: 'كروتك مستنياك — ٥ دقايق مراجعة بتثبّت اللي اتعلمته.',
    offline: true,
  };
}

let building = null;

export function buildDaily({ force = false } = {}) {
  if (building) return building;
  building = (async () => {
    const today = dayKey();
    const existing = getState().daily.pages[today];
    const key = await getKey();
    // صفحة أوفلاين تتجدد أول ما المفتاح والنت يبقوا موجودين
    const canRetryOffline = existing?.payload?.offline && key && (
      existing.error === 'no_key' || existing.errorKind === 'nokey' || existing.pending || !existing.at || Date.now() - existing.at > 60000
    );
    if (existing && !force && !canRetryOffline) return existing;

    if (Date.now() - getState().feeds.lastFetch > 3 * 3600000) {
      try { await refreshFeeds(); } catch { /* offline */ }
    }
    const news = relevantNews();
    let payload;
    let model = 'offline';
    let error = null;
    let errorCode = 0;
    let errorKind = null;
    let tried = [];
    if (key) {
      if (force) clearCool();
      // لو هامش اتأخر عن ٥ ثواني وانت لسه معندكش صفحة: صفحة من الموسوعة تظهر فوراً، والصفحة الكاملة تحل محلها لما تخلص
      const onSlow = () => {
        if (getState().daily.pages[today]) return;
        const fb = fallbackPage(news);
        const temp = { date: today, at: Date.now(), model: 'offline', switched: false, error: null, errorCode: 0, errorKind: null, tried: [], pending: true, payload: fb, answer: '', feedback: null };
        update('daily', (d) => ({ ...d, pages: { ...d.pages, [today]: temp } }));
      };
      try {
        const { pages } = getState().daily;
        const recentConcepts = Object.keys(pages).sort().reverse().slice(0, 10).map((d) => pages[d].payload?.concept?.title).filter(Boolean);
        const r = await aiJson({
          tier: 'pro',
          system: P.system(),
          prompt: P.dailyPage({ news, lastLesson: continueLesson(), weakCards: weakCards(getState().cards.list), recentConcepts, level: getState().profile.challengeLevel }),
          schema: SCHEMAS.dailyPage,
          search: true,
          temperature: 0.8,
          required: ['concept', 'challenge'],
          onSlow,
        });
        payload = { ...r.data, sources: r.sources };
        model = r.model;
      } catch (e) {
        error = e.message;
        errorCode = Number(e.code) || 0;
        errorKind = e.kind || null;
        tried = (e.tried || []).slice(0, 6);
      }
    } else { error = 'no_key'; errorCode = -1; errorKind = 'nokey'; }
    if (!payload) {
      if (existing && !existing.payload.offline) return existing;
      payload = fallbackPage(news);
    }
    const ids = new Set(news.map((n) => n.nid));
    payload.news_picks = (payload.news_picks || []).filter((p) => ids.has(Number(p.feed_item_id))).slice(0, NEWS_LIMIT);
    if (!payload.news_picks.length) payload.news_picks = fallbackPage(news).news_picks;

    const latest = getState().daily.pages[today] || existing;
    const sameChallenge = latest?.payload.challenge?.title === payload.challenge?.title;
    const switched = false;
    const page = { date: today, at: Date.now(), model, switched, error, errorCode, errorKind, tried, payload, answer: sameChallenge ? latest.answer : '', feedback: sameChallenge ? latest.feedback : null };
    update('daily', (d) => {
      const pages = { ...d.pages, [today]: page };
      for (const k of Object.keys(pages).sort().slice(0, -40)) delete pages[k];
      return { ...d, pages };
    });
    return page;
  })().finally(() => { building = null; });
  return building;
}

export async function gradeChallenge(answer) {
  const today = dayKey();
  const page = getState().daily.pages[today];
  if (!page) throw new Error('صفحة النهارده لسه مكتملتش');
  const r = await aiJson({
    tier: answer.length > 1500 ? 'pro' : 'lite',
    system: P.system(),
    prompt: P.challengeFeedback(page.payload.challenge, answer),
    schema: SCHEMAS.challengeFeedback,
    temperature: 0.4,
    required: ['score', 'notes'],
  });
  const fb = r.data;
  const first = !page.answer;
  update('daily', (d) => ({ ...d, pages: { ...d.pages, [today]: { ...d.pages[today], answer, feedback: fb } } }));
  if (first) activity('challenge');
  if (fb.score === 10) checkStickers({ perfect: true });
  if (fb.card?.front) addCard(fb.card.front, fb.card.back, 'challenge');

  // تدرّج الصعوبة: آخر ٣ ≥ ٨ ← +١، آخر ٢ ≤ ٤ ← -١
  const { pages } = getState().daily;
  const scores = Object.keys(pages).sort().reverse().filter((d) => pages[d].feedback).slice(0, 3).map((d) => Number(pages[d].feedback.score) || 0);
  update('profile', (p) => {
    let level = p.challengeLevel;
    if (scores.length >= 3 && Math.min(...scores) >= 8) level = Math.min(5, level + 1);
    else if (scores.length >= 2 && Math.max(...scores.slice(0, 2)) <= 4) level = Math.max(1, level - 1);
    return { ...p, challengeLevel: level };
  });
  return fb;
}
