// خريطة المهارات بالرصاص (Rough.js) — اسمك في النص والمهارات حواليك.
// الأسماء Text عادي فوق الرسم (نص الـ SVG بيكسر تشكيل العربي على أندرويد).
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import rough from 'roughjs';
import { arNum } from '../lib/ar';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { useSize } from './sketch';
import { T } from './text';

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function SkillMap({ name, nodes }) {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const map = useMemo(() => {
    if (!size?.w) return null;
    const W = size.w;
    const n = nodes.slice(0, 12);
    const r = 15;
    const cr = 36;
    const Rx = Math.max(cr + r + 14, Math.min(W / 2 - 66 - r, 220));
    const Ry = Math.max(Rx, 116) + (n.length > 8 ? 40 : 0);
    const H = Math.round(2 * (Ry + r + 40));
    const cx = W / 2;
    const cy = H / 2;
    const gen = rough.generator();
    const shapes = [];
    const labels = [];
    n.forEach((node, i) => {
      const a = -Math.PI / 2 + (i / n.length) * Math.PI * 2;
      const x = cx + Math.cos(a) * Rx;
      const y = cy + Math.sin(a) * Ry;
      const len = Math.hypot(x - cx, y - cy) || 1;
      const ux = (x - cx) / len;
      const uy = (y - cy) / len;
      shapes.push(gen.line(cx + ux * (cr + 2), cy + uy * (cr + 2), x - ux * (r + 2), y - uy * (r + 2), { stroke: t.pencil, strokeWidth: 1.2, roughness: 1.5, seed: i + 7 }));
      const col = node.kind === 'nb' ? t.greenPen : t.inkBlue;
      const level = Math.max(0, Math.min(1, node.p));
      shapes.push(gen.circle(x, y, r * 2, {
        stroke: col, strokeWidth: 1.8, roughness: 1.3, seed: i + 1,
        fill: level > 0.04 ? col : undefined, fillStyle: level >= 0.8 ? 'cross-hatch' : 'hachure',
        hachureGap: Math.max(3.5, 10 - level * 7), hachureAngle: -41, fillWeight: 0.9,
        strokeLineDash: level > 0.04 ? undefined : [4, 4],
      }));
      const c = Math.cos(a);
      const s = Math.sin(a);
      const side = c > 0.35 ? 'right' : c < -0.35 ? 'left' : s < 0 ? 'top' : 'bottom';
      const w = side === 'right' ? W - x - r - 4 : side === 'left' ? x - r - 4 : 110;
      const box = side === 'right' ? { left: x + r + 4, top: y - 13 }
        : side === 'left' ? { left: x - r - 4 - w, top: y - 13 }
          : side === 'top' ? { left: x - 55, top: y - r - 36 } : { left: x - 55, top: y + r + 1 };
      labels.push({ key: i, box: { ...box, width: w }, align: side === 'right' ? 'left' : side === 'left' ? 'right' : 'center', name: clip(node.t, 13), note: side === 'top' ? '' : node.note, green: node.kind === 'nb' });
    });
    const center = gen.circle(cx, cy, cr * 2, { stroke: t.redPen, strokeWidth: 2.2, fill: '#FFE66D', fillStyle: 'solid', roughness: 1.2, seed: 99 });
    const paths = [...shapes, center].flatMap((shape) => gen.toPaths(shape).map((p, i) => ({ ...p, dash: shape.options.strokeLineDash, solid: shape.options.fillStyle === 'solid' && p.fill && p.fill !== 'none', i })));
    return { W, H, cx, cy, paths, labels };
  }, [size?.w, nodes, t]);

  return (
    <View onLayout={onLayout} accessibilityLabel={`خريطة المهارات: ${nodes.map((n) => `${n.t} ${Math.round(n.p * 100)}٪`).join('، ')}`} accessible>
      {map ? (
        <View style={{ height: map.H }}>
          <Svg width={map.W} height={map.H}>
            {map.paths.map((p, i) => <Path key={i} d={p.d} stroke={p.stroke || 'none'} strokeWidth={p.strokeWidth} fill={p.fill || 'none'} strokeDasharray={p.dash && p.stroke !== 'none' ? p.dash : undefined} strokeLinecap="round" />)}
          </Svg>
          <View style={{ position: 'absolute', left: map.cx - 36, top: map.cy - 20, width: 72 }}>
            <T v="h2" center numberOfLines={1} style={{ fontFamily: F.ruqaa, fontSize: 22, lineHeight: 40, color: '#1F2A44' }}>{clip(name || 'أنا', 8)}</T>
          </View>
          {map.labels.map((l) => (
            <View key={l.key} style={{ position: 'absolute', ...l.box }}>
              <T v="tiny" numberOfLines={1} style={{ fontFamily: F.handBold, color: t.ink, textAlign: l.align, lineHeight: 18 }}>{l.name}</T>
              {l.note ? <T v="tiny" numberOfLines={1} style={{ color: l.green ? t.greenPen : t.pencil, textAlign: l.align, lineHeight: 16, fontSize: 11 }}>{l.note}</T> : null}
            </View>
          ))}
          {!nodes.length ? <T v="small" center>اختار الستاك بتاعك من الإعدادات وابدأ كشكول ✏️</T> : null}
        </View>
      ) : <View style={{ height: 260 }} />}
    </View>
  );
}

/** نفس معادلة الموقع: مستواك + الدروس اللي خلصتها في كل أداة */
export function skillNodes(profile, notebooks, lessons, choices) {
  const done = Object.values(lessons).filter((l) => l.completedAt).map((l) => {
    const nb = notebooks.find((n) => n.id === l.nb);
    return `${nb?.title || ''} ${nb?.topic || ''}`.toLowerCase();
  });
  const base = Math.max(1, profile.level) / 5;
  const stack = profile.stack.map((key) => {
    const label = choices[key] || key;
    const needles = [label, key.length > 3 ? key : null].filter(Boolean).map((x) => x.toLowerCase());
    const hits = done.filter((hay) => needles.some((x) => hay.includes(x))).length;
    return { t: label, p: Math.min(1, base * 0.6 + Math.min(0.4, hits * 0.06)), kind: 'stack', note: hits ? `${arNum(hits)} درس` : '' };
  });
  const books = notebooks.map((nb) => {
    const all = nb.lessonIds.map((id) => lessons[id]).filter(Boolean);
    const p = all.length ? all.filter((l) => l.completedAt).length / all.length : 0;
    return { t: nb.title, p, kind: 'nb', note: `${arNum(Math.round(p * 100))}٪` };
  });
  return [...stack, ...books];
}
