// ختم الدرجة الأحمر المرسوم بإيد
import { View } from 'react-native';
import { arNum } from '../lib/ar';
import { useTheme } from '../theme/theme';
import { T } from './text';

export function Score({ score, size = 92 }) {
  const t = useTheme();
  return (
    <View accessibilityLabel={`الدرجة ${score} من ١٠`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] }}>
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, borderWidth: 3, borderColor: t.redPen, borderTopLeftRadius: size * 0.55, borderTopRightRadius: size * 0.46, borderBottomRightRadius: size * 0.52, borderBottomLeftRadius: size * 0.44 }} />
      <View style={{ position: 'absolute', left: 3, top: -2, right: -2, bottom: 2, borderWidth: 1, borderColor: t.redPen, borderRadius: size / 2, transform: [{ rotate: '8deg' }] }} />
      <T v="h1" center c="redPen" style={{ lineHeight: 40, fontSize: size * 0.36 }}>{arNum(score)}</T>
      <T v="small" center c="redPen" style={{ lineHeight: 18 }}>/١٠</T>
    </View>
  );
}
