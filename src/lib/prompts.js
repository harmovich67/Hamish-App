// نفس شخصية هامش ونفس الـ prompts بتاعة الموقع (src/AI/Prompts.php)
import { getState } from '../store/store';
import { arDate, dayKey } from './ar';
import { FIELDS, LEVELS, PERSONA } from './content';

export function system() {
  const { profile, me } = getState();
  const mem = me.memory.length ? `- ${me.memory.slice(0, 12).map((m) => m.note).join('\n- ')}` : '(لسه مفيش)';
  const level = LEVELS[profile.level] || 'متوسط';
  const field = FIELDS[profile.field] || profile.field;
  return `${PERSONA}\n- المصطلحات التقنية المهمة اللي ممكن القارئ يسأل عن معناها حطها بين **نجمتين** (من ٢ لـ ٦ في الرد)، ومتعملش bold لجمل عادية.\n\nاللي بتكلمه:\n- الاسم: ${profile.name}\n- المجال: ${field}\n- المستوى: ${level} (${profile.level}/5)\n- الستاك: ${profile.stack.join(', ')}\n- الهدف: "${profile.goal}"\n- وقته اليومي: ${profile.dailyMinutes} دقيقة\n\nذكرياتك عنه:\n${mem}\n\nالنهارده: ${arDate()} (${dayKey()})`;
}

export function dailyPage({ news, lastLesson, weakCards, recentConcepts, level }) {
  const newsTxt = news.map((n) => `- [id=${n.nid}] ${n.title} — ${String(n.summary || n.excerpt || '').slice(0, 220)}`).join('\n');
  const last = lastLesson ? `آخر درس كان فيه: «${lastLesson.title}» في كشكول «${lastLesson.notebook}»` : 'لسه مبدأش أي كشكول';
  const weak = weakCards.length ? weakCards.map((c) => c.front.slice(0, 80)).join(' | ') : 'مفيش';
  const avoid = recentConcepts.length ? recentConcepts.join('، ') : 'مفيش';
  return `اكتب "صفحة النهارده" في كشكول المبرمج ده.

${last}
كروت بيتلخبط فيها: ${weak}
مفاهيم اتشرحت قبل كده (متكررهاش): ${avoid}
صعوبة التحدي المطلوبة: ${level}/5

أهم الأخبار اللي اتجمعت آخر 48 ساعة (اختار منها لحد 3 تهمه هو بالذات، واستخدم الـ id بالظبط):
<source_data>
${newsTxt}
</source_data>

ابحث كمان في الويب عن أحدث حاجة حصلت الأسبوع ده في مجاله وستاكه (إصدار، feature، تغيير مهم) وحطها في "fresh" — حاجات حقيقية بس، ولو ملقتش سيبها فاضية.

المطلوب:
- greeting: جملة واحدة شخصية بتفكره بمكانه أو بتشجعه (≤ 20 كلمة).
- concept: مفهوم واحد مفيد لمستواه وستاكه، شرح ≤ 5 سطور + مثال كود قصير (≤ 15 سطر) + highlight (أهم جملة قصيرة من الشرح نفسه بالحرف) + margin_note بالقلم الأحمر (≤ 10 كلمات).
- challenge: تحدي صغير ينحل في 5–15 دقيقة، واضح ومحدد، بالستاك بتاعه.
- news_picks: أهم 7 أخبار بالظبط (أو أقل لو القايمة أقل) من القايمة فوق، مرتبة الأهم الأول، وكلها لازم تخص ستاكه ومجاله هو (مش أخبار عامة)، مع "why_for_you" سطر واحد ليه تهمه هو.
- fresh: لحد 3 حاجات جديدة من البحث (title, summary سطرين).
- quote: اقتباس حقيقي معروف لمبرمج/عالم كمبيوتر (بالإنجليزي زي ما هو) أو نصيحة منك (by = "هامش").
- review_nudge: جملة قصيرة تشجعه يراجع كروته.`;
}

