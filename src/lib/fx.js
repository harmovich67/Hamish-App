// أصوات الورق + الاهتزاز
import { createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { getState } from '../store/store';

const FILES = {
  flip: require('../../assets/sfx/flip.wav'),
  pencil: require('../../assets/sfx/pencil.wav'),
  stamp: require('../../assets/sfx/stamp.wav'),
  tear: require('../../assets/sfx/tear.wav'),
  scratch: require('../../assets/sfx/scratch.wav'),
  glitch: require('../../assets/sfx/glitch.wav'),
};
const players = {};

export function sfx(name) {
  if (!getState().profile.sfx) return;
  try {
    players[name] ||= createAudioPlayer(FILES[name]);
    const p = players[name];
    p.seekTo(0);
    p.play();
  } catch { /* مفيش صوت */ }
}

export function haptic(kind = 'tap') {
  if (Platform.OS === 'web' || !getState().profile.haptics) return;
  const run = {
    tap: () => Haptics.selectionAsync(),
    light: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    stamp: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
    success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  }[kind];
  run?.().catch(() => {});
}
