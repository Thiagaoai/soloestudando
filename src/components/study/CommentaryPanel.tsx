"use client";
import { useEffect, useState } from "react";
import { TranslateButton } from "@/components/TranslateButton";
import { BOOK_BY_ID } from "@/lib/books";
import { getCommentary, getTod, type CommentaryChapter, type TodPsalm } from "@/lib/data";
import { COMMENTARIES, SCAN_COMMENTARIES } from "@/data/commentaries";
import { WordStudies } from "./WordStudies";
import { miniMarkdown, paragraphs } from "@/lib/html";

function TodView({ tod, vStart, vEnd, abbr }: { tod: TodPsalm; vStart: number; vEnd: number; abbr: string }) {
  const verses = Object.keys(tod.exp).map(Number).filter((v) => v >= vStart && v <= vEnd).sort((a, b) => a - b);
  const whole = tod.notes["0"] || [];
  return (
    <div className="space-y-3">
      {vStart <= 1 && tod.intro && (
        <details className="rounded border border-line p-2 text-sm" open>
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted">Introdução ao salmo</summary>
          <div className="prose-comm font-reading !text-[0.95rem]" dangerouslySetInnerHTML={{ __html: miniMarkdown(tod.intro) }} />
        </details>
      )}
      {verses.map((v) => (
        <article key={v} className="border-t border-line pt-2">
          <h4 className="mb-1 text-xs font-semibold text-accent">{abbr}:{v} — Exposição</h4>
          <div className="prose-comm font-reading !text-[0.95rem] !leading-relaxed" dangerouslySetInnerHTML={{ __html: miniMarkdown(tod.exp[String(v)]) }} />
          {(tod.notes[String(v)] || []).length > 0 && (
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer text-xs text-muted">Notas explicativas e ditos pitorescos ({tod.notes[String(v)].length})</summary>
              <div className="prose-comm font-reading !text-[0.92rem]" dangerouslySetInnerHTML={{ __html: tod.notes[String(v)].map(miniMarkdown).join("<hr/>") }} />
            </details>
          )}
          {(tod.hints[String(v)] || []).length > 0 && (
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer text-xs text-muted">Sugestões ao pregador</summary>
              <div className="prose-comm font-reading !text-[0.92rem]" dangerouslySetInnerHTML={{ __html: tod.hints[String(v)].map(miniMarkdown).join("<hr/>") }} />
            </details>
          )}
        </article>
      ))}
      {whole.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs text-muted">Notas sobre o salmo inteiro ({whole.length})</summary>
          <div className="prose-comm font-reading !text-[0.92rem]" dangerouslySetInnerHTML={{ __html: whole.map(miniMarkdown).join("<hr/>") }} />
        </details>
      )}
    </div>
  );
}

export function CommentaryPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const book = BOOK_BY_ID[bookId];
  const available = COMMENTARIES.filter((c) => (c.scope === "ambos" || c.scope === book.testament) && (!c.books || c.books.includes(bookId)));
  const [sel, setSel] = useState(available[0].id);
  const [data, setData] = useState<CommentaryChapter | null | undefined>(undefined);
  const meta = COMMENTARIES.find((c) => c.id === sel)!;

  const [tod, setTod] = useState<TodPsalm | null>(null);
  useEffect(() => {
    if (sel !== "spurgeon-tod") return;
    setTod(null);
    getTod(chapter).then(setTod).catch(() => setTod(null));
  }, [sel, chapter]);
  useEffect(() => {
    let alive = true;
    setData(undefined);
    if (sel === "spurgeon-tod") return;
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
      {sel === "spurgeon-tod" && (tod ? <TodView tod={tod} vStart={vStart} vEnd={vEnd} abbr={`${book.abbr} ${chapter}`} /> : <p className="text-sm text-muted">Carregando…</p>)}
      {sel !== "spurgeon-tod" && data === undefined && <p className="text-sm text-muted">Carregando comentário…</p>}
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
              <TranslateButton text={text} source={`${meta.author.split(" (")[0]}, ${meta.name} — ${book.abbr} ${chapter}:${e.number}`} />
              <div className="prose-comm font-reading !text-[0.95rem] !leading-relaxed" dangerouslySetInnerHTML={{ __html: paragraphs(text) }} />
            </article>
          );
        })}
      <WordStudies bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />
      <ScanLinks bookId={bookId} />
    </div>
  );
}

function ScanLinks({ bookId }: { bookId: string }) {
  const book = BOOK_BY_ID[bookId];
  const list = SCAN_COMMENTARIES.filter((c) => c.books === "todos" || (Array.isArray(c.books) ? c.books.includes(bookId) : c.books === book.testament));
  if (!list.length) return null;
  return (
    <div className="border-t border-line pt-2 text-xs">
      <p className="mb-1 font-semibold uppercase tracking-wide text-muted">Outros comentários reformados (fac-símile)</p>
      <ul className="space-y-1">
        {list.map((c) => (
          <li key={c.url}>
            <a href={c.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              {c.author.split(" (")[0]} — {c.name} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-muted">Domínio público; só existem como imagem digitalizada (OCR sem divisão confiável por versículo), por isso abrem no Internet Archive.</p>
    </div>
  );
}