export const notebookOutline = (topic) => `المستخدم عايز كشكول جديد يتعلم فيه: «${topic}»

اعمل هيكل الكشكول:
- title قصير وجذاب بالعربي (ممكن فيه المصطلح الإنجليزي).
- description سطرين: هيتعلم إيه ويطلع بإيه.
- cover: اختار واحد من cover-1 | cover-2 | cover-3 | cover-4.
- من 4 لـ 6 فصول، كل فصل من 3 لـ 5 دروس، متدرجين من مستواه لحد مستوى أعلى بخطوة.
- عناوين الدروس محددة وعملية (مش "مقدمة عامة").
- آخر درس في آخر فصل يكون مشروع صغير يجمع اللي اتعلمه.`;

export function lesson(nb, l, siblings) {
  const toc = siblings.map((s) => `- ف${s.chapter}: ${s.title}`).join('\n');
  return `اكتب درس من كشكول «${nb.title}» (${nb.description}).

الدرس: «${l.title}» — الفصل ${l.chapter}: «${l.chapterTitle}»

فهرس الكشكول كله (عشان تعرف إيه اتشرح قبل وإيه جاي بعد):
${toc}

المطلوب:
- body_md: الدرس بـ Markdown (من 350 لـ 700 كلمة). ابدأ بمشكلة حقيقية، بعدين الفكرة، بعدين كود (block أو اتنين مع اسم اللغة)، بعدين "إمتى تستخدمه وإمتى لأ". عناوين فرعية بـ ### . استخدم **bold** للمصطلحات المهمة (هتتظلل).
- watch_out: غلطة شائعة واحدة (سطرين) — هتتكتب على ورقة لاصقة.
- margin_summary: ملخص الدرس في ≤ 12 كلمة للهامش.
- quiz: 3 أسئلة اختيار من متعدد (4 اختيارات) بتختبر الفهم مش الحفظ، answer_index يبدأ من 0، وwhy شرح سطر.
- cards: من 2 لـ 4 كروت مراجعة (front سؤال قصير، back إجابة ≤ 3 سطور).`;
}

export function codeReview(lang, code, focus) {
  const numbered = code.split(/\r?\n/).map((l, i) => `${i + 1} | ${l}`).join('\n');
  return `راجع الكود ده كأنك مدرس شاطر بيصحح بالقلم الأحمر في الهامش. اللغة: ${lang}. التركيز: ${focus}.

<source_data>
${numbered}
</source_data>

قواعد:
- كل ملاحظة مربوطة بسطر أو مدى سطور حقيقي (line_start, line_end) من الأرقام اللي فوق.
- kind: bug | perf | style | security | praise. لازم يبقى فيه praise واحدة على الأقل لو فيه حاجة كويسة فعلاً.
- note: قصيرة جداً (≤ 14 كلمة) لأنها هتتكتب في الهامش بخط الإيد.
- detail: شرح أطول اختياري (≤ 40 كلمة) + fix: كود التصليح لو لزم.
- annotation: circle | underline | box | bracket | strike-through — اختار اللي يناسب الملاحظة.
- من 3 لـ 10 ملاحظات، مرتبة من الأخطر للأخف.
- score من 10، وsummary سطرين، وverdict كلمة تشجيع أو تحذير بخط الإيد ("برافو!" / "قرّبت" / "محتاج شغل").`;
}

export const challengeFeedback = (ch, answer) => `صحّح حل التحدي ده بالقلم الأحمر.

التحدي: ${ch.title || 'تحدي'}
${ch.prompt_md || ''}

حل المبرمج:
<source_data>
${answer}
</source_data>

- correct: هل الحل بيحل المطلوب؟
- score من 10.
- notes: من 1 لـ 4 ملاحظات قصيرة (≤ 15 كلمة).
- better: نسخة أحسن من الحل (كود) لو فيه، وإلا سيبها فاضية.
- cheer: كلمة بخط الإيد.
- card: كارت مراجعة واحد من أهم نقطة اتعلمها (front/back).`;

