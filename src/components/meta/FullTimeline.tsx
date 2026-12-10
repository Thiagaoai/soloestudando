"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fmtYear, getEvents, type BibEvent } from "@/lib/data";
import { ERAS } from "@/data/eras";
import { EPISODES } from "@/data/context";
import { BOOK_BY_ID, norm, parseStepRef, passageHref, stepRefLabel } from "@/lib/books";
import { TimelineBar } from "./TimelineBar";

export function FullTimeline() {
  const [events, setEvents] = useState<BibEvent[] | null>(null);
  const [q, setQ] = useState("");
  const [era, setEra] = useState("");
  useEffect(() => {
    getEvents().then(setEvents);
  }, []);
  const list = useMemo(() => {
    if (!events) return [];
    const k = norm(q);
    return events.filter((e) => e.y !== undefined && (!k || norm(e.t).includes(k)));
  }, [events, q]);
  if (!events) return <p className="text-muted">Carregando…</p>;
  return (
    <div className="space-y-6">
      <TimelineBar />
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar eventos (Davi, êxodo, templo…)" className="min-w-0 flex-1 rounded border border-line bg-panel px-3 py-1.5" />
        <select value={era} onChange={(e) => setEra(e.target.value)} className="rounded border border-line bg-panel px-2">
          <option value="">Todas as eras</option>
          {ERAS.map((e) => (
            <option key={e.id} value={e.id}>{e.nome}</option>
          ))}
        </select>
      </div>
      {ERAS.filter((e) => !era || e.id === era).map((e) => {
        const evs = list.filter((x) => x.y! >= e.de && x.y! <= e.ate);
        const eps = EPISODES.filter((ep) => {
          const b = BOOK_BY_ID[ep.book];
          return b && evs.some((x) => x.v.some((r) => r.startsWith(ep.book + "." + ep.from + ".")));
        });
        if (!evs.length && q) return null;
        return (
          <section key={e.id} className="rounded-xl border border-line bg-panel p-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: e.cor }} />
              <h2 className="font-serif text-xl font-semibold">{e.nome}</h2>
              <span className="text-sm text-muted">{fmtYear(e.de)} – {fmtYear(e.ate)}</span>
            </div>
            <p className="text-sm text-muted">{e.resumo}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {evs.map((x) => {
                const first = x.v[0] ? parseStepRef(x.v[0]) : null;
                const ep = eps.find((p) => x.v.some((r) => r.startsWith(p.book + "." + p.from + ".")));
                return (
                  <li key={x.id} className="flex gap-2">
                    <span className="w-20 shrink-0 text-right text-muted">{fmtYear(x.y)}</span>
                    <span>
                      {x.t}
                      {first && (
                        <Link href={passageHref(first)} className="ml-1 text-xs text-accent hover:underline">
                          {stepRefLabel(x.v[0])}
                        </Link>
                      )}
                      {ep && <span className="ml-1 rounded bg-hl px-1 text-[10px]">episódio: {ep.title}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
