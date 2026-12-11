// Estudo do dia: os mesmos JSON do site (public/data/devocional/*.json) e a mesma marcação de concluído
// (plan_progress com plan_id = "estudo-do-dia", campo done = [AAAAMMDD, ...]).
import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "./api";
import { emit, loadPlan, savePlan, useStoreEvent } from "./store";

export type DevIndexItem = { date: string; titulo: string; ref: string; rotulo: string; serie: string };
type Link = { ref: string; rotulo: string; href: string | null; texto: string };
export type Devocional = {
  date: string;
  serie: string;
  titulo: string;
  tema: string;
  minutos: number;
  leitura: {
    minutos: number; ref: string; rotulo: string; href: string; capitulo: string; foco: number; texto: [number, string][]; fontes: string[];
    segunda?: { ref: string; rotulo: string; href: string; texto: [number, string][] } | null;
  };
  ligacao?: { titulo: string; frase: string; de: Link; para: Link; votos: number; fonte: string } | null;
  palavra: {
    minutos: number; ref: string; rotulo: string; lingua: "hebraico" | "grego"; forma: string; transliteracaoForma: string; glosaInterlinear: string;
    lema: string; transliteracao: string; strong: string; strongDef: string | null; strongKjv: string | null; derivacao: string | null;
    bdb: string | null; abbottSmith: string | null; glosa: string; ocorrencias: number;
    morfologia: { codigo: string; resumo: string; partes: string[] }; sentido: string; outras: Link[]; href: string; fontes: string[];
  };
  contexto: {
    minutos: number; itens: { rotulo: string; texto: string; fonte: string }[];
    epoca: { nome: string; resumo: string; ano: number } | null; lugares: string[]; href: string; fontes: string[];
  };
  tradicao: {
    minutos: number;
    comentarios: { autor: string; obra: string; ref: string; rotulo: string; original: string; pt: string; href: string; fonte: string }[];
    confissoes: { documento: string; sigla: string; ano: number; secao: string; pergunta: string | null; original: string; pt: string; href: string; fonte: string }[];
    fontes: string[];
    aviso: string;
  };
  devocional: { minutos: number; selo: string; aplicacao: string; perguntas: string[]; oracao: string; apoio: string[] };
  referencias: { itens: (Link & { votos: number })[]; fonte: string } | null;
  musica: { titulo: string; artista: string; ano: number; album?: string; lingua: string; url: string; plataforma: string; tema: string } | null;
};

export const getDevIndex = () => fetchJson<DevIndexItem[]>("/data/devocional/index.json");
export const getDevocional = (date: string) => fetchJson<Devocional>(`/data/devocional/${date}.json`);

export const PLAN_ID = "estudo-do-dia";
export const TZ = "America/New_York";
export const dayNum = (d: string) => parseInt(d.replace(/-/g, ""), 10);

/** data de hoje no fuso de Nova York, como no site */
export function todayNY(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** estudo de hoje; sem estudo para hoje, o próximo (ou o último publicado) */
export function pickDate(index: DevIndexItem[], today = todayNY()) {
  if (index.some((d) => d.date === today)) return today;
  const next = index.find((d) => d.date > today);
  return next ? next.date : index[index.length - 1]?.date;
}

export function useDone() {
  const [done, set] = useState<number[]>([]);
  const r = useCallback(() => {
    loadPlan(PLAN_ID).then((p) => set(p?.done || []));
  }, []);
  useEffect(r, [r]);
  useStoreEvent("plans", r);
  return done;
}

export async function setDone(date: string, on: boolean) {
  const cur = await loadPlan(PLAN_ID);
  const s = new Set(cur?.done || []);
  if (on) s.add(dayNum(date));
  else s.delete(dayNum(date));
  const done = [...s].sort((a, b) => a - b);
  await savePlan(PLAN_ID, done.length || cur ? { start: cur?.start || date, done } : null);
  emit("plans");
}

/** sequência de estudos concluídos, contando de hoje para trás (igual ao site) */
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

const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export function fmtDate(d: string, withWeekday = true) {
  const [y, m, day] = d.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${withWeekday ? `${DIAS[wd]}, ` : ""}${day} de ${MESES[m - 1]} de ${y}`;
}
export function fmtShort(d: string) {
  const [, m, day] = d.split("-").map(Number);
  return `${day} ${MESES[m - 1].slice(0, 3)}`;
}