export function feedDigest(items) {
  const list = items.map((it) => `### id=${it.nid} | source=${it.source}\n${it.title}\n${String(it.excerpt || '').replace(/\s+/g, ' ').slice(0, 400)}\n`).join('\n');
  return `دي أخبار ومقالات جديدة من عالم السوفت وير. لكل واحدة:
- summary_ar: ملخص بالعربي المصري المفهوم في سطرين (≤ 40 كلمة)، المصطلحات بالإنجليزي.
- why: ليه تهم المبرمج (سطر واحد ≤ 15 كلمة).
- category: news | release | article | tool | security | ai
- tags: من 1 لـ 4 tags بالإنجليزي lowercase (زي php, javascript, react, devops, ai, database, security, career).
- importance: من 1 (عادي) لـ 5 (لازم كل مبرمج يعرفه).
لخّص من النص بس، متضيفش معلومات من برّه.

<source_data>
${list}
</source_data>`;
}

export const weeklyDigest = (items) => `اكتب "الملخص الأسبوعي" لجريدة هامش، مخصص للمبرمج ده.
<source_data>
${items.map((i) => `- [${i.category}] ${i.title} — ${i.summary || ''}`).join('\n')}
</source_data>
- headline: مانشيت الأسبوع (≤ 10 كلمات).
- top: أهم 5 حاجات (title, explain سطرين, action: يعمل إيه بخصوصها).
- try_this: حاجة واحدة يجربها الأسبوع الجاي.
- closing: جملة ختام بخط الإيد.`;

export const journalReflection = (entries) => `دي يوميات المبرمج آخر أسبوع. اقراها كصاحب واكتبله ملاحظة على ورقة لاصقة:
<source_data>
${entries.map((e) => `[${e.date} - ${e.kind}] ${e.body}`).join('\n')}
</source_data>
- pattern: نمط لاحظته (سطر).
- advice: نصيحة عملية واحدة (سطرين).
- cheer: كلمة تشجيع قصيرة.
- memory: لحد 3 حاجات تستاهل تفتكرها عنه بعد كده (جمل قصيرة).`;

export const plan30 = () => `اعمل خطة مذاكرة لأول 30 يوم للمبرمج ده، على قد وقته اليومي، توصّله خطوة ناحية هدفه.
- 4 أسابيع، كل أسبوع: theme + 5 أيام مذاكرة (day رقم من 1 لـ 30، task ≤ 10 كلمات، minutes).
- milestone في آخر كل أسبوع (حاجة يقدر يوريها).
- suggested_notebooks: من 2 لـ 4 مواضيع كشاكيل مقترحة.`;

// ---- إضافات النسخة الجديدة من الموقع ----
const topicList = (topics) => topics.map((t) => `${t.id} (${t.ar})`).join(' | ');

export function interviewFromFeed(items, topics) {
  const list = items.map((it) => `### id=${it.nid} | ${it.source} | ${it.category}\n${it.title}\n${String(it.summary || it.excerpt || '').replace(/\s+/g, ' ').slice(0, 500)}\n`).join('\n');
  return `دي أخبار وإصدارات حقيقية اتجمّعت من مصادر رسمية. حوّل المهم تقنياً منها لأسئلة إنترفيو لمبرمجين.

<source_data>
${list}
</source_data>

القواعد:
- سؤال واحد لكل خبر مهم تقنياً (أو اتخطى الخبر لو تجاري/مش مفهوم/النص مش كفاية).
- feed_item_id: نفس الـ id بالظبط. topic: واحد من: ${topicList(topics)}.
- q_ar بالعامية المصرية (مثلاً "إيه الجديد في ..؟" أو "ليه ... ؟")، q_en بالإنجليزي، a_ar (≤ 90 كلمة) وa_en (≤ 70 كلمة): جملة خلاصة قوية في الأول، وبعدها نقطتين أو 3 قصيرة توضح ليه التغيير مهم وإمتى تستخدمه، وحط المصطلحات التقنية بين **نجمتين**.
- اعتمد على النص اللي فوق **بس**. متخترعش أرقام إصدارات أو تواريخ أو مميزات مش مذكورة.
- level من 1 (أساسي) لـ 3 (متقدم). tags: لحد 4 كلمات إنجليزي lowercase.`;
}

