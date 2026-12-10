import Link from "next/link";
import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import type { LibWork } from "@/lib/data";
import { MODERN_AUTHORS } from "@/data/modern-authors";
import { COMMENTARIES } from "@/data/commentaries";

export const metadata: Metadata = { title: "Biblioteca reformada" };

const TRADS = ["Pais da Igreja", "Reformadores", "Puritanos", "Reformados americanos", "Velha Princeton", "Reformados holandeses", "Batistas reformados", "Anglicanos evangélicos"];

// Outras obras de domínio público (leitura externa)
const EXTERNAL: { author: string; title: string; url: string }[] = [
  { author: "João Calvino", title: "Tratados e cartas (Calvin's Tracts)", url: "https://ccel.org/ccel/calvin" },
  { author: "Zacharias Ursinus", title: "Comentário ao Catecismo de Heidelberg (trad. Williard, 1852)", url: "https://archive.org/search?query=ursinus+commentary+heidelberg+catechism" },
  { author: "Herman Witsius", title: "A Economia dos Pactos (1677; trad. 1822)", url: "https://archive.org/search?query=witsius+economy+of+the+covenants" },
  { author: "Francis Turretin", title: "Institutio Theologiae Elencticae (latim, 1679–1685)", url: "https://archive.org/search?query=turretin+institutio+theologiae+elencticae" },
  { author: "Thomas Boston", title: "A Natureza Humana em seu Estado Quádruplo (1720)", url: "https://archive.org/search?query=boston+human+nature+fourfold+state" },
  { author: "Stephen Charnock", title: "A Existência e os Atributos de Deus (1682)", url: "https://archive.org/search?query=charnock+existence+attributes+of+god" },
  { author: "Thomas Brooks", title: "Remédios Preciosos contra os Ardis de Satanás (1652)", url: "https://archive.org/search?query=brooks+precious+remedies+satan%27s+devices" },
  { author: "William Perkins", title: "A Golden Chaine (1591)", url: "https://archive.org/search?query=perkins+golden+chaine" },
  { author: "John Owen", title: "Obras completas (Goold, 1850–1855)", url: "https://ccel.org/ccel/owen" },
  { author: "Jonathan Edwards", title: "Obras (ed. 1834)", url: "https://ccel.org/ccel/edwards" },
  { author: "C. H. Spurgeon", title: "Sermões (Metropolitan Tabernacle Pulpit, 63 vols.)", url: "https://ccel.org/ccel/spurgeon" },
  { author: "B. B. Warfield", title: "Estudos e ensaios (domínio público)", url: "https://archive.org/search?query=creator%3Awarfield" },
  { author: "Abraham Kuyper", title: "Lectures on Calvinism (Stone Lectures, 1898)", url: "https://archive.org/search?query=kuyper+lectures+on+calvinism" },
  { author: "Matthew Henry", title: "Comentário completo (disponível na aba Comentários)", url: "https://ccel.org/ccel/henry" },
];

export default function Biblioteca() {
  const works: LibWork[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/lib/works.json"), "utf8"));
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-3xl font-semibold">Biblioteca reformada</h1>
      <p className="mt-1 max-w-3xl text-muted">
        Obras integrais de domínio público, divididas em capítulos e com todas as citações bíblicas ligadas aos versículos — ao estudar uma
        passagem, a aba “Biblioteca” mostra quem a cita. Textos em inglês (traduções clássicas). Total: {works.length} obras,{" "}
        {works.reduce((a, w) => a + w.cites, 0).toLocaleString("pt-BR")} citações bíblicas.
      </p>
      {TRADS.map((t) => {
        const ws = works.filter((w) => w.trad === t).sort((a, b) => a.year - b.year);
        if (!ws.length) return null;
        return (
          <section key={t} className="mt-6">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{t}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {ws.map((w) => (
                <Link key={w.id} href={`/biblioteca/${w.id}`} className="rounded-lg border border-line bg-panel p-3 hover:border-accent">
                  <div className="font-serif font-semibold">{w.title}</div>
                  <div className="text-sm">{w.author} <span className="text-xs text-muted">({w.life})</span></div>
                  <div className="text-xs text-muted">
                    <i>{w.en}</i> · {w.year} · {w.n} seções · {w.cites.toLocaleString("pt-BR")} citações
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <section className="mt-8">
        <h2 className="mb-2 font-serif text-xl font-semibold">Comentários bíblicos integrais</h2>
        <p className="mb-2 text-sm text-muted">Na aba “Comentários” de cada passagem:</p>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {COMMENTARIES.map((c) => (
            <li key={c.id} className="rounded border border-line bg-panel px-2 py-1">
              <b>{c.name}</b> — <span className="text-muted">{c.author}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-2 font-serif text-xl font-semibold">Outras obras de domínio público (leitura externa)</h2>
        <ul className="space-y-1 text-sm">
          {EXTERNAL.map((e) => (
            <li key={e.title}>
              <b>{e.author}</b> — <a href={e.url} target="_blank" rel="noreferrer" className="text-accent hover:underline">{e.title} ↗</a>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-1 font-serif text-xl font-semibold">Autores reformados modernos</h2>
        <p className="mb-3 text-sm text-muted">
          Obras protegidas por direitos autorais: listamos apenas referências bibliográficas e os recursos gratuitos oficiais de cada ministério
          — nenhum texto é reproduzido.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODERN_AUTHORS.map((a) => (
            <div key={a.id} className="rounded-lg border border-line bg-panel p-3 text-sm">
              <div className="font-serif font-semibold">{a.name} <span className="text-xs font-normal text-muted">({a.life})</span></div>
              <p className="text-xs text-muted">{a.about}</p>
              <ul className="mt-1 space-y-0.5 text-xs">
                {a.works.map((w) => (
                  <li key={w.title}>📖 <i>{w.title}</i> — {w.ref}</li>
                ))}
              </ul>
              {a.site && (
                <a href={a.site.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-accent hover:underline">
                  {a.site.name} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
