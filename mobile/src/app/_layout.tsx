import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { Literata_400Regular, Literata_400Regular_Italic, Literata_500Medium, Literata_600SemiBold } from "@expo-google-fonts/literata";
import { NotoSerif_400Regular } from "@expo-google-fonts/noto-serif";
import { NotoSerifHebrew_400Regular } from "@expo-google-fonts/noto-serif-hebrew";
import * as Notifications from "expo-notifications";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { Platform, useColorScheme } from "react-native";
import { scheduleReminders } from "@/lib/notify";
import { syncOnLoad } from "@/lib/store";
import { DARK, F, LIGHT } from "@/lib/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = scheme === "dark" ? DARK : LIGHT;
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Literata_400Regular,
    Literata_400Regular_Italic,
    Literata_500Medium,
    Literata_600SemiBold,
    NotoSerif_400Regular,
    NotoSerifHebrew_400Regular,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  useEffect(() => {
    syncOnLoad().catch(() => {});
    scheduleReminders().catch(() => {});
    if (Platform.OS === "web") return;
    // toque na notificação das 7h abre o Estudo do dia daquela data
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const url = r.notification.request.content.data?.url;
      if (typeof url === "string") router.push(url as never);
    });
    return () => sub.remove();
  }, []);

  if (!loaded) return null;
  const nav = scheme === "dark" ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: c.bg, card: c.panel, text: c.ink, border: c.line, primary: c.accent } }}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerShadowVisible: false,
          headerTintColor: c.accent,
          headerTitleStyle: { fontFamily: F.displaySemi, color: c.ink },
          contentStyle: { backgroundColor: c.bg },
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="ler/[livro]/[cap]" options={{ title: "" }} />
        <Stack.Screen name="site" options={{ title: "Solo Estudando" }} />
        <Stack.Screen name="entrar" options={{ title: "Entrar", presentation: "modal" }} />
        <Stack.Screen name="auth-callback" options={{ title: "Entrando…" }} />
        <Stack.Screen name="estudos" options={{ title: "Todos os estudos" }} />
        <Stack.Screen name="estudo/[data]" options={{ title: "" }} />
        <Stack.Screen name="plano/[id]" options={{ title: "Plano de leitura" }} />
      </Stack>
    </ThemeProvider>
  );
}
