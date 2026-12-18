// "اسأل هامش" عند تحديد نص: بيحوّل النص المحدد لسؤال مناسب.
export function selectionQuestion(raw) {
  const text = String(raw || '').replace(/\r/g, '').trim().slice(0, 1500);
  if (!text) return '';
  const words = text.split(/\s+/).filter(Boolean).length;
  const codey = /[{};]|=>|<\/?\w+>|\b(function|const|let|var|def|class|import|return|SELECT|FROM|echo|public|void)\b/.test(text) && (/\n/.test(text) || /[{};=()]{2,}/.test(text));
  if (codey) return `اشرحلي الكود ده سطر بسطر، وقولي لو فيه أخطاء أو حاجة تتحسن:\n\`\`\`\n${text}\n\`\`\``;
  if (words <= 3) return `يعني إيه «${text}»؟ اشرحلي ببساطة مع مثال قصير.`;
  return `اشرحلي النص ده ببساطة وفهّمني اللي وراه:\n«${text}»`;
}
