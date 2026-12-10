import Link from "next/link";
import type { Metadata } from "next";
import { BOOKS } from "@/lib/books";

export const metadata: Metadata = { title: "Livros da Bíblia" };

const GROUPS: { t: string; from: number; to: number }[] = [
  { t: "Pentateuco", from: 1, to: 5 },
  { t: "Livros históricos", from: 6, to: 17 },
  { t: "Livros poéticos e sapienciais", from: 18, to: 22 },
  { t: "Profetas maiores", from: 23, to: 27 },
  { t: "Profetas menores", from: 28, to: 39 },
  { t: "Evangelhos e Atos", from: 40, to: 44 },
  { t: "Epístolas de Paulo", from: 45, to: 57 },
  { t: "Epístolas gerais", from: 58, to: 65 },
  { t: "Profecia", from: 66, to: 66 },
];

export default function Livros() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Livros da Bíblia</h1>
      <p className="mt-1 text-muted">Introdução histórica de cada livro e acesso direto aos capítulos.</p>
      {GROUPS.map((g) => (
        <section key={g.t} className="mt-6">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{g.t}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {BOOKS.filter((b) => b.n >= g.from && b.n <= g.to).map((b) => (
              <Link key={b.id} href={`/livros/${b.slug}`} className="rounded-lg border border-line bg-panel px-3 py-2 hover:border-accent">
                <div className="font-serif font-semibold">{b.pt}</div>
                <div className="text-xs text-muted">
                  {b.abbr} · {b.chapters} cap. · {b.en}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
