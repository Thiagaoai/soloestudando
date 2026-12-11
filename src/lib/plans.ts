"use client";
// Progresso dos planos de leitura: localStorage e, com login, a tabela plan_progress do Supabase.
import { getSupabase } from "./notes";

export type Progress = { start: string; done: number[]; u?: string };
const KEY = (id: string) => `br-plan-${id}`;
const PREFIX = "br-plan-";

export function loadPlan(id: string): Progress | null {
  try {
    return JSON.parse(localStorage.getItem(KEY(id)) || "null");
  } catch {
    return null;
  }
}
function writeLocal(id: string, p: Progress | null) {
  if (p) localStorage.setItem(KEY(id), JSON.stringify(p));
  else localStorage.removeItem(KEY(id));
}
function localPlans(): Record<string, Progress> {
  const out: Record<string, Progress> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(PREFIX)) {
      const p = loadPlan(k.slice(PREFIX.length));
      if (p) out[k.slice(PREFIX.length)] = p;
    }
  }
  return out;
}
async function session() {
  const sb = await getSupabase();
  const user = sb && (await sb.auth.getUser()).data.user;
  return sb && user ? { sb, user } : null;
}

export async function savePlan(id: string, p: Progress | null) {
  const v = p ? { ...p, u: new Date().toISOString() } : null;
  writeLocal(id, v);
  try {
    const s = await session();
    if (!s) return;
    if (v) await s.sb.from("plan_progress").upsert({ user_id: s.user.id, plan_id: id, start: v.start, done: v.done, updated_at: v.u });
    else await s.sb.from("plan_progress").delete().eq("user_id", s.user.id).eq("plan_id", id);
  } catch {}
}

/** Ao entrar: envia os planos locais que não existem na nuvem ou são mais recentes. */
export async function pushLocalPlans(): Promise<number> {
  const s = await session();
  if (!s) return 0;
  const { data } = await s.sb.from("plan_progress").select("plan_id,updated_at");
  const cloud = new Map((data || []).map((r: { plan_id: string; updated_at: string }) => [r.plan_id, r.updated_at]));
  const rows = Object.entries(localPlans())
    .filter(([id, p]) => !cloud.has(id) || (p.u && p.u > cloud.get(id)!))
    .map(([id, p]) => ({ user_id: s.user.id, plan_id: id, start: p.start, done: p.done, updated_at: p.u || new Date().toISOString() }));
  if (rows.length) await s.sb.from("plan_progress").upsert(rows);
  return rows.length;
}

/** Com login, a nuvem é a referência: substitui o progresso local pelo da conta. */
export async function pullPlans(): Promise<number> {
  const s = await session();
  if (!s) return 0;
  const { data, error } = await s.sb.from("plan_progress").select("plan_id,start,done,updated_at");
  if (error || !data) return 0;
  const ids = new Set<string>();
  for (const r of data as { plan_id: string; start: string; done: number[]; updated_at: string }[]) {
    ids.add(r.plan_id);
    writeLocal(r.plan_id, { start: r.start, done: r.done || [], u: r.updated_at });
  }
  for (const id of Object.keys(localPlans())) if (!ids.has(id)) writeLocal(id, null);
  window.dispatchEvent(new Event("br-plans"));
  return data.length;
}
