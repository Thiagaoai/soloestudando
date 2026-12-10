"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { getPlaceDict, getPlaces, getPeople, getEvents, type Place, type Person, type BibEvent, fmtYear } from "@/lib/data";
import { norm, parseStepRef, passageHref, stepRefLabel } from "@/lib/books";
import { ptName, ptPlaceType } from "@/data/names-pt";
import { RefList } from "./RefList";

const BibleMap = dynamic(() => import("./BibleMap").then((m) => m.BibleMap), { ssr: false, loading: () => <div className="h-[420px] animate-pulse rounded-lg bg-accent-soft" /> });

export function PlacesIndex() {
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  useEffect(() => {
    getPlaces().then(setPlaces);
  }, []);
  const list = useMemo(() => {
    if (!places) return [];
    const k = norm(q);
    return places
      .filter((p) => (!type || p.t === type) && (!k || norm(p.n).includes(k) || norm(ptName(p.n)).includes(k)))
      .sort((a, b) => b.v.length - a.v.length);
  }, [places, q, type]);
  if (!places) return <p className="text-muted">Carregando…</p>;
  const types = [...new Set(places.map((p) => p.t).filter(Boolean))].sort();
  const markers = list
    .filter((p) => p.lat !== null && p.lon !== null)
    .slice(0, 400)
    .map((p) => ({ id: p.id, lat: p.lat!, lon: p.lon!, label: ptName(p.n), sub: `${ptPlaceType(p.t)} · ${p.v.length} menções`, href: `/lugares/${p.id}`, strong: p.v.length > 50 }));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar lugar (Jerusalém, Betel, Éfeso…)" className="min-w-0 flex-1 rounded border border-line bg-panel px-3 py-1.5" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded border border-line bg-panel px-2">
          <option value="">Todos os tipos</option>
          {types.map((t) => (
            <option key={t} value={t}>{ptPlaceType(t)}</option>
          ))}
        </select>
      </div>
      <BibleMap markers={markers} height={420} />
      <p className="text-xs text-muted">{list.length} lugares (mapa mostra os 400 mais mencionados do filtro).</p>
      <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, 300).map((p) => (
          <li key={p.id}>
            <Link href={`/lugares/${p.id}`} className="block rounded border border-line bg-panel px-2 py-1 hover:border-accent">
              <span className="font-semibold">{ptName(p.n)}</span> <span className="text-xs text-muted">{ptPlaceType(p.t)} · {p.v.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PlaceDetail({ id }: { id: string }) {
  const [p, setP] = useState<Place | null | undefined>(undefined);
  const [dict, setDict] = useState<string>("");
  const [people, setPeople] = useState<Person[]>([]);
  const [events, setEvents] = useState<BibEvent[]>([]);
  useEffect(() => {
    getPlaces().then((all) => setP(all.find((x) => x.id === id) || null));
    getPlaceDict().then((d) => setDict(d[id] || ""));
    getPeople().then((all) => setPeople(all.filter((x) => x.bp.includes(id) || x.dp.includes(id))));
    getEvents().then((all) => setEvents(all.filter((e) => e.loc.includes(id))));
  }, [id]);
  if (p === undefined) return <p className="text-muted">Carregando…</p>;
  if (p === null) return <p className="text-muted">Lugar não encontrado.</p>;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href="/lugares" className="hover:underline">Lugares</Link> · {ptPlaceType(p.t)}
          {p.st ? ` · ${ptPlaceType(p.st)}` : ""}
        </p>
        <h1 className="font-serif text-4xl font-semibold">{ptName(p.n)}</h1>
        <p className="text-muted">
          {p.n !== ptName(p.n) && <>{p.n} · </>}
          {p.v.length} menções{p.also ? ` · também: ${p.also}` : ""}
          {p.c ? ` · ${p.c} (nota em inglês)` : ""}
          {p.lat !== null && ` · ${p.lat}, ${p.lon} (${p.pr || "localização"})`}
        </p>
      </div>
      {p.lat !== null && p.lon !== null && <BibleMap markers={[{ id: p.id, lat: p.lat, lon: p.lon, label: ptName(p.n), strong: true }]} height={300} />}
      {events.length > 0 && (
        <section>
          <h2 className="mb-2 font-serif text-xl font-semibold">Eventos aqui</h2>
          <ul className="space-y-1 text-sm">
            {events.map((e) => {
              const first = e.v[0] ? parseStepRef(e.v[0]) : null;
              return (
                <li key={e.id}>
                  <span className="text-muted">{fmtYear(e.y)}</span> — {e.t}{" "}
                  {first && <Link className="text-accent hover:underline" href={passageHref(first)}>{stepRefLabel(e.v[0])}</Link>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {people.length > 0 && (
        <section>
          <h2 className="mb-2 font-serif text-xl font-semibold">Pessoas que nasceram ou morreram aqui</h2>
          <div className="flex flex-wrap gap-1">
            {people.map((x) => (
              <Link key={x.id} href={`/pessoas/${x.id}`} className="rounded-full border border-line px-2 py-0.5 text-sm hover:border-accent">
                {ptName(x.n)}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2 className="mb-2 font-serif text-xl font-semibold">Todas as menções</h2>
        <RefList refs={p.v} />
      </section>
      {dict && (
        <section>
          <h2 className="mb-2 font-serif text-xl font-semibold">Dicionário Bíblico de Easton (1897) <span className="text-sm font-normal text-muted">— em inglês</span></h2>
          <p className="whitespace-pre-line font-reading !text-[0.95rem]">{dict}</p>
          <p className="mt-1 text-xs text-muted">Texto em inglês, domínio público.</p>
        </section>
      )}
    </div>
  );
}
