"use client";
// Chamada do Estudo do dia: o de hoje (fuso de Nova York) ou, se a data ainda não chegou, o próximo; depois da série, o último.
import Link from "next/link";
import { useEffect, useState } from "react";
import { todayNY } from "@/lib/devocional";
import { shortDate } from "@/lib/devocional-data";
import type { DevResumo } from "@/lib/devocional-resumo";

export function pickStudy(list: DevResumo[], today: string | null): { item: DevResumo; kind: "hoje" | "proximo" | "ultimo" } {
  if (!today) return { item: list[0], kind: "proximo" };
  const hoje = list.find((x) => x.date === today);
  if (hoje) return { item: hoje, kind: "hoje" };
  const prox = list.find((x) => x.date > today);
  if (prox) return { item: prox, kind: "proximo" };
  return { item: list[list.length - 1], kind: "ultimo" };
}

export function useToday() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => setT(todayNY()), []);
  return t;
}

export function TodayStudy({ list }: { list: DevResumo[] }) {
  const today = useToday();
  const { item, kind } = pickStudy(list, today);
  const kicker = kind === "hoje" ? "Estudo de hoje" : kind === "proximo" ? "Próximo estudo" : "Último estudo";
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">
        {kicker} <span className="font-normal normal-case tracking-normal text-muted">· {shortDate(item.date)}</span>
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{item.titulo}</h1>
      {item.foco && (
        <blockquote className="mt-5 max-w-xl border-l-2 border-accent pl-4 font-reading text-[0.98rem] leading-relaxed sm:text-lg">
          {item.foco.texto}
          <footer className="mt-2 font-sans text-sm not-italic text-muted">{item.foco.ref} · Bíblia Livre</footer>
        </blockquote>
      )}
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link
          href={`/estudo-do-dia/${item.date}`}
          className="rounded-md bg-accent px-6 py-3 text-base font-semibold text-bg outline-offset-4 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Começar o estudo →
        </Link>
        <span className="text-sm text-muted">
          {item.rotulo} · {item.minutos} min
        </span>
      </div>
    </div>
  );
}
