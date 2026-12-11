"use client";
// Estado da conta para a interface. Só carrega o cliente Supabase se já houver sessão salva
// neste navegador (quem nunca entrou não baixa supabase-js).
import { useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "./notes";
import { hasStoredSession } from "./sync";

export type AuthState = { ready: boolean; email: string | null };

export function useAuth(): AuthState {
  const [st, setSt] = useState<AuthState>({ ready: false, email: null });
  useEffect(() => {
    let alive = true;
    let unsub: (() => void) | undefined;
    const check = async () => {
      if (!supabaseConfigured || !hasStoredSession()) return alive && setSt({ ready: true, email: null });
      const sb = await getSupabase();
      const { data } = await sb!.auth.getSession();
      if (alive) setSt({ ready: true, email: data.session?.user.email ?? null });
      if (!unsub) {
        const { data: sub } = sb!.auth.onAuthStateChange((_e, s) => alive && setSt({ ready: true, email: s?.user.email ?? null }));
        unsub = () => sub.subscription.unsubscribe();
      }
    };
    check();
    window.addEventListener("br-auth", check);
    return () => {
      alive = false;
      unsub?.();
      window.removeEventListener("br-auth", check);
    };
  }, []);
  return st;
}

export async function signOut() {
  const sb = await getSupabase();
  await sb?.auth.signOut();
  try {
    sessionStorage.removeItem("br-synced");
  } catch {}
  window.dispatchEvent(new Event("br-auth"));
  window.dispatchEvent(new Event("br-notes"));
}

export async function requestLoginLink(email: string): Promise<string | null> {
  const sb = await getSupabase();
  if (!sb) return "Entrada indisponível no momento.";
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/meu-estudo` } });
  if (!error) return null;
  if (/rate limit/i.test(error.message)) return "Muitos pedidos de link em pouco tempo. Aguarde alguns minutos e tente de novo.";
  return error.message;
}