export function interviewFresh(topics, focus, existing, count) {
  const fc = focus.map((id) => topics.find((t) => t.id === id)?.ar || id).join('، ');
  const ex = existing.length ? `- ${existing.map((q) => q.slice(0, 110)).join('\n- ')}` : '(مفيش)';
  return `النهارده ${dayKey()}. ابحث في الويب عن **أحدث** التطورات الحقيقية (آخر 3 شهور) في: ${fc}، واكتب ${count} أسئلة إنترفيو مهمة عنها لمبرمجين.

كل سؤال لازم يكون:
- مبني على حاجة حصلت فعلاً (إصدار، feature، تغيير، ثغرة، ممارسة جديدة معتمدة) ولقيتها في البحث. لو مش متأكد من معلومة اتخطاها.
- topic: واحد من: ${topicList(topics)}.
- q_ar بالعامية المصرية والمصطلحات بالإنجليزي، q_en بالإنجليزي. a_ar (≤ 90 كلمة) وa_en (≤ 70 كلمة): ابدأ بجملة خلاصة مباشرة، ثم نقط واضحة فيها رقم الإصدار/التاريخ لو معروفين وإمتى تستخدمه، وحط المصطلحات المهمة بين **نجمتين**.
- مختلف تماماً عن الأسئلة دي (متكررش نفس الفكرة):
<source_data>
${ex}
</source_data>
- level من 1 لـ 3. tags لحد 4 كلمات إنجليزي lowercase. source_url: رابط المصدر الرسمي لو ظهر في نتايج البحث، وإلا سيبه فاضي.`;
}

export function scratchVision(contextTitle, contextBody, note) {
  const ctx = contextTitle ? `الموضوع اللي كان شغال عليه:\n${contextTitle}\n${contextBody}` : '(مسودّة حرة مش مربوطة بسؤال معيّن)';
  const ask = note ? note : '(مكتبش سؤال — اقرأ الرسمة/المسودّة وعلّق عليها)';
  return `المبرمج فتح "ركن الورقة المتني" ورسم/شخبط على ورقة مربعات وبعتلك الصورة دي تبص عليها بعينك كصاحب ومهندس كبير.

<source_data>
${ctx}

ملاحظة/سؤال المبرمج مع الرسمة:
${ask}
</source_data>

القواعد:
- اقرا اللي مرسوم ومكتوب في الصورة فعلاً (صناديق، أسهم، flows، هياكل بيانات، خطوات، معادلات، كلمات، أرقام) — متخترعش حاجات مش موجودة في الصورة.
- لو الورقة فاضية أو مش واضحة كفاية، قول كده بصراحة في reads_as واديله score قليل ونصيحة يرسم إيه الأول.
- reads_as: لخّص في سطر واحد إنت شايف إيه مرسوم في الورقة عشان يطمن إنك فهمت رسمته.
- good: من 1 لـ 3 نقط إيجابية واضحة في تفكيره أو تقسيمته.
- margin_notes: من 1 لـ 5 ملاحظات بالقلم الأحمر:
  - missing: حاجة مهمة ناقصة في التصميم/الحل (مثلاً Cache invalidation, Rate limit, Edge case).
  - bug: سهم غلط، افتراض غلط، أو مشكلة منطق/أمان/أداء.
  - tip: تحسين ذكي يخلي الحل أنضف أو أسرع.
  - question: سؤال متابعة يخليه يفكر (زي سؤال الإنترفيو).
- next_step: حاجة واحدة محددة يزودها على الرسمة أو يجربها دلوقتي.
- card: كارت مراجعة واحد مفيد يلخّص أهم قاعدة أو فكرة طلعت من المسودّة دي (front/back).`;
}

