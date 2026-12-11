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

const MAIL_LIMIT_KEY = "br-mail-limit";

export async function requestLoginLink(email: string, forDeletion = false): Promise<string | null> {
  const sb = await getSupabase();
  if (!sb) return "Entrada indisponível no momento.";
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/${forDeletion ? "excluir-conta" : "meu-estudo"}`, shouldCreateUser: !forDeletion } });
  if (!error) return null;
  // mesmo e-mail pedido há pouco: o Supabase informa os segundos que faltam
  const secs = error.message.match(/after (\d+) seconds?/i);
  if (secs) return `Já enviamos um link para este e-mail há instantes. Aguarde ${secs[1]} segundos para pedir outro.`;
  // cota do servidor de e-mail (por hora, para o projeto todo); o Supabase não informa quando libera,
  // então contamos 60 minutos a partir da primeira recusa vista neste aparelho
  const code = (error as { code?: string }).code;
  if (code === "over_email_send_rate_limit" || /email rate limit/i.test(error.message)) {
    let first = Date.now();
    try {
      const prev = Number(localStorage.getItem(MAIL_LIMIT_KEY) || 0);
      if (prev && Date.now() - prev < 3600000) first = prev;
      else localStorage.setItem(MAIL_LIMIT_KEY, String(first));
    } catch {}
    const min = Math.max(1, Math.ceil((3600000 - (Date.now() - first)) / 60000));
    return `O servidor de e-mail atingiu o limite de envios por hora. Tente de novo em até ${min} minuto${min > 1 ? "s" : ""}.`;
  }
  if (/rate limit/i.test(error.message)) return "Muitos pedidos em pouco tempo. Aguarde alguns minutos e tente de novo.";
  return error.message;
}
