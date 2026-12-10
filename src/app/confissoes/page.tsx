import Link from "next/link";
import type { Metadata } from "next";
import { readConfDocs } from "@/lib/server-data";
import { ConfSearch } from "@/components/ConfSearch";

export const metadata: Metadata = { title: "Confissões e catecismos" };

const ORDER = ["Presbiteriana", "Reformada continental", "Batista reformada", "Congregacional", "Anglicana reformada", "Credos ecumênicos"];

export default function Confissoes() {
  const docs = readConfDocs();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Confissões e catecismos</h1>
      <p className="mt-1 max-w-3xl text-muted">
        Os padrões doutrinários da Reforma e dos credos antigos, com seus textos-prova ligados a cada versículo. Ao estudar uma passagem, a aba
        “Confissões” mostra todos os documentos que a citam. Textos em inglês, domínio público.
      </p>
      <ConfSearch />
      {ORDER.map((t) => (
        <section key={t} className="mt-6">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{t}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {docs
              .filter((d) => d.tradition === t)
              .sort((a, b) => a.year - b.year)
              .map((d) => (
                <Link key={d.id} href={`/confissoes/${d.id}`} className="rounded-lg border border-line bg-panel p-3 hover:border-accent">
                  <div className="font-serif font-semibold">{d.title}</div>
                  <div className="text-xs text-muted">
                    {d.year} · {d.abbr} · {d.n} {d.format === "Catechism" ? "perguntas" : "seções"} · <i>{d.en}</i>
                  </div>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
