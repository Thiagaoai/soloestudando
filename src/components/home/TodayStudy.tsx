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
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-accent">{kicker}</span>
        <time dateTime={item.date} className="text-muted">{shortDate(item.date)}</time>
      </p>
      <h1 className="mt-3 text-balance font-sans text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">{item.rotulo}</h1>
      {item.foco && (
        <figure className="mt-6 max-w-[37rem] sm:mt-8">
          <blockquote className="font-[family-name:var(--font-reading)] text-[1.2rem] leading-relaxed sm:text-2xl sm:leading-relaxed">
            {item.foco.texto}
          </blockquote>
          <figcaption className="mt-2 text-sm text-muted">{item.foco.ref} · Bíblia Livre</figcaption>
        </figure>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-10">
        <Link
          href={`/estudo-do-dia/${item.date}`}
          className="inline-flex min-h-11 items-center gap-3 rounded-lg bg-accent px-5 py-2.5 text-[15px] font-semibold text-bg outline-offset-4 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-accent"
        >
          Começar o estudo <span aria-hidden="true">→</span>
        </Link>
        <span className="text-sm text-muted">
          {item.titulo} · {item.minutos} min
        </span>
      </div>
    </div>
  );
}