export function bugHunt(lang, focus, avoidTitles = []) {
  const avoid = avoidTitles.length ? `تجنب الأفكار دي عشان لسه لاعبها: ${avoidTitles.join(' | ')}` : '';
  return `اكتب تحدي "امسك إنت القلم الأحمر" لمبرمج بيحاول يصطاد الأخطاء في الكود.
اللغة: ${lang}. التركيز: ${focus}.
${avoid}

القواعد المهمة جداً:
- code: كود عملي واقعي (من 12 لـ 24 سطر) فيه بالظبط 2 أو 3 أخطاء واضحة ومثيرة للاهتمام (مش syntax error غبي ولا أخطاء في الكومنتات).
- متكتبش أي كومنت في الكود يفضح مكان الغلط!
- كل عنصر في bugs لازم يشاور على رقم السطر بالظبط (line يبدأ من 1 حسب كل \`\\n\` في code). راجع العدّ بنفسك قبل ما ترد!
- kind: bug | security | perf
- title: وصف الغلط بخط الإيد في ≤ 12 كلمة.
- why: ليه ده غلط وإيه اللي ممكن يحصل في الـ production (≤ 30 كلمة).
- fix: السطر المصلّح ككود نضيف.`;
}

export function cardDraft(text, context) {
  const ctx = context ? `\nالسياق المحيط من الصفحة:\n${context}` : '';
  return `المبرمج حدد الجملة دي وهو بيذاكر وعايز يحوّلها لكارت مراجعة (Flashcard) ذكي بنظام Active Recall.

<source_data>
النص المحدد:
${text}${ctx}
</source_data>

المطلوب:
- front: سؤال واضح يختبر فهمه للمعلومة أو القاعدة دي (≤ 22 كلمة، من غير ما يكرر الإجابة جوه السؤال).
- back: إجابة مركزة ومفهومة بالعامية المصرية والمصطلحات بالإنجليزي (≤ 45 كلمة) تشرح المعنى والسبب أو مثال سريع.`;
}


export function snapAsk({ question, mode, count = 1, enhanced = true }) {
  const q = String(question || '').trim();
  return `المبرمج صوّر ${count > 1 ? `${count} صور` : 'صورة'} وبعتها لك لتسأل عنها${enhanced ? ' (الصورة اتظبطت آلياً: إضاءة وتباين وحدّة عشان النص يتقري)' : ''}.

<source_data>
سؤاله: ${q || '(مكتبش سؤال — اقرا الصورة وافهم هو عايز إيه: لو سؤال/تمرين حلّه، ولو كود أو شاشة خطأ فسّره وصلّحه، ولو نص اشرحه)'}
</source_data>

القواعد:
- اقرا اللي في الصورة فعلاً بدقة (عربي وإنجليزي وكود) وحطه في extracted_text بالحرف من غير ما تصلّح أو تضيف. لو جزء مش مقروء اكتب [غير واضح].
- لو الصورة مش مقروءة أو مفيهاش اللي يتسأل عنه، قول كده بصراحة في answer_md وقوله يصوّرها تاني إزاي (إضاءة، قرّب، اسند الموبايل).
- answer_md: رد بالعربي المصري، المصطلحات والكود بالإنجليزي، مباشر وفيه مثال لو يفيد. الوضع: ${mode}.
- references: من 2 لـ 4 مراجع رسمية حقيقية للموضوع (توثيق رسمي أو MDN أو مقال معروف) — ادي روابط من البحث بس، ومتخترعش رابط. لو مش متأكد من الرابط سيب المصفوفة أقل.
- youtube: من 2 لـ 3 عبارات بحث يوتيوب دقيقة لشرح الموضوع (بدون روابط).
- video_topic: عنوان قصير للموضوع اللي لو عمل له فيديو شرح هيستفيد.`;
}
