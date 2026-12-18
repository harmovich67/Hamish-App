import { ArefRuqaa_700Bold } from '@expo-google-fonts/aref-ruqaa/700Bold';
import { Caveat_500Medium } from '@expo-google-fonts/caveat/500Medium';
import { IBMPlexSansArabic_400Regular } from '@expo-google-fonts/ibm-plex-sans-arabic/400Regular';
import { IBMPlexSansArabic_500Medium } from '@expo-google-fonts/ibm-plex-sans-arabic/500Medium';
import { IBMPlexSansArabic_600SemiBold } from '@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular';
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono/600SemiBold';
import { Marhey_400Regular } from '@expo-google-fonts/marhey/400Regular';
import { Marhey_600SemiBold } from '@expo-google-fonts/marhey/600SemiBold';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { AppState, BackHandler, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { syncKeyFlag } from '../lib/key';
import { syncNotifications, urlFromResponse } from '../lib/notify';
import { syncReminders } from '../lib/remind';
import { flush, getState, hydrate, useStore } from '../store/store';
import { useTheme } from '../theme/theme';
import { Fab, TabBar } from '../ui/nav';
import { Overlays } from '../ui/overlays';
import { ScratchHost } from '../ui/scratch';
import { ShareCardHost } from '../ui/sharecard';
import { SelectionHost } from '../ui/selbar';
import { TermHost } from '../ui/termsheet';
import { Splash } from '../ui/splash';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** الضغط على إشعار يفتح الشاشة اللي الإشعار بيشاور عليها (حتى لو التطبيق كان مقفول) */
function NotificationRouter() {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!response) return;
    const url = urlFromResponse(response);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
    if (url) setTimeout(() => router.navigate(url), 60);
  }, [response]);
  return null;
}

function Shell() {
  const t = useTheme();
  const path = usePathname();
  const onboarded = useStore((s) => s.profile.onboarded);
  const showNav = onboarded && path !== '/welcome';

  useEffect(() => { SystemUI.setBackgroundColorAsync(t.paper).catch(() => {}); }, [t.paper]);

  // زرار الرجوع من أي تاب يرجّع لصفحة النهارده
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!router.canGoBack() && path !== '/' && path !== '/welcome') { router.replace('/'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [path]);

  return (
    <View style={{ flex: 1, backgroundColor: t.paper }}>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.paper }, animation: 'fade', animationDuration: 180 }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="notebook/[id]" options={{ animation: 'slide_from_left', animationDuration: 260 }} />
        <Stack.Screen name="lesson/[id]" options={{ animation: 'slide_from_left', animationDuration: 260 }} />
        <Stack.Screen name="ask" options={{ animation: 'slide_from_bottom', animationDuration: 260 }} />
        <Stack.Screen name="code-review" options={{ animation: 'slide_from_left', animationDuration: 260 }} />
        <Stack.Screen name="journal" options={{ animation: 'slide_from_left', animationDuration: 260 }} />
        <Stack.Screen name="share" options={{ animation: 'slide_from_bottom', animationDuration: 260 }} />
        <Stack.Screen name="remind" options={{ animation: 'slide_from_bottom', animationDuration: 260 }} />
        <Stack.Screen name="wiki" options={{ animation: 'slide_from_left', animationDuration: 240 }} />
      </Stack>
      {showNav ? <Fab /> : null}
      {showNav ? <TabBar /> : null}
      {Platform.OS !== 'web' ? <NotificationRouter /> : null}
      <ScratchHost />
      <Overlays />
      <ShareCardHost />
      <SelectionHost />
      <TermHost />
    </View>
  );
}

export default function Root() {
  const [fonts, fontError] = useFonts({
    ArefRuqaa_700Bold, Caveat_500Medium, IBMPlexSansArabic_400Regular, IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold, JetBrainsMono_400Regular, JetBrainsMono_600SemiBold, Marhey_400Regular, Marhey_600SemiBold,
  });
  const [ready, setReady] = useState(false);
  const [splash, setSplash] = useState(true);

  useEffect(() => {
    hydrate().then(async () => {
      await syncKeyFlag();
      setReady(true);
    });
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') flush();
      // بنعيد حساب الإشعارات كل ما التطبيق يفتح/يتقفل عشان عدّاد الكروت والستريك يبقوا حقيقيين
      if (getState().profile.reminders) syncNotifications().catch(() => {});
      if (s === 'active') syncReminders().catch(() => {});
    });
    return () => sub.remove();
  }, []);

  const loaded = ready && (fonts || !!fontError);
  useEffect(() => {
    if (!loaded) return;
    SplashScreen.hideAsync().catch(() => {});
    // تجديد الإشعارات (بتتمسح لو الموبايل اتعمله تحديث)
    if (getState().profile.reminders) syncNotifications().catch(() => {});
    syncReminders().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <Shell />
        {splash ? <Splash onDone={() => setSplash(false)} /> : null}
      </View>
    </SafeAreaProvider>
  );
}
