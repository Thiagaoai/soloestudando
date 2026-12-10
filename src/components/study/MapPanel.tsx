"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { getChMeta, getPeople, getPlaces, type ChMeta, type Person, type Place } from "@/lib/data";
import { ptName, ptPlaceType } from "@/data/names-pt";

const BibleMap = dynamic(() => import("@/components/meta/BibleMap").then((m) => m.BibleMap), {
  ssr: false,
  loading: () => <div className="h-[300px] animate-pulse rounded-lg bg-accent-soft" />,
});

const inRange = (ref: string, book: string, ch: number, a: number, b: number) => {
  const [bk, c, v] = ref.split(".");
  return bk === book && +c === ch && +v >= a && +v <= b;
};

export function MapPanel({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart: number; vEnd: number }) {
  const [meta, setMeta] = useState<ChMeta | null>(null);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [people, setPeople] = useState<Person[] | null>(null);
  useEffect(() => {
    getChMeta(bookId).then(setMeta);
    getPlaces().then(setPlaces);
    getPeople().then(setPeople);
  }, [bookId]);

  const pl = useMemo(() => {
    if (!meta || !places) return [];
    const ids = new Set(meta[chapter]?.pl || []);
    return places
      .filter((p) => ids.has(p.id))
      .map((p) => ({ p, here: p.v.filter((r) => inRange(r, bookId, chapter, vStart, vEnd)) }))
      .sort((a, b) => b.here.length - a.here.length || b.p.v.length - a.p.v.length);
  }, [meta, places, bookId, chapter, vStart, vEnd]);
  const pe = useMemo(() => {
    if (!meta || !people) return [];
    const ids = new Set(meta[chapter]?.pe || []);
    return people
      .filter((p) => ids.has(p.id) && p.id !== "god_1324")
      .map((p) => ({ p, here: p.v.filter((r) => inRange(r, bookId, chapter, vStart, vEnd)) }))
      .sort((a, b) => b.here.length - a.here.length || b.p.v.length - a.p.v.length);
  }, [meta, people, bookId, chapter, vStart, vEnd]);

  if (!meta || !places || !people) return <p className="text-sm text-muted">Carregando…</p>;
  const focused = pl.filter((x) => x.here.length);
  const show = focused.length ? focused : pl;
  const markers = show
    .filter((x) => x.p.lat !== null && x.p.lon !== null)
    .map((x) => ({ id: x.p.id, lat: x.p.lat!, lon: x.p.lon!, label: ptName(x.p.n), sub: ptPlaceType(x.p.t), href: `/lugares/${x.p.id}`, strong: x.here.length > 0 }));
  return (
    <div className="space-y-4 text-sm">
      {markers.length > 0 ? (
        <BibleMap markers={markers} height={280} />
      ) : (
        <p className="text-muted">Nenhum lugar geolocalizado neste capítulo.</p>
      )}
      {show.length > 0 && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Lugares {focused.length ? "no trecho em foco" : "no capítulo"}
          </h3>
          <ul className="space-y-1">
            {show.map(({ p, here }) => (
              <li key={p.id} className="flex flex-wrap items-baseline gap-x-2">
                <Link href={`/lugares/${p.id}`} className="font-semibold text-accent hover:underline">
                  {ptName(p.n)}
                </Link>
                {ptName(p.n) !== p.n && <span className="text-xs text-muted">{p.n}</span>}
                <span className="text-xs text-muted">{ptPlaceType(p.t)}{p.c ? ` · ${p.c} (nota em inglês)` : ""}</span>
                <span className="text-xs text-muted">· {p.v.length} menções na Bíblia</span>
                {here.length > 0 && <span className="text-xs text-gold">v. {here.map((r) => r.split(".")[2]).join(", ")}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {pe.length > 0 && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Pessoas no capítulo</h3>
          <div className="flex flex-wrap gap-1">
            {pe.slice(0, 60).map(({ p, here }) => (
              <Link
                key={p.id}
                href={`/pessoas/${p.id}`}
                className={`rounded-full border px-2 py-0.5 text-xs hover:border-accent ${here.length ? "border-gold bg-hl/40" : "border-line"}`}
                title={`${p.v.length} versículos`}
              >
                {ptName(p.n)}
              </Link>
            ))}
          </div>
        </section>
      )}
      <p className="text-[11px] text-muted">Dados: Theographic Bible Metadata (CC BY-SA 4.0) e OpenBible.info (coordenadas).</p>
    </div>
  );
}
