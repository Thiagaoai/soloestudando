// Notas, destaques e progresso dos planos: guardados no aparelho (AsyncStorage) e, com login,
// nas mesmas tabelas do site (notes, highlights, plan_progress), com a mesma lógica de src/lib/{notes,highlights,plans}.ts.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { currentUser, supabase } from "./supabase";

// ---------------------------------------------------------------- eventos simples entre telas
type Ev = "notes" | "highlights" | "plans";
const listeners: Record<Ev, Set<() => void>> = { notes: new Set(), highlights: new Set(), plans: new Set() };
export const emit = (e: Ev) => listeners[e].forEach((l) => l());
export function useStoreEvent(e: Ev, cb: () => void) {
  useEffect(() => {
    listeners[e].add(cb);
    return () => {
      listeners[e].delete(cb);
    };
  }, [e, cb]);
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const s = await AsyncStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
}

// ---------------------------------------------------------------- notas
export type Note = { id: string; ref: string; book: string; chapter: number; v_start: number | null; v_end: number | null; text: string; updated_at: string };
const NOTES = "br-notes";

export function refKey(book: string, chapter: number, vStart?: number | null, vEnd?: number | null) {
  if (!vStart) return `${book}.${chapter}`;
  return `${book}.${chapter}.${vStart}${vEnd && vEnd !== vStart ? `-${vEnd}` : ""}`;
}

const uuid = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });

export async function listNotes(filter?: { book?: string; chapter?: number }): Promise<Note[]> {
  const u = await currentUser();
  if (u) {
    let q = supabase.from("notes").select("*").order("updated_at", { ascending: false });
    if (filter?.book) q = q.eq("book", filter.book);
    if (filter?.chapter) q = q.eq("chapter", filter.chapter);
    const { data, error } = await q;
    if (!error && data) return data as Note[];
  }
  return (await readJson<Note[]>(NOTES, []))
    .filter((n) => (!filter?.book || n.book === filter.book) && (!filter?.chapter || n.chapter === filter.chapter))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function saveNote(n: Omit<Note, "id" | "updated_at"> & { id?: string }): Promise<Note> {
  const note: Note = { ...n, id: n.id || uuid(), updated_at: new Date().toISOString() };
  const u = await currentUser();
  if (u) {
    const { data, error } = await supabase.from("notes").upsert({ ...note, user_id: u.id }).select().single();
    if (!error && data) {
      emit("notes");
      return data as Note;
    }
  }
  const all = (await readJson<Note[]>(NOTES, [])).filter((x) => x.id !== note.id);
  all.push(note);
  await AsyncStorage.setItem(NOTES, JSON.stringify(all));
  emit("notes");
  return note;
}

export async function deleteNote(id: string) {
  const u = await currentUser();
  if (u) await supabase.from("notes").delete().eq("id", id);
  await AsyncStorage.setItem(NOTES, JSON.stringify((await readJson<Note[]>(NOTES, [])).filter((x) => x.id !== id)));
  emit("notes");
}

// ---------------------------------------------------------------- destaques
const HL = "br-highlights";
type HlStore = Record<string, string>; // "Jhn.3.16" -> cor
let hlCache: HlStore | null = null;
export async function loadHighlights(): Promise<HlStore> {
  if (!hlCache) hlCache = await readJson<HlStore>(HL, {});
  return hlCache;
}
export function useHighlights(): HlStore {
  const [s, set] = useState<HlStore>(hlCache || {});
  useEffect(() => {
    let alive = true;
    const r = () => loadHighlights().then((x) => alive && set({ ...x }));
    r();
    listeners.highlights.add(r);
    return () => {
      alive = false;
      listeners.highlights.delete(r);
    };
  }, []);
  return s;
}
export async function setHighlight(book: string, chapter: number, vs: number[], color: string | null) {
  const s = { ...(await loadHighlights()) };
  for (const v of vs) {
    const k = `${book}.${chapter}.${v}`;
    if (color) s[k] = color;
    else delete s[k];
  }
  hlCache = s;
  await AsyncStorage.setItem(HL, JSON.stringify(s));
  emit("highlights");
  try {
    const u = await currentUser();
    if (!u) return;
    const refs = vs.map((v) => `${book}.${chapter}.${v}`);
    if (color) await supabase.from("highlights").upsert(refs.map((ref) => ({ user_id: u.id, ref, color })));
    else await supabase.from("highlights").delete().in("ref", refs).eq("user_id", u.id);
  } catch {}
}

// ---------------------------------------------------------------- planos (inclui "estudo-do-dia")
export type Progress = { start: string; done: number[]; u?: string };
const PLAN = (id: string) => `br-plan-${id}`;
const PREFIX = "br-plan-";

export const loadPlan = (id: string) => readJson<Progress | null>(PLAN(id), null);
async function writePlanLocal(id: string, p: Progress | null) {
  if (p) await AsyncStorage.setItem(PLAN(id), JSON.stringify(p));
  else await AsyncStorage.removeItem(PLAN(id));
}
async function localPlans(): Promise<Record<string, Progress>> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  const out: Record<string, Progress> = {};
  for (const [k, v] of await AsyncStorage.multiGet(keys)) if (v) out[k.slice(PREFIX.length)] = JSON.parse(v);
  return out;
}
export async function allPlans() {
  return localPlans();
}
export async function savePlan(id: string, p: Progress | null) {
  const v = p ? { ...p, u: new Date().toISOString() } : null;
  await writePlanLocal(id, v);
  emit("plans");
  try {
    const u = await currentUser();
    if (!u) return;
    if (v) await supabase.from("plan_progress").upsert({ user_id: u.id, plan_id: id, start: v.start, done: v.done, updated_at: v.u });
    else await supabase.from("plan_progress").delete().eq("user_id", u.id).eq("plan_id", id);
  } catch {}
}

