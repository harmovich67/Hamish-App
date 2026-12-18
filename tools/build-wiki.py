#!/usr/bin/env python3
"""يحوّل tools/wiki/*.md لـ src/lib/wiki-data.js (مولّد — متعدلش الملف الناتج بإيدك).
تشغيل: python3 tools/build-wiki.py"""
import json, os, re, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
entries, ids = [], set()
for path in sorted(glob.glob(os.path.join(ROOT, 'tools', 'wiki', '*.md'))):
    cur = None; in_body = False
    for line in open(path, encoding='utf8').read().split('\n'):
        m = re.match(r'^## ([a-z0-9-]+) \| (.+?) \| ([a-z]+)\s*$', line)
        if m:
            cur = {'id': m[1], 'term': m[2].strip(), 'cat': m[3], 'ar': '', 'aka': [], 'short': '', 'rel': [], 'tip': '', 'body': []}
            entries.append(cur); in_body = False
            if cur['id'] in ids: sys.exit(f'duplicate id {cur["id"]} in {path}')
            ids.add(cur['id']); continue
        if cur is None: continue
        if in_body: cur['body'].append(line); continue
        k = re.match(r'^(ar|aka|short|rel|tip|body):\s?(.*)$', line)
        if not k: continue
        key, val = k[1], k[2].strip()
        if key == 'body': in_body = True; continue
        if key in ('aka', 'rel'): cur[key] = [x.strip() for x in val.split(',') if x.strip()]
        else: cur[key] = val
problems = []
for e in entries:
    e['body'] = '\n'.join(e['body']).strip()
    missing = [r for r in e['rel'] if r not in ids]
    if missing: problems.append(f"{e['id']}: rel → {missing}")
    e['rel'] = [r for r in e['rel'] if r in ids and r != e['id']]
    for f in ('ar', 'short', 'body'):
        if not e[f]: problems.append(f"{e['id']}: empty {f}")
    if e['body'].count('```') % 2: problems.append(f"{e['id']}: unbalanced code fence")
out = os.path.join(ROOT, 'src', 'lib', 'wiki-data.js')
with open(out, 'w', encoding='utf8') as f:
    f.write('// ملف مولّد من tools/wiki/*.md بـ tools/build-wiki.py — عدّل الـ md وشغّل السكريبت.\n')
    f.write('export const ENTRIES = ' + json.dumps(entries, ensure_ascii=False, indent=0) + ';\n')
print(len(entries), 'entries;', os.path.getsize(out)//1024, 'KB')
cats = {}
for e in entries: cats[e['cat']] = cats.get(e['cat'], 0) + 1
print(cats)
print('\n'.join(problems) if problems else 'no problems')
