// Mesmo projeto Supabase do site (biblia-reformada). A chave publicável é feita para ficar no cliente:
// os dados são protegidos por RLS (cada usuário só vê as próprias notas, destaques e planos).
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";

export const SUPABASE_URL = "https://fjmzcoiqedkginimtxtq.supabase.co";
export const SUPABASE_KEY = "sb_publishable_VFgjAN5GjCrgVhJNxhcrVQ_Hpyd87_y";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: "pkce",
  },
});

// renova o token só com o app em primeiro plano (recomendação do Supabase para React Native)
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (s) => {
    if (s === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** soloestudando://auth-callback no app instalado; exp://.../--/auth-callback no Expo Go */
export const redirectUrl = () => Linking.createURL("auth-callback");

export async function requestLoginLink(email: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectUrl() } });
  if (!error) return null;
  const secs = error.message.match(/after (\d+) seconds?/i);
  if (secs) return `Já enviamos um link para este e-mail há instantes. Aguarde ${secs[1]} segundos para pedir outro.`;
  const code = (error as { code?: string }).code;
  if (code === "over_email_send_rate_limit" || /email rate limit/i.test(error.message))
    return "O servidor de e-mail atingiu o limite de envios por hora. Tente de novo mais tarde.";
  if (/rate limit/i.test(error.message)) return "Muitos pedidos em pouco tempo. Aguarde alguns minutos e tente de novo.";
  return error.message;
}

/** Conclui o login a partir do link mágico aberto no app (PKCE ?code=... ou tokens no #fragmento). */
export async function completeLoginFromUrl(url: string): Promise<string | null> {
  const parsed = new URL(url.replace(/#/, "?").replace(/\?([^?]*)\?/, "?$1&"));
  const p = parsed.searchParams;
  const err = p.get("error_description") || p.get("error");
  if (err) return err.replace(/\+/g, " ");
  const code = p.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error ? error.message : null;
  }
  const access_token = p.get("access_token");
  const refresh_token = p.get("refresh_token");
  if (access_token && refresh_token) {
    const { error } = await supabase.auth.setSession({ access_token, refresh_token });
    return error ? error.message : null;
  }
  return "Link de entrada inválido ou expirado. Peça um novo link.";
}

export function useSession(): { ready: boolean; session: Session | null } {
  const [st, setSt] = useState<{ ready: boolean; session: Session | null }>({ ready: false, session: null });
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSt({ ready: true, session: data.session }));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSt({ ready: true, session: s }));
    return () => data.subscription.unsubscribe();
  }, []);
  return st;
}

export async function currentUser() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}
