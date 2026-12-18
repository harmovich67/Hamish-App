// Markdown خفيف (عناوين، قوايم، كود، bold متظلل، روابط) بنفس شكل الموقع.
import { Fragment, useMemo } from 'react';
import { Linking, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { CodeBlock } from './code';
import { InkTitle } from './sketch';
import { Span, T } from './text';

export function parseBlocks(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const out = [];
  let para = [];
  const flush = () => { if (para.length) out.push({ type: 'p', text: para.join('\n') }); para = []; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*```\s*([\w+#-]*)\s*$/.exec(line);
    if (fence) {
      flush();
      const code = [];
      for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) code.push(lines[i]);
      out.push({ type: 'code', lang: fence[1], code: code.join('\n') });
      continue;
    }
    let m;
    if ((m = /^\s*(#{1,4})\s+(.*)$/.exec(line))) { flush(); out.push({ type: 'h', text: m[2] }); }
    else if ((m = /^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/.exec(line))) { flush(); out.push({ type: 'li', n: m[1], text: m[2] }); }
    else if ((m = /^\s*>\s?(.*)$/.exec(line))) { flush(); out.push({ type: 'quote', text: m[1] }); }
    else if (!line.trim()) flush();
    else para.push(line);
  }
  flush();
  return out;
}

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

export function Inline({ text, mark }) {
  const t = useTheme();
  const parts = String(text).split(INLINE).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith('`')) return <Span key={i} f="mono" size={13.5} style={{ backgroundColor: t.hlBlue }}>{` ${p.slice(1, -1)} `}</Span>;
    if (p.startsWith('**') || p.startsWith('__')) return <Span key={i} f="sansBold" style={{ backgroundColor: t.hlYellow }}>{p.slice(2, -2).replace(/`/g, '')}</Span>;
    const link = /^\[([^\]]+)\]\((https?:[^)]+)\)$/.exec(p);
    if (link) return <Span key={i} c="inkBlue" style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL(link[2])} accessibilityRole="link">{link[1]}</Span>;
    const at = mark ? p.indexOf(mark) : -1;
    if (at >= 0) return <Fragment key={i}>{p.slice(0, at)}<Span style={{ backgroundColor: t.hlYellow, fontFamily: F.sansMed }}>{mark}</Span>{p.slice(at + mark.length)}</Fragment>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Markdown({ children, mark, v = 'body', c, ltr }) {
  const blocks = useMemo(() => parseBlocks(children), [children]);
  return (
    <View>
      {blocks.map((b, i) => {
        if (b.type === 'code') return <CodeBlock key={i} code={b.code} lang={b.lang} />;
        if (b.type === 'h') return <InkTitle key={i} style={{ marginTop: 14, marginBottom: 4 }} color="inkBlue">{b.text.replace(/[*`]/g, '')}</InkTitle>;
        if (b.type === 'li') {
          return (
            <View key={i} style={{ flexDirection: ltr ? 'row' : 'row-reverse', gap: 8 }}>
              <T v={v} c="redPen" ltr={ltr} style={{ fontFamily: F.handBold }}>{b.n ? `${b.n}.` : '•'}</T>
              <T v={v} c={c} ltr={ltr} selectable style={{ flex: 1 }}><Inline text={b.text} mark={mark} /></T>
            </View>
          );
        }
        if (b.type === 'quote') {
          return (
            <View key={i} style={ltr ? { borderLeftWidth: 3, borderColor: '#B9CFE8', paddingLeft: 10 } : { borderRightWidth: 3, borderColor: '#B9CFE8', paddingRight: 10 }}>
              <T v="note" c="inkSoft" ltr={ltr} selectable><Inline text={b.text} mark={mark} /></T>
            </View>
          );
        }
        return <T key={i} v={v} c={c} ltr={ltr} selectable style={{ marginBottom: 8 }}><Inline text={b.text} mark={mark} /></T>;
      })}
    </View>
  );
}
