// أيقونات هامش الخطية — منقولة من src/Core/icons.php
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '../theme/theme';

const P = (d, extra) => ({ d, ...extra });
const ICONS = {
  sun: [{ c: [12, 12, 4.2] }, P('M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6')],
  book: [P('M4 5.5c2.6-1.4 5.4-1.4 8 .3 2.6-1.7 5.4-1.7 8-.3v13c-2.6-1.3-5.4-1.3-8 .4-2.6-1.7-5.4-1.7-8-.4z'), P('M12 5.8v13.1')],
  news: [P('M4.5 5h12v13.5a1.5 1.5 0 0 0 3 0V8.5h-3'), P('M4.5 5v13a1.5 1.5 0 0 0 1.5 1.5h13.5'), P('M7.5 8.5h6M7.5 11.5h6M7.5 14.5h4')],
  cards: [{ r: [3.5, 7, 13, 12, 1.5], rotate: 'rotate(-6 10 13)' }, P('M8 4.5l10.5 1.2a1.5 1.5 0 0 1 1.3 1.6l-1 9.8')],
  face: [{ c: [12, 12, 8.6] }, P('M8.6 14.6c1.8 2 5 2 6.8 0'), P('M9 9.8h.01M15 9.8h.01', { w: 2.6 })],
  pencil: [P('M4 20l1.2-4.6L16.4 4.2a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z'), P('M14.6 6l3.4 3.4M4 20l4.6-1.2')],
  lamp: [P('M9 18h6M10 21h4'), P('M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.1V16h5.2v-.1c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z')],
  moon: [P('M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z')],
  'arrow-l': [P('M19 12H5M11 6l-6 6 6 6')],
  'arrow-r': [P('M5 12h14M13 6l6 6-6 6')],
  check: [P('M4.5 12.5l4.5 4.5L19.5 6.5')],
  x: [P('M6 6l12 12M18 6L6 18')],
  close: [P('M6 6l12 12M18 6L6 18')],
  refresh: [P('M19.5 11A7.5 7.5 0 0 0 6 6.5L4.5 8M4.5 4v4h4M4.5 13A7.5 7.5 0 0 0 18 17.5l1.5-1.5M19.5 20v-4h-4')],
  bookmark: [P('M6.5 3.5h11v17l-5.5-4-5.5 4z')],
  star: [P('M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z')],
  send: [P('M20 4L3.5 11l6.5 2.5L12.5 20z'), P('M10 13.5L20 4')],
  copy: [{ r: [8, 8, 11.5, 11.5, 2] }, P('M15.5 8V5.5a1.5 1.5 0 0 0-1.5-1.5H5.5A1.5 1.5 0 0 0 4 5.5V14a1.5 1.5 0 0 0 1.5 1.5H8')],
  trash: [P('M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13h9l1-13')],
  download: [P('M12 4v11M7 10.5l5 5 5-5M5 20h14')],
  upload: [P('M12 15V4M7 8.5l5-5 5 5M5 20h14')],
  plus: [P('M12 5v14M5 12h14')],
  sparkle: [P('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z')],
  bug: [{ r: [7.5, 8, 9, 11.5, 4.5] }, P('M9.5 8a2.5 2.5 0 0 1 5 0M12 11v8.5M3.5 13h4M16.5 13h4M4.5 8.5l3 2M19.5 8.5l-3 2M4.5 18.5l3-2M19.5 18.5l-3-2')],
  'pen-red': [P('M14.5 4.5l5 5L9 20H4v-5z'), P('M12.5 6.5l5 5')],
  flame: [P('M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.5-5.2 3.6-8.3.4 1.8 1.4 2.9 2.4 3.3C11.3 6.6 13 4.2 15.6 3c-.6 2.6.6 4.6 1.8 6.3 1 1.4 1.6 3 1.6 4.9C19 18.2 16.1 21 12 21z')],
  clock: [{ c: [12, 12, 8.5] }, P('M12 7.5V12l3 2')],
  journal: [P('M6 3.5h11.5a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 6 3.5z'), P('M8.5 3.5v17M11.5 8h4.5M11.5 11h4.5')],
  chat: [P('M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z'), P('M8 10h8M8 13h5')],
  external: [P('M14 4.5h5.5V10M19.5 4.5L11 13M17 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1H10')],
  quiz: [P('M5.5 5.5h13a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V16.5H5.5A1.5 1.5 0 0 1 4 15V7a1.5 1.5 0 0 1 1.5-1.5z'), P('M9.8 9.6a2.2 2.2 0 1 1 3.3 1.9c-.7.4-1.1.8-1.1 1.5M12 14.4h.01', { w: 2.2 })],
  scissors: [{ c: [6.5, 6.5, 2.6] }, { c: [6.5, 17.5, 2.6] }, P('M8.4 8.2L20 18M8.4 15.8L20 6')],
  ruler: [P('M5 15.6L15.6 5l3.4 3.4L8.4 19z'), P('M8.6 12l2 2M11.4 9.2l2 2M14.2 6.4l1.6 1.6')],
  eraser: [P('M8.2 19.5H20M4.3 14.4l8.7-8.7a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8l-6.5 6.5H8.5l-4.2-4.2a1 1 0 0 1 0-1.6z'), P('M9.5 9.2l6.3 6.3')],
  undo: [P('M9 8h6a4.5 4.5 0 0 1 0 9H7.5M9.5 4.5L6 8l3.5 3.5')],
  square: [{ r: [4.5, 6, 15, 12, 1.5] }],
  type: [P('M5.5 6.5h13M12 6.5v12M9.5 18.5h5')],
  'arrow-ur': [P('M6 18L18 6M9 6h9v9')],
  search: [{ c: [10.5, 10.5, 6] }, P('M15 15l5 5')],
  pin: [P('M9 4.5h6l-1 5 3 3.5H7l3-3.5zM12 13v6.5')],
  volume: [P('M4.5 9.5h3l4.5-4v13l-4.5-4h-3z'), P('M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11')],
  camera: [P('M4.5 8h3L9 5.5h6L16.5 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z'), { c: [12, 13.2, 3.4] }],
  image: [{ r: [4, 5, 16, 14, 2] }, { c: [9, 10, 1.5] }, P('M4.5 17.5l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5')],
  video: [{ r: [3.5, 6.5, 12.5, 11, 2] }, P('M16 10.5l4.5-2.5v8L16 13.5')],
  rotate: [P('M19.5 11A7.5 7.5 0 1 0 17 17.2M19.5 5v6h-6')],
  bell: [P('M6.5 17h11l-1.4-2.3V10a4.1 4.1 0 0 0-8.2 0v4.7zM10 19.5a2.1 2.1 0 0 0 4 0')],
  minus: [P('M5 12h14')],
};

