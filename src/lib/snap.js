// "صوّر لهامش": يبعت صورة (متظبطة) لـ Gemini Vision ويرجّع الشرح + مراجع + عبارات يوتيوب.
import { Platform } from 'react-native';
import { aiJson } from './gemini';
import * as P from './prompts';
import { SCHEMAS } from './schemas';

const hostOf = (u) => String(u).replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
export const ytSearch = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const googleSearch = (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

/** يبني المراجع: روابط البحث الحقيقية (grounding) الأول، ولو قليلة نكمّل بروابط بحث جوجل (دايماً صالحة) */
export function buildRefs(sources, modelRefs) {
  const refs = [];
  const seen = new Set();
  for (const s of sources || []) {
    if (!s?.url || seen.has(s.url)) continue;
    seen.add(s.url);
    const title = s.title && !/^https?:/.test(s.title) ? s.title : hostOf(s.url);
    if (/youtube\.com|youtu\.be/i.test(`${title} ${s.url}`)) continue; // الفيديوهات في قسمها
    refs.push({ title, url: s.url, host: /^[\w.-]+\.[a-z]{2,}$/i.test(title) ? title : hostOf(s.url) });
  }
  if (refs.length < 2) {
    for (const r of modelRefs || []) {
      if (!r?.title || refs.length >= 4) break;
      refs.push({ title: r.title, url: googleSearch(r.title), host: 'بحث جوجل', search: true, why: r.why || '' });
    }
  }
  return refs.slice(0, 5);
}

export function buildVideos(sources, modelVideos) {
  const out = [];
  for (const s of sources || []) {
    if (/youtube\.com\/watch|youtu\.be\//i.test(s.url || '')) {
      const t = s.title && !/^[\w.-]+\.[a-z]{2,}$/i.test(s.title) ? s.title : 'فيديو على يوتيوب';
      out.push({ title: t, url: s.url, direct: true });
    }
  }
  for (const v of modelVideos || []) {
    if (!v?.query) continue;
    out.push({ title: v.title || v.query, url: ytSearch(v.query), query: v.query });
  }
  return out.slice(0, 4);
}

/**
 * @param {{question: string, mode: string, images: {mime: string, data: string}[], enhanced: boolean}} p
 */
export async function askAboutImages({ question, mode, images, enhanced = true, signal }) {
  const cleanImages = (images || [])
    .map((img) => ({
      mime: img?.mime || 'image/jpeg',
      data: String(img?.data || '').replace(/^data:[^,]*,/, '').trim(),
    }))
    .filter((img) => img.data.length > 0);
  if (!cleanImages.length) throw new Error('الصورة مش جاهزة للرفع — اختارها تاني.');

  const r = await aiJson({
    tier: 'lite',
    system: P.system(),
    prompt: P.snapAsk({ question, mode, count: cleanImages.length, enhanced }),
    schema: SCHEMAS.snapAsk,
    images: cleanImages,
    search: false,
    temperature: 0.4,
    max: 4096,
    required: ['answer_md'],
    signal,
  });
  const d = r.data;
  return {
    kind: String(d.kind || '').slice(0, 40),
    extracted: String(d.extracted_text || '').slice(0, 3000),
    answer: String(d.answer_md || '').trim(),
    refs: buildRefs(r.sources, d.references),
    videos: buildVideos(r.sources, d.youtube),
    topic: String(d.video_topic || '').slice(0, 120),
    model: r.model,
  };
}

export const canPersistImageUri = (uri) => Platform.OS !== 'web' && /^file:|^content:/.test(String(uri || ''));
