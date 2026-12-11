// Destino do link mágico: soloestudando://auth-callback?code=... (PKCE) ou #access_token=...
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Button, Loading, T } from "@/components/ui";
import { syncAfterLogin } from "@/lib/store";
import { completeLoginFromUrl } from "@/lib/supabase";

export default function AuthCallback() {
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const url = Linking.useLinkingURL();
  const [err, setErr] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    const full = url && url.includes("auth-callback") ? url : params.code ? `soloestudando://auth-callback?code=${params.code}` : null;
    if (!full && !params.error_description) return;
    ran.current = true;
    (async () => {
      const e = params.error_description || (await completeLoginFromUrl(full!));
      if (e) return setErr(e);
      await syncAfterLogin().catch(() => {});
      router.replace("/meu-estudo");
    })();
  }, [url, params.code, params.error_description]);

  return (
    <View style={{ padding: 20, gap: 12 }}>
      {err ? (
        <>
          <T>Não foi possível entrar: {err}</T>
          <Button title="Pedir outro link" onPress={() => router.replace("/entrar")} />
        </>
      ) : (
        <Loading label="Entrando na sua conta…" />
      )}
    </View>
  );
}
