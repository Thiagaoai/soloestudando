"use client";
// Sincronização com a conta (Supabase): notas, destaques e planos de leitura.
import { pullHighlights, pushLocalHighlights } from "./highlights";
import { supabaseConfigured, syncLocalToCloud } from "./notes";
import { pullPlans, pushLocalPlans } from "./plans";

/** Há sessão salva neste navegador? (evita carregar o cliente Supabase para quem nunca entrou) */
export function hasStoredSession() {
  if (!supabaseConfigured) return false;
  try {
    for (let i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i) || "")) return true;
  } catch {}
  return false;
}

/** Logo após o login: sobe o que foi feito antes de entrar e baixa o que está na conta. */
export async function syncAfterLogin() {
  const notes = await syncLocalToCloud();
  const hl = await pushLocalHighlights();
  const plans = await pushLocalPlans();
  await pullHighlights();
  await pullPlans();
  await import("./knox").then((m) => m.syncConversations()).catch(() => 0);
  window.dispatchEvent(new Event("br-notes"));
  return { notes, hl, plans };
}

/** A cada abertura do app logado: baixa destaques e planos da conta (notas já são lidas da nuvem). */
export async function syncOnLoad() {
  await pullHighlights();
  await pullPlans();
}
