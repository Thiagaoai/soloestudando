import Link from "next/link";
import type { Metadata } from "next";
import { ListMark, ListSummary } from "@/components/DevotionalClient";
import { AgendaFeature } from "@/components/home/AgendaFeature";
import { DEV_INDEX, fmtDate } from "@/lib/devocional-data";
import { devResumos } from "@/lib/devocional-resumo";

export const metadata: Metadata = { title: "Estudos do dia", description: "Todos os estudos do dia: cerca de 20 minutos de leitura, original, contexto, tradição reformada e devocional." };

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export default function Page() {
  const dates = DEV_INDEX.map((d) => d.date);
  // agrupa por mês (AAAA-MM)
  const months = [...new Set(DEV_INDEX.map((d) => d.date.slice(0, 7)))];
  return (
    <main className="mx-auto max-w-2xl px-5 py-8 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Estudo do dia</h1>
      <p className="mt-2 text-muted">Cerca de 20 minutos por dia: a passagem, uma palavra no original, o contexto, a tradição reformada, um devocional e uma música.</p>
      <div className="mt-6">
        <AgendaFeature list={devResumos()} />
      </div>
      <div className="mt-6">
        <ListSummary dates={dates} />
      </div>
      {months.map((ym) => {
        const [y, m] = ym.split("-").map(Number);
        const items = DEV_INDEX.filter((d) => d.date.startsWith(ym));
        const series = [...new Set(items.map((d) => d.serie))];
        return (
          <section key={ym} className="mt-10" aria-labelledby={`mes-${ym}`}>
            <h2 id={`mes-${ym}`} className="font-serif text-2xl font-semibold capitalize tracking-tight">
              {MESES[m - 1]} de {y}
            </h2>
            <p className="text-sm text-muted">{series.join(" · ")}</p>
            <ol className="mt-3 divide-y divide-line border-y border-line">
              {items.map((d) => {
                const [, , day] = d.date.split("-").map(Number);
                const wd = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
                return (
                  <li key={d.date}>
                    <Link href={`/estudo-do-dia/${d.date}`} className="flex items-center gap-4 py-3 hover:text-accent">
                      <span className="w-11 shrink-0 text-center leading-tight" aria-hidden>
                        <span className="block text-[11px] uppercase tracking-wide text-muted">{DIAS[wd]}</span>
                        <span className="block font-serif text-xl font-semibold">{day}</span>
                      </span>
                      <span className="sr-only">{fmtDate(d.date)}:</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{d.titulo}</span>
                        <span className="block text-sm text-muted">{d.rotulo}</span>
                      </span>
                      <ListMark date={d.date} />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <p className="mt-10 text-sm text-muted">
        <Link href="/" className="text-accent hover:underline">
          ← Início
        </Link>
      </p>
    </main>
  );
}
