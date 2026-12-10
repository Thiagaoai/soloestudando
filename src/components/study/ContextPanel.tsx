import Link from "next/link";
import { ReviewBadge } from "@/components/ReviewBadge";
import { BOOK_BY_ID } from "@/lib/books";
import { BOOK_CONTEXT, episodesFor } from "@/data/context";

export function ContextPanel({ bookId, chapter }: { bookId: string; chapter: number }) {
  const book = BOOK_BY_ID[bookId];
  const c = BOOK_CONTEXT[bookId];
  const eps = episodesFor(bookId, chapter);
  return (
    <div className="space-y-4 text-sm">
      {eps.map((e) => (
        <section key={e.title} className="rounded-lg border border-gold/50 bg-hl/30 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-gold">Episódio <ReviewBadge className="ml-1" /></div>
          <h3 className="font-serif text-base font-semibold">{e.title}</h3>
          <div className="text-xs text-muted">{e.data}</div>
          <p className="mt-1 leading-relaxed">{e.texto}</p>
          {e.lugares && <p className="mt-1 text-xs text-muted">Lugares: {e.lugares.join(" · ")}</p>}
        </section>
      ))}
      {c ? <BookContextView bookId={bookId} /> : <p className="text-muted">Contexto de {book.pt} ainda não disponível.</p>}
      <Link href={`/livros/${book.slug}`} className="inline-block text-accent hover:underline">
        Introdução completa a {book.pt} →
      </Link>
    </div>
  );
}

export function BookContextView({ bookId }: { bookId: string }) {
  const c = BOOK_CONTEXT[bookId];
  if (!c) return null;
  const rows: [string, string][] = [
    ["Autor", c.autor],
    ["Data da escrita e período", c.data],
    ["Destinatários", c.destinatarios],
    ["Cenário", c.cenario],
    ["Contexto histórico e cultural", c.contexto],
    ["Propósito", c.proposito],
    ["Cristo e a leitura reformada", c.cristo],
  ];
  return (
    <div className="space-y-3 text-sm">
      <ReviewBadge />
      {rows.map(([k, v]) => (
        <section key={k}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted">{k}</h3>
          <p className="leading-relaxed">{v}</p>
        </section>
      ))}
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted">Lugares-chave</h3>
        <div className="mt-1 flex flex-wrap gap-1">
          {c.lugares.map((l) => (
            <span key={l} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs">
              {l}
            </span>
          ))}
        </div>
      </section>
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted">Fontes</h3>
        <ul className="list-disc pl-4 text-xs text-muted">
          {c.fontes.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