// ---------------------------------------------------------------- sincronização (igual a src/lib/sync.ts do site)
export async function syncAfterLogin() {
  const u = await currentUser();
  if (!u) return;
  const notes = await readJson<Note[]>(NOTES, []);
  if (notes.length) await supabase.from("notes").upsert(notes.map((n) => ({ ...n, user_id: u.id })));
  const hl = Object.entries(await loadHighlights()).map(([ref, color]) => ({ user_id: u.id, ref, color }));
  if (hl.length) await supabase.from("highlights").upsert(hl);
  const { data } = await supabase.from("plan_progress").select("plan_id,updated_at");
  const cloud = new Map((data || []).map((r: { plan_id: string; updated_at: string }) => [r.plan_id, r.updated_at]));
  const rows = Object.entries(await localPlans())
    .filter(([id, p]) => !cloud.has(id) || (p.u && p.u > cloud.get(id)!))
    .map(([id, p]) => ({ user_id: u.id, plan_id: id, start: p.start, done: p.done, updated_at: p.u || new Date().toISOString() }));
  if (rows.length) await supabase.from("plan_progress").upsert(rows);
  await syncOnLoad();
  emit("notes");
}

/** Com login, a nuvem é a referência para destaques e planos (como no site). */
export async function syncOnLoad() {
  const u = await currentUser();
  if (!u) return;
  const { data: h } = await supabase.from("highlights").select("ref,color");
  if (h) {
    const s: HlStore = {};
    for (const r of h as { ref: string; color: string }[]) s[r.ref] = r.color;
    hlCache = s;
    await AsyncStorage.setItem(HL, JSON.stringify(s));
    emit("highlights");
  }
  const { data: p } = await supabase.from("plan_progress").select("plan_id,start,done,updated_at");
  if (p) {
    const ids = new Set<string>();
    for (const r of p as { plan_id: string; start: string; done: number[]; updated_at: string }[]) {
      ids.add(r.plan_id);
      await writePlanLocal(r.plan_id, { start: r.start, done: r.done || [], u: r.updated_at });
    }
    for (const id of Object.keys(await localPlans())) if (!ids.has(id)) await writePlanLocal(id, null);
    emit("plans");
  }
}

/** Limpa apenas as cópias locais do estudo quando a pessoa confirma a exclusão da conta. */
export async function clearStudyData() {
  const planKeys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(PREFIX));
  await AsyncStorage.multiRemove([NOTES, HL, ...planKeys]);
  hlCache = null;
  emit("notes");
  emit("highlights");
  emit("plans");
}