export function Icon({ name, size = 22, color, width = 1.8 }) {
  const t = useTheme();
  const stroke = color || t.ink;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {(ICONS[name] || ICONS.star).map((s, i) => {
        if (s.c) return <Circle key={i} cx={s.c[0]} cy={s.c[1]} r={s.c[2]} />;
        if (s.r) return <Rect key={i} x={s.r[0]} y={s.r[1]} width={s.r[2]} height={s.r[3]} rx={s.r[4]} transform={s.rotate} />;
        return <Path key={i} d={s.d} strokeWidth={s.w || width} />;
      })}
    </Svg>
  );
}

/** علامات العد (|||| مشطوبة) للستريك */
export function Tally({ n, color, height = 20 }) {
  const count = Math.max(0, Math.min(n, 10));
  if (!count) return null;
  const paths = [];
  let x = 2;
  for (let g = 0; g < Math.floor(count / 5); g++) {
    for (let i = 0; i < 4; i++) paths.push(`M${x + i * 5} 4 L${x + i * 5 + 0.8} 20`);
    paths.push(`M${x - 3} 16 L${x + 19} 7`);
    x += 28;
  }
  for (let i = 0; i < count % 5; i++) paths.push(`M${x + i * 5} 4 L${x + i * 5 + 0.8} 20`);
  const w = x + (count % 5) * 5 + 2;
  return (
    <Svg width={(w * height) / 24} height={height} viewBox={`-2 0 ${w + 2} 24`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      {paths.map((d) => <Path key={d} d={d} />)}
    </Svg>
  );
}
