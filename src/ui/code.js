// بلوك الكود على ورق مربعات مع تلوين بـ highlight.js
import * as Clipboard from 'expo-clipboard';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import dart from 'highlight.js/lib/languages/dart';
import go from 'highlight.js/lib/languages/go';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import php from 'highlight.js/lib/languages/php';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import swift from 'highlight.js/lib/languages/swift';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import { memo, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { haptic } from '../lib/fx';
import { toast } from '../lib/events';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { GridPaper } from './cards';
import { T } from './text';

Object.entries({ bash, cpp, csharp, css, dart, go, java, javascript, json, kotlin, php, python, rust, sql, swift, typescript, xml, yaml })
  .forEach(([n, l]) => hljs.registerLanguage(n, l));

const ALIAS = { js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', py: 'python', sh: 'bash', shell: 'bash', html: 'xml', 'c#': 'csharp', 'c++': 'cpp', yml: 'yaml', golang: 'go', rs: 'rust', kt: 'kotlin' };

const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

/** يرجّع سطور، كل سطر قايمة [نص، كلاس] */
export function tokenize(code, lang) {
  const language = ALIAS[String(lang).toLowerCase()] || String(lang || '').toLowerCase();
  let html = null;
  if (hljs.getLanguage(language)) {
    try {
      // ملفات php من غير <?php برضه تتلون
      const prefix = language === 'php' && !code.includes('<?') ? '<?php\n' : '';
      html = hljs.highlight(prefix + code, { language }).value;
      if (prefix) html = html.slice(html.indexOf('\n') + 1);
    } catch { html = null; }
  }
  if (html === null) return code.split('\n').map((l) => [[l, null]]);
  const lines = [[]];
  const stack = [];
  const re = /<span class="([^"]*)">|<\/span>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) stack.push(m[1].split(' ')[0].replace('hljs-', ''));
    else if (m[2] === undefined) stack.pop();
    else {
      unescape(m[2]).split('\n').forEach((piece, i) => {
        if (i) lines.push([]);
        if (piece) lines[lines.length - 1].push([piece, stack[stack.length - 1] || null]);
      });
    }
  }
  return lines;
}

const KIND = {
  keyword: 'keyword', 'selector-tag': 'keyword', literal: 'keyword', tag: 'keyword', 'meta': 'comment',
  string: 'string', regexp: 'string', 'template-tag': 'string', char: 'string',
  number: 'number', symbol: 'number',
  comment: 'comment', quote: 'comment', doctag: 'comment',
  title: 'title', section: 'title', 'title function_': 'title',
  attr: 'attr', attribute: 'attr', property: 'attr', 'selector-class': 'attr', name: 'attr',
  variable: 'variable', 'template-variable': 'variable', params: null,
  built_in: 'builtin', type: 'builtin', class: 'builtin',
};

export const CodeLine = memo(function CodeLine({ tokens, t }) {
  return (
    <T v="code" ltr style={{ color: t.ink }}>
      {tokens.length ? tokens.map(([text, cls], i) => {
        const kind = KIND[cls];
        return kind ? <T key={i} v="code" ltr style={{ color: t.code[kind], fontFamily: kind === 'keyword' || kind === 'title' ? F.monoBold : F.mono }}>{text}</T> : text;
      }) : ' '}
    </T>
  );
});

export async function copyText(text, message = 'اتنسخ ✂️') {
  await Clipboard.setStringAsync(text);
  haptic('success');
  toast(message);
}

export function LangTag({ lang }) {
  const t = useTheme();
  return (
    <View style={{ position: 'absolute', top: -12, right: 14, backgroundColor: t.hlBlue, paddingHorizontal: 10, transform: [{ rotate: '2deg' }], zIndex: 2 }}>
      <T v="latin" ltr style={{ fontSize: 17, lineHeight: 22 }}>{lang}</T>
    </View>
  );
}

export function CodeBlock({ code, lang }) {
  const t = useTheme();
  const clean = String(code || '').replace(/\n+$/, '');
  const lines = useMemo(() => tokenize(clean, lang), [clean, lang]);
  const [wrap, setWrap] = useState(false);
  if (!clean) return null;
  const body = lines.map((tokens, i) => <CodeLine key={i} tokens={tokens} t={t} />);
  return (
    <View style={{ marginTop: 18, marginBottom: 14 }}>
      {lang ? <LangTag lang={lang} /> : null}
      <GridPaper>
        <View style={{ height: 38, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: t.rule }}>
          {[['انسخ', () => copyText(clean)], [wrap ? 'سطر واحد' : 'لف السطور', () => setWrap((w) => !w)]].map(([label, onPress]) => (
            <Pressable key={label} accessibilityRole="button" hitSlop={10} onPress={onPress} style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.inkSoft, borderRadius: 6, paddingHorizontal: 9 }}>
              <T v="small" center style={{ fontSize: 13, lineHeight: 22 }}>{label}</T>
            </Pressable>
          ))}
        </View>
        {wrap ? (
          <View style={{ padding: 12 }}>{body}</View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 12, flexDirection: 'column', alignItems: 'flex-start' }}>
            {body}
          </ScrollView>
        )}
      </GridPaper>
    </View>
  );
}
