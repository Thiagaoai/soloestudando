"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fmtYear, getEvents, getPeople, getPeopleDict, getPlaces, type BibEvent, type Person, type Place } from "@/lib/data";
import { norm, parseStepRef, passageHref, stepRefLabel } from "@/lib/books";
import { ptName } from "@/data/names-pt";
import { RefList } from "./RefList";

export function PeopleIndex() {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [q, setQ] = useState("");
  const [g, setG] = useState("");
  useEffect(() => {
    getPeople().then(setPeople);
  }, []);
  const list = useMemo(() => {
    if (!people) return [];
    const k = norm(q);
    return people
      .filter((p) => (!g || p.g === g) && (!k || norm(p.n).includes(k) || norm(ptName(p.n)).includes(k) || norm(p.also || "").includes(k)))
      .sort((a, b) => b.v.length - a.v.length);
  }, [people, q, g]);
  const byId = useMemo(() => new Map((people || []).map((x) => [x.id, x.n])), [people]);
  if (!people) return <p className="text-muted">Carregando…</p>;
  // pai/mãe pelo nome registrado na fonte (Theographic), em forma portuguesa quando conhecida
  const parentName = (id: string) => ptName(byId.get(id) || id.split("_")[0]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pessoa (Abraão, Paulo, Raabe…)" className="min-w-0 flex-1 rounded border border-line bg-panel px-3 py-1.5" />
        <select value={g} onChange={(e) => setG(e.target.value)} className="rounded border border-line bg-panel px-2">
          <option value="">Todos</option>
          <option value="M">Homens</option>
          <option value="F">Mulheres</option>
        </select>
      </div>
      <p className="text-xs text-muted">{list.length} pessoas — homônimos são distinguidos (p.ex. vários “Zacarias”).</p>
      <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, 400).map((p) => (
          <li key={p.id}>
            <Link href={`/pessoas/${p.id}`} className="block rounded border border-line bg-panel px-2 py-1 hover:border-accent">
              <span className="font-semibold">{ptName(p.n)}</span>{" "}
              <span className="text-xs text-muted">
                {p.v.length} vv.{p.f.length ? ` · ${p.g === "F" ? "filha" : p.g === "M" ? "filho" : "filho(a)"} de ${p.f.map(parentName).join(", ")}` : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PersonDetail({ id }: { id: string }) {
  const [all, setAll] = useState<Person[] | null>(null);
  const [dict, setDict] = useState("");
  const [events, setEvents] = useState<BibEvent[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  useEffect(() => {
    getPeople().then(setAll);
    getPeopleDict().then((d) => setDict(d[id] || ""));
    getEvents().then((ev) => setEvents(ev.filter((e) => e.p.includes(id))));
    getPlaces().then(setPlaces);
  }, [id]);
  const byId = useMemo(() => Object.fromEntries((all || []).map((p) => [p.id, p])), [all]);
  if (!all) return <p className="text-muted">Carregando…</p>;
  const p = byId[id];
  if (!p) return <p className="text-muted">Pessoa não encontrada.</p>;
  const P = (ids: string[]) => ids.map((x) => byId[x]).filter(Boolean);
  const parents = P([...p.f, ...p.m]);
  const grand = parents.flatMap((x) => P([...x.f, ...x.m]));
  const kids = P(p.ch);
  const grandkids = kids.flatMap((x) => P(x.ch));
  const place = (pid: string) => places.find((x) => x.id === pid);
  const life = [p.by !== undefined ? `nasc. ${fmtYear(p.by)}` : "", p.dy !== undefined ? `morte ${fmtYear(p.dy)}` : ""].filter(Boolean).join(" · ");
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href="/pessoas" className="hover:underline">Pessoas</Link> · {p.g === "F" ? "mulher" : p.g === "M" ? "homem" : ""}
        </p>
        <h1 className="font-serif text-4xl font-semibold">{ptName(p.n)}</h1>
        <p className="text-muted">
          {p.n !== ptName(p.n) && <>{p.n} · </>}
          {p.also && <>também chamado(a), em inglês: {p.also.split(",").join(", ")} · </>}
          {p.v.length} versículos{life && ` · ${life}`}
          {p.bp.length > 0 && <> · nasceu em <Link className="text-accent" href={`/lugares/${p.bp[0]}`}>{ptName(place(p.bp[0])?.n || p.bp[0])}</Link></>}
          {p.dp.length > 0 && <> · morreu em <Link className="text-accent" href={`/lugares/${p.dp[0]}`}>{ptName(place(p.dp[0])?.n || p.dp[0])}</Link></>}
        </p>
        {p.w ? <p className="text-sm text-accent">Autor bíblico ({p.w} capítulos atribuídos)</p> : null}
      </div>

      <section className="rounded-xl border border-line bg-panel p-4">
        <h2 className="mb-3 font-serif text-xl font-semibold">Genealogia</h2>
        <Tree label="Avós" people={grand} />
        <Tree label="Pais" people={parents} />
        <div className="my-2 flex flex-wrap items-center gap-2">
          <span className="w-24 shrink-0 text-xs uppercase text-muted">Pessoa</span>
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-bg">{ptName(p.n)}</span>
          {P(p.pt).length > 0 && <span className="text-xs text-muted">casado(a) com</span>}
          {P(p.pt).map((x) => (
            <Chip key={x.id} p={x} />
          ))}
        </div>
        <Tree label="Irmãos" people={P(p.sb)} />
        <Tree label="Meio-irmãos" people={P(p.hs)} />
        <Tree label="Filhos" people={kids} />
        <Tree label="Netos" people={grandkids} />
      </section>

      {events.length > 0 && (
        <section>
          <h2 className="mb-2 font-serif text-xl font-semibold">Linha do tempo</h2>
          <ul className="space-y-1 text-sm">
            {events.map((e) => {
              const first = e.v[0] ? parseStepRef(e.v[0]) : null;
              return (
                <li key={e.id}>
                  <span className="inline-block w-24 text-muted">{fmtYear(e.y)}</span> {e.t}{" "}
                  {first && <Link className="text-accent hover:underline" href={passageHref(first)}>{stepRefLabel(e.v[0])}</Link>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-serif text-xl font-semibold">Todas as aparições</h2>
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

function Tree({ label, people }: { label: string; people: Person[] }) {
  if (!people.length) return null;
  return (
    <div className="my-1.5 flex flex-wrap items-center gap-1.5">
      <span className="w-24 shrink-0 text-xs uppercase text-muted">{label}</span>
      {people.map((x) => (
        <Chip key={x.id} p={x} />
      ))}
    </div>
  );
}

function Chip({ p }: { p: Person }) {
  return (
    <Link href={`/pessoas/${p.id}`} className={`rounded-full border px-2.5 py-0.5 text-sm hover:border-accent ${p.g === "F" ? "border-[#c58aa0]" : "border-line"}`}>
      {ptName(p.n)}
    </Link>
  );
}
