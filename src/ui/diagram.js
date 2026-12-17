// رسمة "رحلة الطلب بين التطبيق وRedis وقاعدة البيانات" بالرصاص (Rough.js).
// الأسماء Text عادي فوق الرسم عشان الـ SVG بيكسر تشكيل العربي على أندرويد.
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import rough from 'roughjs';
import { useTheme } from '../theme/theme';
import { F } from '../theme/tokens';
import { useSize } from './sketch';
import { T } from './text';

const W = 520;
const H = 230;

export function CacheFlow() {
  const t = useTheme();
  const [size, onLayout] = useSize();
  const shapes = useMemo(() => {
    const gen = rough.generator();
    const ink = t.ink;
    const rect = (x, y, w, h, fill, seed) => gen.rectangle(x, y, w, h, { stroke: ink, strokeWidth: 1.8, roughness: 1.6, fill, fillStyle: 'hachure', hachureGap: 7, fillWeight: 1, seed });
    const out = [
      rect(410, 90, 100, 50, 'rgba(168,220,255,.55)', 1),
      rect(255, 90, 105, 50, 'rgba(255,230,109,.6)', 2),
      rect(20, 12, 120, 50, 'rgba(255,179,199,.6)', 3),
      rect(20, 168, 120, 50, 'rgba(168,240,198,.6)', 4),
    ];
    const arrow = (x1, y1, x2, y2, color, seed) => {
      out.push(gen.line(x1, y1, x2, y2, { stroke: color, strokeWidth: 2, roughness: 1.2, seed }));
      const a = Math.atan2(y2 - y1, x2 - x1);
      [0.45, -0.45].forEach((d, i) => out.push(gen.line(x2, y2, x2 - 11 * Math.cos(a - d), y2 - 11 * Math.sin(a - d), { stroke: color, strokeWidth: 2, roughness: 0.8, seed: seed + i + 1 })));
    };
    arrow(410, 115, 362, 115, ink, 10);
    arrow(255, 100, 142, 48, t.greenPen, 20);
    arrow(255, 130, 142, 184, ink, 30);
    arrow(80, 166, 80, 66, t.redPen, 40);
    return out.flatMap((s) => gen.toPaths(s).map((p) => ({ ...p })));
  }, [t]);

  const w = size?.w || 0;
  const k = w / W;
  const label = (x, y, text, { color, align = 'center', width = 130, size: fs = 14.5 } = {}) => (
    <View key={text} style={{ position: 'absolute', left: (x - (align === 'center' ? width / 2 : 0)) * k, top: (y - 11) * k, width: width * k }}>
      <T v="small" center={align === 'center'} style={{ fontFamily: F.handBold, color: color || t.ink, fontSize: fs * Math.min(1, k * 1.15), lineHeight: 22 * Math.min(1, k * 1.15), textAlign: align === 'center' ? 'center' : 'left', writingDirection: 'rtl' }}>{text}</T>
    </View>
  );

  return (
    <View onLayout={onLayout} accessible accessibilityLabel="رسمة: رحلة الطلب بين العميل والـ API وRedis وقاعدة البيانات" style={{ width: '100%', maxWidth: 520, alignSelf: 'center', height: w ? H * k : 200 }}>
      {w ? (
        <>
          <Svg width={w} height={H * k} viewBox={`0 0 ${W} ${H}`}>
            {shapes.map((p, i) => <Path key={i} d={p.d} stroke={p.stroke || 'none'} strokeWidth={p.strokeWidth} fill={p.fill || 'none'} strokeLinecap="round" />)}
          </Svg>
          {label(460, 120, 'العميل', { width: 100 })}
          {label(307, 120, 'الـ API', { width: 105 })}
          {label(80, 42, 'Redis', { width: 120 })}
          {label(80, 198, 'قاعدة البيانات', { width: 120 })}
          {label(200, 52, '١ Hit ✓ فوراً', { color: t.greenPen, width: 120 })}
          {label(215, 190, '٢ Miss: اقرا من DB', { width: 140 })}
          {label(86, 118, '٣ احفظ نسخة', { color: t.redPen, align: 'start', width: 110 })}
        </>
      ) : null}
    </View>
  );
}
