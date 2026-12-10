"use client";
import { useEffect, useState } from "react";
import { BOOK_BY_ID } from "@/lib/books";
import { getCommentary, type CommentaryChapter } from "@/lib/data";
import { COMMENTARIES } from "@/data/commentaries";
import { paragraphs } from "@/lib/html";

export function CommentaryPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const available = COMMENTARIES.filter((c) => c.scope === "ambos" || c.scope === book.testament);
  const [sel, setSel] = useState(available[0].id);
  const [data, setData] = useState<CommentaryChapter | null | undefined>(undefined);
  const meta = COMMENTARIES.find((c) => c.id === sel)!;

  useEffect(() => {
    let alive = true;
    setData(undefined);
    getCommentary(sel, bookId, chapter).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [sel, bookId, chapter]);

  // seções que cobrem o intervalo em foco
  const entries = (data?.content || []).filter((e) => e.type === "verse");
  const picked = entries.filter((e, i) => {
    const start = e.number;
    const end = (entries[i + 1]?.number ?? 999) - 1;
    return start <= vEnd && end >= vStart;
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {available.map((c) => (
          <button
            key={c.id}
            onClick={() => setSel(c.id)}
            className={`rounded-full border px-2.5 py-0.5 text-xs ${sel === c.id ? "border-accent bg-accent text-bg" : "border-line text-muted hover:bg-accent-soft"}`}
          >
            {c.author.split(" (")[0].replace("C. F. Keil", "Keil").replace(" e F. Delitzsch", "-Delitzsch").replace("Exilados ingleses em Genebra", "Genebra").replace(/R\. Jamieson.*/, "JFB")}
          </button>
        ))}
      </div>
      <div className="text-xs text-muted">
        <b className="text-ink">{meta.name}</b> — {meta.author}, {meta.years}. {meta.tradition}.{" "}
        <span className="italic">Texto em inglês (domínio público).</span>{" "}
        <a className="underline" href={meta.link(book.usfm, book.osis, book.en, chapter)} target="_blank" rel="noreferrer">
          abrir fonte externa ↗
        </a>
      </div>
      {data === undefined && <p className="text-sm text-muted">Carregando comentário…</p>}
      {data === null && (
        <p className="text-sm text-muted">
          {meta.author.split(" (")[0]} não deixou comentário sobre {book.pt} {chapter}. {meta.note}
        </p>
      )}
      {data && data.introduction && vStart <= 1 && (
        <details className="rounded border border-line p-2 text-sm">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted">Introdução ao capítulo</summary>
          <div className="prose-comm font-reading !text-[0.95rem]" dangerouslySetInnerHTML={{ __html: paragraphs(data.introduction) }} />
        </details>
      )}
      {data && picked.length === 0 && <p className="text-sm text-muted">Sem comentário para estes versículos.</p>}
      {data &&
        picked.map((e) => {
          let text = e.content.map((c) => (typeof c === "string" ? c : c.text || "")).join("\n");
          // a fonte perdeu a ligadura “æ” do latim de Calvino (ex.: “pr?finivit”)
          if (sel === "john-calvin") text = text.replace(/([A-Za-z])\?([a-z])/g, "$1æ$2");
          return (
            <article key={e.number} className="border-t border-line pt-2">
              <h4 className="mb-1 text-xs font-semibold text-accent">
                {book.abbr} {chapter}:{e.number}
              </h4>
              <div className="prose-comm font-reading !text-[0.95rem] !leading-relaxed" dangerouslySetInnerHTML={{ __html: paragraphs(text) }} />
            </article>
          );
        })}
    </div>
  );
}
