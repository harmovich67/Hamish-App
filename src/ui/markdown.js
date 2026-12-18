// Markdown خفيف (عناوين، قوايم، كود، bold متظلل، روابط) بنفس شكل الموقع.
import { Fragment, useMemo } from 'react';
import { Linking, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { inlineParts } from '../lib/seltext';
import { CodeBlock } from './code';
import { SText, partProps } from './seltext';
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

export function Inline({ text, mark }) {
  const t = useTheme();
  return inlineParts(text, mark).map((p, i) => {
    if (p.k === 'plain') return <Fragment key={i}>{p.t}</Fragment>;
    const props = partProps(p.k, t);
    if (p.k === 'link') return <Span key={i} {...props} onPress={() => Linking.openURL(p.u)} accessibilityRole="link">{p.t}</Span>;
    return <Span key={i} {...props}>{p.t}</Span>;
  });
}

export function Markdown({ children, mark, v = 'body', c, ltr, sel = true, terms = true }) {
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
              <SText text={b.text} mark={mark} sel={sel} terms={terms} v={v} c={c} ltr={ltr} style={{ flex: 1 }} />
            </View>
          );
        }
        if (b.type === 'quote') {
          return (
            <View key={i} style={ltr ? { borderLeftWidth: 3, borderColor: '#B9CFE8', paddingLeft: 10 } : { borderRightWidth: 3, borderColor: '#B9CFE8', paddingRight: 10 }}>
              <SText text={b.text} mark={mark} sel={sel} terms={terms} v="note" c="inkSoft" ltr={ltr} />
            </View>
          );
        }
        return <SText key={i} text={b.text} mark={mark} sel={sel} terms={terms} v={v} c={c} ltr={ltr} style={{ marginBottom: 8 }} />;
      })}
    </View>
  );
}
