"use client";
// Estudos de palavras por versículo (inglês, domínio público):
// - A. T. Robertson, Word Pictures in the New Testament — só vols. 1–4 (1930–1931); vols. 5–6 renovados em 1960 ficam de fora.
// - M. R. Vincent, Word Studies in the New Testament (1886–1900) — só link: não há transcrição aberta que permita importar.
import { useEffect, useState } from "react";
import { BOOK_BY_ID } from "@/lib/books";
import { TranslateButton } from "@/components/TranslateButton";

let rwpIndex: Promise<Record<string, number[]>> | null = null;
const getIndex = (): Promise<Record<string, number[]>> => (rwpIndex ??= fetch("/data/rwp/index.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Promise<Record<string, number[]>>);

export function WordStudies({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const [notes, setNotes] = useState<[number, string][] | null>(null);
  const [hasBook, setHasBook] = useState(false);
  useEffect(() => {
    let alive = true;
    setNotes(null);
    getIndex().then(async (idx) => {
      if (!alive) return;
      setHasBook(!!idx[bookId]);
      if (!idx[bookId]?.includes(chapter)) return setNotes([]);
      const d = (await fetch(`/data/rwp/${bookId}/${chapter}.json`).then((r) => r.json()).catch(() => ({ v: {} }))) as { v: Record<string, string> };
      if (!alive) return;
      const out: [number, string][] = [];
      for (let v = vStart; v <= vEnd; v++) if (d.v[String(v)]) out.push([v, d.v[String(v)]]);
      setNotes(out);
    });
    return () => {
      alive = false;
    };
  }, [bookId, chapter, vStart, vEnd]);
  if (book.testament !== "NT") return null;
  const vincent = `https://biblehub.com/commentaries/vws/${book.en.toLowerCase().replace(/\s+/g, "_")}/${chapter}.htm`;
  return (
    <section className="space-y-2 border-t border-line pt-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Estudos de palavras · em inglês</h3>
      {notes === null && <p className="text-sm text-muted">Carregando…</p>}
      {notes && notes.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted">
            <b className="text-ink">A. T. Robertson, Word Pictures in the New Testament</b> (vols. 1–4, 1930–1931, domínio público; texto do CCEL).
          </p>
          {notes.map(([v, html]) => (
            <article key={v} className="rounded-xl border border-line p-2.5">
              <h4 className="mb-1 text-xs font-semibold text-accent">
                {book.abbr} {chapter}:{v}
              </h4>
              <TranslateButton text={html.replace(/<[^>]+>/g, "")} source={`A. T. Robertson, Word Pictures — ${book.abbr} ${chapter}:${v}`} />
              <div className="prose-comm font-reading !text-[0.95rem]" dangerouslySetInnerHTML={{ __html: html }} />
            </article>
          ))}
        </div>
      )}
      {notes && notes.length === 0 && (
        <p className="text-xs text-muted">
          {hasBook
            ? `Robertson não comenta ${book.abbr} ${chapter}:${vStart}${vEnd !== vStart ? `-${vEnd}` : ""}.`
            : "Robertson (Word Pictures) não está disponível para este livro: os vols. 5–6 (João, Hebreus, epístolas gerais e Apocalipse) ainda têm direitos nos EUA, e Colossenses, 1–2 Timóteo e Filemom não estão no CCEL."}
        </p>
      )}
      <a href={vincent} target="_blank" rel="noreferrer" className="inline-block text-sm text-accent hover:underline">
        M. R. Vincent, Word Studies (1886–1900) sobre {book.abbr} {chapter} ↗
      </a>
    </section>
  );
}
