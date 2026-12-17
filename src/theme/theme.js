import { useColorScheme } from 'react-native';
import { useStore } from '../store/store';
import { dark, light } from './tokens';

export function useTheme() {
  const pref = useStore((s) => s.profile.theme);
  const system = useColorScheme();
  const mode = pref === 'system' ? system : pref;
  return mode === 'dark' ? dark : light;
}
