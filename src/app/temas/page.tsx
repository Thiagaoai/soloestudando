import Link from "next/link";
import { ReviewBadge } from "@/components/ReviewBadge";
import type { Metadata } from "next";
import { TOPICS } from "@/data/topics";

export const metadata: Metadata = { title: "Temas da teologia reformada" };

export default function Temas() {
  const grupos = [...new Set(TOPICS.map((t) => t.grupo))];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Temas da teologia reformada</h1>
      <ReviewBadge className="mt-1" />
      <p className="mt-1 max-w-3xl text-muted">
        Doutrinas da graça, teologia do pacto e os grandes loci da fé, cada um com as passagens-chave (que abrem no estudo), as confissões que o
        definem e leituras da biblioteca.
      </p>
      {grupos.map((g) => (
        <section key={g} className="mt-6">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{g}</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {TOPICS.filter((t) => t.grupo === g).map((t) => (
              <Link key={t.id} href={`/temas/${t.id}`} className="rounded-lg border border-line bg-panel p-3 hover:border-accent">
                <div className="font-serif font-semibold">{t.titulo}</div>
                <p className="mt-1 line-clamp-3 text-xs text-muted">{t.resumo}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
