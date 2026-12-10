"use client";
// Notas pessoais por passagem. Usa Supabase quando configurado (NEXT_PUBLIC_SUPABASE_URL e
// NEXT_PUBLIC_SUPABASE_ANON_KEY) e o usuário está logado; caso contrário, localStorage.
import type { SupabaseClient } from "@supabase/supabase-js";

export type Note = {
  id: string;
  ref: string; // "Jhn.3" ou "Jhn.3.16-18"
  book: string;
  chapter: number;
  v_start: number | null;
  v_end: number | null;
  text: string;
  updated_at: string;
};

const LS_KEY = "br-notes";
const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabaseConfigured = Boolean(SUPA_URL && SUPA_KEY);

let client: SupabaseClient | null = null;
export async function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseConfigured) return null;
  if (!client) {
    const { createClient } = await import("@supabase/supabase-js");
    client = createClient(SUPA_URL!, SUPA_KEY!);
  }
  return client;
}

async function currentUser() {
  const sb = await getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ? { sb, user: data.user } : null;
}

function readLocal(): Note[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  } catch {
    return [];
  }
}
function writeLocal(notes: Note[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(notes));
  window.dispatchEvent(new Event("br-notes"));
}

export function refKey(book: string, chapter: number, vStart?: number | null, vEnd?: number | null) {
  if (!vStart) return `${book}.${chapter}`;
  return `${book}.${chapter}.${vStart}${vEnd && vEnd !== vStart ? `-${vEnd}` : ""}`;
}

export async function storageMode(): Promise<"supabase" | "local"> {
  return (await currentUser()) ? "supabase" : "local";
}

export async function listNotes(filter?: { book?: string; chapter?: number }): Promise<Note[]> {
  const u = await currentUser();
  if (u) {
    let q = u.sb.from("notes").select("*").order("updated_at", { ascending: false });
    if (filter?.book) q = q.eq("book", filter.book);
    if (filter?.chapter) q = q.eq("chapter", filter.chapter);
    const { data, error } = await q;
    if (!error && data) return data as Note[];
  }
  return readLocal()
    .filter((n) => (!filter?.book || n.book === filter.book) && (!filter?.chapter || n.chapter === filter.chapter))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function saveNote(n: Omit<Note, "id" | "updated_at"> & { id?: string }): Promise<Note> {
  const note: Note = { ...n, id: n.id || crypto.randomUUID(), updated_at: new Date().toISOString() };
  const u = await currentUser();
  if (u) {
    const { data, error } = await u.sb.from("notes").upsert({ ...note, user_id: u.user.id }).select().single();
    if (!error && data) return data as Note;
  }
  const all = readLocal().filter((x) => x.id !== note.id);
  all.push(note);
  writeLocal(all);
  return note;
}

export async function deleteNote(id: string) {
  const u = await currentUser();
  if (u) await u.sb.from("notes").delete().eq("id", id);
  writeLocal(readLocal().filter((x) => x.id !== id));
}

/** Envia as notas locais para o Supabase (após login). */
export async function syncLocalToCloud(): Promise<number> {
  const u = await currentUser();
  if (!u) return 0;
  const local = readLocal();
  if (!local.length) return 0;
  const { error } = await u.sb.from("notes").upsert(local.map((n) => ({ ...n, user_id: u.user.id })));
  return error ? 0 : local.length;
}
