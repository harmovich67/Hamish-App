// مصطلح مش في الموسوعة؟ هامش يشرحه مرة واحدة ويتحفظ في «مصطلحاتي» — المرة الجاية بيطلع فوراً من غير AI.
import { getState, update } from '../store/store';
import { aiJson } from './gemini';
import * as P from './prompts';
import { termIdFor } from './wiki';

const SCHEMA = {
  type: 'object',
  properties: {
    term: { type: 'string', description: 'اسم المصطلح بالإنجليزي زي ما بيتكتب' },
    ar: { type: 'string', description: 'اسمه بالعربي في كلمتين' },
    short: { type: 'string', description: 'تعريف في جملة واحدة بالعامية المصرية' },
    body: { type: 'string', description: 'شرح ٢-٤ سطور بمثال من الواقع، ولو مفيد كود صغير في ``` مع اسم اللغة' },
    tip: { type: 'string', description: 'نصيحة أو سؤال إنترفيو في سطر' },
    is_term: { type: 'boolean', description: 'false لو النص مش مصطلح تقني' },
  },
  required: ['term', 'ar', 'short', 'body', 'tip', 'is_term'],
};

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9\u0621-\u064A]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || String(Date.now());

export async function learnTerm(text, context = '') {
  const known = termIdFor(text);
  if (known) return { id: known };
  const r = await aiJson({
    tier: 'lite',
    system: P.system(),
    prompt: `اشرح المصطلح التقني ده لمبرمج بالعامية المصرية، والمصطلحات بالإنجليزي:\n<term>${String(text).slice(0, 120)}</term>${context ? `\nجه في السياق ده:\n<source_data>${String(context).slice(0, 600)}</source_data>` : ''}`,
    schema: SCHEMA,
    temperature: 0.3,
    max: 1200,
    required: ['term', 'short'],
  });
  const d = r.data;
  if (d.is_term === false) return { notTerm: true, short: d.short };
  const id = `mine-${slug(d.term || text)}`;
  const entry = { id, term: d.term || text, ar: d.ar || '', aka: [String(text).trim()], short: d.short, body: d.body || '', tip: d.tip || '', rel: [], at: Date.now() };
  update('wiki', (w) => ({ ...w, learned: { ...(w.learned || {}), [id]: entry } }));
  return { id };
}

export const forgetTerm = (id) => update('wiki', (w) => {
  const learned = { ...(w.learned || {}) };
  delete learned[id];
  return { ...w, learned };
});

export const learnedCount = () => Object.keys(getState().wiki?.learned || {}).length;
