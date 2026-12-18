// "شير" لأي كارت (مراجعة، كل كروتي، رد اسأل هامش، سؤال إنترفيو…) → ورقة/بطاقة للمشاركة أو الحفظ في المعرض.
import { announce } from './events';

const ORIGIN = { lesson: '📖 درس', feed: '📰 خبر', bug: '🐞 bug', challenge: '🧩 تحدي', code_review: '🖍 مراجعة كود', chat: '💬 اسأل هامش', manual: '✍ بإيدي', interview: '🎤 إنترفيو', scratch: '📐 مسودّة', spot_bug: '🕵️ صيد أخطاء', share: '✂ قصاصة' };

const plain = (md) => String(md || '').replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#>]+/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/** { front, back(markdown), origin } → خيارات ورقة المشاركة */
export function cardPaper({ front, back, origin, id } = {}) {
  const m = /```[\w+-]*\n?([\s\S]*?)```/.exec(String(back || ''));
  return {
    kind: 'card',
    front: String(front || '').trim().slice(0, 320),
    back: plain(back).slice(0, 520),
    code: m ? m[1].replace(/\n+$/, '') : '',
    badge: ORIGIN[origin] || '🗂 كارت مراجعة',
    filename: `hamesh-card-${id || Date.now()}.png`,
  };
}

export const shareCard = (card) => announce({ type: 'share', ...cardPaper(card) });
