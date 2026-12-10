"use client";
// Destaques de versículos (cores). localStorage + sincronização opcional no Supabase (tabela "highlights").
import { useSyncExternalStore } from "react";
import { getSupabase } from "./notes";

export const HL_COLORS: Record<string, string> = {
  amarelo: "#fde68a",
  verde: "#bbf7d0",
  azul: "#bfdbfe",
  rosa: "#fbcfe8",
  laranja: "#fed7aa",
};
const KEY = "br-highlights";
type Store = Record<string, string>; // "Jhn.3.16" -> cor

let cache: Store | null = null;
const listeners = new Set<() => void>();
function read(): Store {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    cache = {};
  }
  return cache!;
}
function emit() {
  listeners.forEach((l) => l());
}

export function useHighlights(): Store {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
}
const EMPTY: Store = {};

export async function setHighlight(book: string, chapter: number, vs: number[], color: string | null) {
  const s = { ...read() };
  for (const v of vs) {
    const k = `${book}.${chapter}.${v}`;
    if (color) s[k] = color;
    else delete s[k];
  }
  cache = s;
  localStorage.setItem(KEY, JSON.stringify(s));
  emit();
  // sincroniza se houver login no Supabase
  try {
    const sb = await getSupabase();
    const user = sb && (await sb.auth.getUser()).data.user;
    if (sb && user) {
      if (color) await sb.from("highlights").upsert(vs.map((v) => ({ user_id: user.id, ref: `${book}.${chapter}.${v}`, color })));
      else await sb.from("highlights").delete().in("ref", vs.map((v) => `${book}.${chapter}.${v}`)).eq("user_id", user.id);
    }
  } catch {}
}

/** Baixa os destaques da nuvem (após login) e mescla com os locais. */
export async function pullHighlights() {
  const sb = await getSupabase();
  const user = sb && (await sb.auth.getUser()).data.user;
  if (!sb || !user) return 0;
  const { data } = await sb.from("highlights").select("ref,color");
  if (!data) return 0;
  const s = { ...read() };
  for (const r of data as { ref: string; color: string }[]) s[r.ref] = r.color;
  cache = s;
  localStorage.setItem(KEY, JSON.stringify(s));
  emit();
  return data.length;
}
