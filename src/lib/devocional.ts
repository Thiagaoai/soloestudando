"use client";
// "Estudo do dia": marcação de concluído por dia e sequência de dias.
// Guarda no mesmo esquema dos planos de leitura (localStorage "br-plan-estudo-do-dia" e, com login, a tabela
// plan_progress do Supabase com plan_id = "estudo-do-dia"), então sincroniza junto com notas, destaques e planos.
import { useEffect, useState } from "react";
import { loadPlan, savePlan } from "./plans";

export const PLAN_ID = "estudo-do-dia";
export const TZ = "America/New_York";

/** "2026-12-11" -> 20261211 (o campo done de plan_progress é int[]) */
export const dayNum = (d: string) => parseInt(d.replace(/-/g, ""), 10);
export const numDay = (n: number) => `${String(n).slice(0, 4)}-${String(n).slice(4, 6)}-${String(n).slice(6, 8)}`;

/** data de hoje no fuso de Nova York (AAAA-MM-DD) */
export function todayNY(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function loadDone(): number[] {
  try {
    return loadPlan(PLAN_ID)?.done || [];
  } catch {
    return [];
  }
}

export async function setDone(date: string, on: boolean) {
  const cur = loadPlan(PLAN_ID);
  const n = dayNum(date);
  const set = new Set(cur?.done || []);
  if (on) set.add(n);
  else set.delete(n);
  const done = [...set].sort((a, b) => a - b);
  const start = cur?.start || date;
  const p = done.length || cur ? { start, done } : null;
  // grava localmente na hora (savePlan escreve no localStorage antes de ir à nuvem)
  const pending = savePlan(PLAN_ID, p);
  window.dispatchEvent(new Event("br-plans"));
  await pending;
}

export function useDone(): number[] {
  const [done, setDoneState] = useState<number[]>([]);
  useEffect(() => {
    const r = () => setDoneState(loadDone());
    r();
    window.addEventListener("br-plans", r);
    window.addEventListener("storage", r);
    return () => {
      window.removeEventListener("br-plans", r);
      window.removeEventListener("storage", r);
    };
  }, []);
  return done;
}

/**
 * Sequência: quantos estudos seguidos (pelas datas que têm estudo) foram concluídos, contando de hoje para trás.
 * Se hoje ainda não foi feito, a sequência de ontem continua valendo (não zera de manhã).
 */
export function streak(done: number[], dates: string[], today: string) {
  const set = new Set(done);
  const past = dates.filter((d) => d <= today).sort().reverse();
  let i = 0;
  if (past[0] === today && !set.has(dayNum(today))) i = 1;
  let n = 0;
  for (; i < past.length; i++) {
    if (set.has(dayNum(past[i]))) n++;
    else break;
  }
  return n;
}
