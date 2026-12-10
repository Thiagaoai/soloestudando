"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID, parseStepRef, passageHref, stepRefLabel } from "@/lib/books";
import { fmtYear, getChMeta, getEvents, type BibEvent, type ChMeta } from "@/lib/data";
import { eraOf } from "@/data/eras";
import { TimelineBar } from "@/components/meta/TimelineBar";
import { BOOK_CONTEXT, episodesFor } from "@/data/context";

export function TimelinePanel({ bookId, chapter }: { bookId: string; chapter: number }) {
  const book = BOOK_BY_ID[bookId];
  const [meta, setMeta] = useState<ChMeta | null>(null);
  const [events, setEvents] = useState<BibEvent[] | null>(null);
  useEffect(() => {
    getChMeta(bookId).then(setMeta);
    getEvents().then(setEvents);
  }, [bookId]);

  const yr = meta?.[chapter]?.y;
  const here = useMemo(() => {
    if (!meta || !events) return [];
    const ids = new Set(meta[chapter]?.ev || []);
    return events.filter((e) => ids.has(e.id));
  }, [meta, events, chapter]);
  // eventos vizinhos na cronologia (antes/depois)
  const around = useMemo(() => {
    if (!events || yr === undefined) return { before: [], after: [] };
    const mid = (yr[0] + yr[1]) / 2;
    const dated = events.filter((e) => e.y !== undefined && !here.includes(e));
    const before = dated.filter((e) => e.y! <= mid).slice(-4);
    const after = dated.filter((e) => e.y! > mid).slice(0, 4);
    return { before, after };
  }, [events, yr, here]);

  if (!meta || !events) return <p className="text-sm text-muted">Carregando…</p>;
  // um intervalo muito longo (ex.: Jo 1, "no princípio" até a encarnação) não pertence a uma era só
  const era = yr && yr[1] - yr[0] <= 300 ? eraOf(Math.round((yr[0] + yr[1]) / 2)) : undefined;
  // nas cartas e no Apocalipse o ano de Ussher é o da composição, não de um evento narrado
  const epistolar = (book?.n ?? 0) >= 45;
  const eps = episodesFor(bookId, chapter);
  return (
    <div className="space-y-4 text-sm">
      <section>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Onde este capítulo está na história</h3>
        <TimelineBar range={yr} />
        {yr ? (
          <p className="mt-2">
            <span className="text-xs font-semibold text-muted">
              {epistolar ? "Data da escrita segundo Ussher" : "Data da narrativa (Ussher)"}:
            </span>{" "}
            {era && <b>{era.nome} — </b>}
            {yr[0] === yr[1] ? fmtYear(yr[0]) : `${fmtYear(yr[0])} a ${fmtYear(yr[1])}`}
          </p>
        ) : (
          <p className="mt-2 text-muted">Sem data narrativa para este capítulo (texto poético, sapiencial ou epistolar sem marcador cronológico direto).</p>
        )}
        {BOOK_CONTEXT[bookId] && (
          <p className="mt-1 text-xs">
            <span className="font-semibold text-muted">Data da escrita (estimativas modernas, aba Contexto):</span> {BOOK_CONTEXT[bookId].data}
          </p>
        )}
        {yr && BOOK_CONTEXT[bookId] && (
          <p className="mt-1 text-[11px] text-muted">
            São duas fontes diferentes: Ussher (1650) atribui um ano a cada capítulo; o contexto resume as estimativas atuais. Por isso os anos
            podem não coincidir.
          </p>
        )}
        {eps.map((e) => (
          <p key={e.title} className="mt-1 text-xs">
            <span className="text-gold">Episódio:</span> {e.title} — {e.data}
          </p>
        ))}
      </section>
      {here.length > 0 && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Eventos neste capítulo <span className="normal-case tracking-normal">(descrições em inglês)</span></h3>
          <EventList events={here} strong />
        </section>
      )}
      {(around.before.length > 0 || around.after.length > 0) && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Antes e depois <span className="normal-case tracking-normal">(descrições em inglês)</span></h3>
          <EventList events={around.before} />
          <div className="my-1 border-t border-dashed border-accent/50 text-center text-[10px] text-accent">
            {book.abbr} {chapter}
          </div>
          <EventList events={around.after} />
        </section>
      )}
      <p className="text-[11px] text-muted">
        Anos: cronologia de James Ussher (Annales, 1650) conforme o Theographic (CC BY-SA 4.0). Datas antigas são aproximadas e debatidas — veja
        a introdução de cada livro. <Link href="/linha-do-tempo" className="underline">Linha do tempo completa</Link>
      </p>
    </div>
  );
}

export function EventList({ events, strong }: { events: BibEvent[]; strong?: boolean }) {
  return (
    <ul className="space-y-1">
      {events.map((e) => {
        const first = e.v[0] ? parseStepRef(e.v[0]) : null;
        return (
          <li key={e.id} className="flex gap-2">
            <span className={`w-20 shrink-0 text-right text-xs ${strong ? "font-semibold text-accent" : "text-muted"}`}>{fmtYear(e.y)}</span>
            <span>
              {e.t}
              {first && (
                <Link href={passageHref(first)} className="ml-1 text-xs text-accent hover:underline">
                  {stepRefLabel(e.v[0])}
                </Link>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
