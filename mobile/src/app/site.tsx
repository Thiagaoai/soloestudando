// Seções do site dentro do app (WebView) com cabeçalho nativo. Links para fora do site abrem no navegador.
import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, View } from "react-native";
import { WebView, type WebViewProps } from "react-native-webview";
import type { ShouldStartLoadRequest, WebViewNavigation } from "react-native-webview/lib/WebViewTypes";

import { T } from "@/components/ui";
import { SITE } from "@/lib/api";
import { useColors } from "@/lib/theme";

// os tipos de classe do WebView não batem com @types/react 19.3; usamos a interface de props diretamente
const WV = WebView as unknown as React.ComponentType<WebViewProps & { ref?: React.Ref<WebView> }>;

// dentro do app a navegação é nativa: esconde o cabeçalho e a barra de baixo do site (o rodapé com os créditos fica)
const HIDE_SITE_NAV = `(function(){var s=document.createElement('style');s.textContent='body>header,header.sticky,nav.fixed.bottom-0{display:none!important}';document.documentElement.appendChild(s);})();true;`;

export default function Site() {
  const c = useColors();
  const { path = "/", title } = useLocalSearchParams<{ path?: string; title?: string }>();
  const web = useRef<WebView>(null);
  const [canBack, setCanBack] = useState(false);
  const [pageTitle, setPageTitle] = useState(title || "Solo Estudando");
  const [loading, setLoading] = useState(true);
  const uri = `${SITE}${path.startsWith("/") ? path : `/${path}`}`;

  if (Platform.OS === "web") return <T style={{ padding: 20 }}>Abra {uri} no navegador.</T>;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen
        options={{
          title: pageTitle,
          headerRight: () =>
            canBack ? (
              <Pressable onPress={() => web.current?.goBack()} hitSlop={10} accessibilityLabel="Voltar na página">
                <Ionicons name="arrow-undo" size={20} color={c.accent} />
              </Pressable>
            ) : null,
        }}
      />
      <WV
        ref={web}
        source={{ uri }}
        style={{ flex: 1, backgroundColor: c.bg }}
        // a música nunca toca sozinha: mídia só depois de um toque
        mediaPlaybackRequiresUserAction
        injectedJavaScriptBeforeContentLoaded={HIDE_SITE_NAV}
        allowsInlineMediaPlayback
        pullToRefreshEnabled
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={(s: WebViewNavigation) => {
          setCanBack(s.canGoBack);
          if (s.title && !s.title.startsWith("http")) setPageTitle(s.title.replace(/\s*[·|—-]\s*Solo Estudando$/, ""));
        }}
        onShouldStartLoadWithRequest={(r: ShouldStartLoadRequest) => {
          if (r.url === SITE || r.url.startsWith(`${SITE}/`) || r.url === "about:blank") return true;
          if (r.isTopFrame === false) return true;
          if (/^https?:\/\//i.test(r.url)) WebBrowser.openBrowserAsync(r.url).catch(() => {});
          return false;
        }}
      />
      {loading && (
        <View style={{ position: "absolute", top: 20, left: 0, right: 0, alignItems: "center" }}>
          <ActivityIndicator color={c.accent} />
        </View>
      )}
    </View>
  );
}
