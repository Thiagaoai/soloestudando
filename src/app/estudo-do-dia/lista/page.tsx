import Link from "next/link";
import type { Metadata } from "next";
import { ListMark, ListSummary } from "@/components/DevotionalClient";
import { DEV_INDEX, fmtDate } from "@/lib/devocional-data";

export const metadata: Metadata = { title: "Estudos do dia", description: "Todos os estudos do dia: cerca de 20 minutos de leitura, original, contexto, tradição reformada e devocional." };

export default function Page() {
  const series = [...new Set(DEV_INDEX.map((d) => d.serie))];
  const dates = DEV_INDEX.map((d) => d.date);
  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <p className="font-serif text-sm uppercase tracking-[0.2em] text-gold">Cerca de 20 minutos por dia</p>
      <h1 className="mt-1 font-serif text-3xl font-semibold">Estudo do dia</h1>
      <p className="mt-2 text-muted">
        Cada dia: a passagem, uma palavra no original, o contexto histórico, a tradição reformada e um devocional curto. O link{" "}
        <Link href="/estudo-do-dia" className="text-accent underline">
          /estudo-do-dia
        </Link>{" "}
        sempre abre o estudo de hoje.
      </p>
      <div className="mt-5">
        <ListSummary dates={dates} />
      </div>
      {series.map((s) => (
        <section key={s} className="mt-6">
          <h2 className="mb-2 font-serif text-xl font-semibold">{s}</h2>
          <ol className="space-y-2">
            {DEV_INDEX.filter((d) => d.serie === s).map((d) => (
              <li key={d.date}>
                <Link href={`/estudo-do-dia/${d.date}`} className="flex items-center gap-3 rounded-xl border border-line bg-panel p-3 hover:border-accent">
                  <ListMark date={d.date} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted">{fmtDate(d.date)}</span>
                    <span className="block font-semibold">{d.titulo}</span>
                    <span className="block text-sm text-muted">{d.rotulo}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}
