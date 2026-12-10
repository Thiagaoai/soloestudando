import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BOOKS, BOOK_BY_SLUG } from "@/lib/books";
import { BookContextView } from "@/components/study/ContextPanel";
import { EPISODES } from "@/data/context";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = BOOK_BY_SLUG[slug];
  return b ? { title: `${b.pt} — introdução` } : {};
}

export default async function LivroPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = BOOK_BY_SLUG[slug];
  if (!book) notFound();
  const eps = EPISODES.filter((e) => e.book === book.id);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <p className="text-sm text-muted">
        <Link href="/livros" className="hover:underline">
          Livros
        </Link>{" "}
        · {book.testament === "AT" ? "Antigo Testamento" : "Novo Testamento"}
      </p>
      <h1 className="font-serif text-4xl font-semibold">{book.pt}</h1>
      <p className="text-muted">
        {book.en} · {book.chapters} capítulos · {book.verses.reduce((a, b) => a + b, 0).toLocaleString("pt-BR")} versículos
      </p>
      <section className="mt-6">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">Capítulos</h2>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: book.chapters }, (_, i) => (
            <Link
              key={i}
              href={`/estudo/${book.slug}/${i + 1}`}
              className="grid h-9 w-9 place-items-center rounded border border-line bg-panel text-sm hover:border-accent hover:text-accent"
            >
              {i + 1}
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8 rounded-xl border border-line bg-panel p-5">
        <h2 className="mb-3 font-serif text-xl font-semibold">Introdução histórica</h2>
        <BookContextView bookId={book.id} />
      </section>
      {eps.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-serif text-xl font-semibold">Episódios notáveis</h2>
          <div className="space-y-3">
            {eps.map((e) => (
              <Link
                key={e.title}
                href={`/estudo/${book.slug}/${e.from}`}
                className="block rounded-lg border border-line bg-panel p-3 hover:border-accent"
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-serif font-semibold">{e.title}</span>
                  <span className="text-xs text-muted">
                    {book.abbr} {e.from}
                    {e.to !== e.from ? `–${e.to}` : ""} · {e.data}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{e.texto}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
