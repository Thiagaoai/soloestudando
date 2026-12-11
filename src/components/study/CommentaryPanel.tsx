"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { TranslateButton } from "@/components/TranslateButton";
import { BOOK_BY_ID } from "@/lib/books";
import { getCommentary, getTod, type CommentaryChapter, type TodPsalm } from "@/lib/data";
import { COMMENTARIES, SCAN_COMMENTARIES, type CommentaryMeta } from "@/data/commentaries";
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

type PassageProps = { bookId: string; chapter: number; vStart: number; vEnd: number };

export function CommentaryPanel(props: PassageProps) {
  const { bookId, chapter } = props;
  const book = BOOK_BY_ID[bookId];
  const available = COMMENTARIES.filter((c) => (c.scope === "ambos" || c.scope === book.testament) && (!c.books || c.books.includes(bookId)));
  const requestedAuthor = useSearchParams().get("autor");
  const [lastAuthor, setLastAuthor] = useState(requestedAuthor);
  const meta = available.find((c) => c.id === (requestedAuthor ?? lastAuthor)) ?? available[0];
  function selectAuthor(id: string) {
    setLastAuthor(id);
    const url = new URL(window.location.href);
    url.searchParams.set("aba", "comentarios");
    url.searchParams.set("autor", id);
    window.history.replaceState(null, "", url);
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {available.map((c) => (
          <button
            key={c.id}
            aria-pressed={meta.id === c.id}
            onClick={() => selectAuthor(c.id)}
            className={`rounded-md border px-2.5 py-0.5 text-xs ${meta.id === c.id ? "border-accent bg-accent text-bg" : "border-line text-muted hover:bg-accent-soft"}`}
          >
            {c.author.split(" (")[0].replace("C. F. Keil", "Keil").replace(" e F. Delitzsch", "-Delitzsch").replace("Exilados ingleses em Genebra", "Genebra").replace(/R\. Jamieson.*/, "JFB")}
          </button>
        ))}
      </div>
      <div className="text-xs text-muted">
        <b className="text-ink">{meta.name}</b> — {meta.author}, {meta.years}. {meta.tradition}.{" "}
        <span className="italic">Texto em inglês (domínio público).</span>{" "}
        <Link className="underline" href={`/fontes#${meta.id}`}>Fonte da edição</Link>
      </div>
      <CommentaryReading key={`${meta.id}.${bookId}.${chapter}`} meta={meta} {...props} />
      <WordStudies {...props} />
      <ScanLinks bookId={bookId} />
    </div>
  );
}

function CommentaryReading({ meta, bookId, chapter, vStart, vEnd }: PassageProps & { meta: CommentaryMeta }) {
  const book = BOOK_BY_ID[bookId];
  const [whole, setWhole] = useState(false);
  const [data, setData] = useState<CommentaryChapter | null>();
  const [tod, setTod] = useState<TodPsalm | null>();
  const isPsalm = meta.id === "spurgeon-tod";
  useEffect(() => {
    let active = true;
    if (isPsalm) {
      getTod(chapter).then((d) => { if (active) setTod(d); }).catch(() => { if (active) setTod(null); });
    } else {
      getCommentary(meta.id, bookId, chapter).then((d) => { if (active) setData(d); });
    }
    return () => { active = false; };
  }, [meta.id, bookId, chapter, isPsalm]);

  const loaded = isPsalm ? tod : data;
  if (loaded === undefined) return <p className="text-sm text-muted">Carregando comentário…</p>;
  if (!loaded) return <p className="text-sm text-muted">Comentário indisponível nesta edição para {book.pt} {chapter}. {meta.note}</p>;

  const entries = (data?.content || []).filter((e) => e.type === "verse");
  const picked = whole ? entries : entries.filter((e, i) => e.number <= vEnd && (entries[i + 1]?.number ?? Infinity) - 1 >= vStart);
  const lastVerse = book.verses[chapter - 1];
  return (
    <>
      {(vStart > 1 || vEnd < lastVerse) && (
        <button type="button" onClick={() => setWhole(!whole)} aria-pressed={whole} className="py-1 text-sm font-medium text-accent hover:underline">
          {whole ? "Voltar ao trecho selecionado" : "Ler comentário do capítulo inteiro"}
        </button>
      )}
      {tod && <TodView tod={tod} vStart={whole ? 1 : vStart} vEnd={whole ? lastVerse : vEnd} abbr={`${book.abbr} ${chapter}`} />}
      {data && data.introduction && (whole || vStart <= 1) && (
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
          if (meta.id === "john-calvin") text = text.replace(/([A-Za-z])\?([a-z])/g, "$1æ$2");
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
    </>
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
