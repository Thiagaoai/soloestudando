"use client";
// Topo da agenda: a passagem e a entrada para a leitura (hoje ou o próximo estudo) vêm antes dos indicadores.
import Link from "next/link";
import { fmtDate } from "@/lib/devocional-data";
import type { DevResumo } from "@/lib/devocional-resumo";
import { pickStudy, useToday } from "./TodayStudy";

export function AgendaFeature({ list }: { list: DevResumo[] }) {
  const today = useToday();
  const { item, kind } = pickStudy(list, today);
  return (
    <section aria-label="Estudo em destaque" className="border-y border-line py-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">
        {kind === "hoje" ? "Hoje" : kind === "proximo" ? "Próximo estudo" : "Último estudo"}
        <span className="font-normal normal-case tracking-normal text-muted"> · {fmtDate(item.date)}</span>
      </p>
      <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight tracking-tight">{item.titulo}</h2>
      <p className="mt-1 text-muted">
        {item.rotulo} · {item.minutos} min
      </p>
      {item.foco && <p className="mt-3 border-l-2 border-accent pl-3 font-reading text-[1.05rem] leading-relaxed">{item.foco.texto}</p>}
      <Link href={`/estudo-do-dia/${item.date}`} className="mt-5 inline-block rounded-md bg-accent px-5 py-2.5 font-semibold text-bg hover:opacity-95">
        Ler o estudo →
      </Link>
    </section>
  );
}
