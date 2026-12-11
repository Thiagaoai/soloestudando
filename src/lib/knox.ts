"use client";
// Conversas com o Knox: ficam no aparelho (localStorage "br-knox") e, com login, na conta (tabela knox_conversations do Supabase).
import { useEffect, useState } from "react";
import { getSupabase } from "./notes";
import { hasStoredSession } from "./sync";

export type KnoxMsg = { role: "user" | "assistant"; content: string };
export type KnoxMode = "normal" | "simples" | "aprofundar";
export type Conversation = {
  id: string;
  passage: string; // "João 3:16"
  book: string;
  chapter: number;
  v_start: number;
  v_end: number;
  title: string;
  mode: KnoxMode;
  messages: KnoxMsg[];
  updated_at: string;
};

const KEY = "br-knox";
const MAX = 60;

function readLocal(): Conversation[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
function writeLocal(list: Conversation[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, MAX)));
  } catch {}
  window.dispatchEvent(new Event("br-knox"));
}

async function session() {
  if (!hasStoredSession()) return null;
  const sb = await getSupabase();
  const user = sb && (await sb.auth.getUser()).data.user;
  return sb && user ? { sb, user } : null;
}

const COLS = "id,passage,book,chapter,v_start,v_end,title,mode,messages,updated_at";

export function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function saveConversation(c: Conversation) {
  writeLocal([c, ...readLocal().filter((x) => x.id !== c.id)]);
  try {
    const s = await session();
    if (s) await s.sb.from("knox_conversations").upsert({ ...c, user_id: s.user.id });
  } catch {}
}

export async function deleteConversation(id: string) {
  writeLocal(readLocal().filter((x) => x.id !== id));
  try {
    const s = await session();
    if (s) await s.sb.from("knox_conversations").delete().eq("id", id).eq("user_id", s.user.id);
  } catch {}
}

/** Com login: junta o que está no aparelho com a conta (a versão mais recente de cada conversa vence) e sobe o que faltar. */
export async function syncConversations(): Promise<number> {
  const s = await session();
  if (!s) return 0;
  const { data, error } = await s.sb.from("knox_conversations").select(COLS).order("updated_at", { ascending: false }).limit(MAX);
  if (error || !data) return 0;
  const cloud = new Map((data as Conversation[]).map((c) => [c.id, c]));
  const local = readLocal();
  const up = local.filter((c) => !cloud.has(c.id) || c.updated_at > cloud.get(c.id)!.updated_at);
  if (up.length) await s.sb.from("knox_conversations").upsert(up.map((c) => ({ ...c, user_id: s.user.id })));
  const merged = new Map<string, Conversation>();
  for (const c of [...data as Conversation[], ...local]) {
    const prev = merged.get(c.id);
    if (!prev || c.updated_at > prev.updated_at) merged.set(c.id, c);
  }
  writeLocal([...merged.values()]);
  return up.length;
}

export function useConversations(): Conversation[] {
  const [list, setList] = useState<Conversation[]>([]);
  useEffect(() => {
    const r = () => setList(readLocal());
    r();
    syncConversations().catch(() => {});
    window.addEventListener("br-knox", r);
    window.addEventListener("br-auth", r);
    return () => {
      window.removeEventListener("br-knox", r);
      window.removeEventListener("br-auth", r);
    };
  }, []);
  return list;
}

export function getConversation(id: string): Conversation | null {
  return readLocal().find((c) => c.id === id) || null;
}
