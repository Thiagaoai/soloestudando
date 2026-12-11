"use client";
// Home: os recursos do app com uma prévia viva e clicável de cada um (dados reais do app), e um botão que leva direto à função.
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  getOrigPt,
  getChMeta,
  getChapterText,
  getConfDoc,
  getConfIdx,
  getLex,
  getLibWorks,
  getLibIdx,
  getLxx,
  getOrig,
  getPlaces,
  getXrefs,
  type LexEntry,
  type LibWork,
  type Place,
} from "@/lib/data";
import { toWords, type Word } from "@/lib/words";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";
import { osisToLabel, passageHref } from "@/lib/books";
import { ptName } from "@/data/names-pt";
import { DEV_INDEX, type Devocional } from "@/lib/devocional-data";
import { todayNY } from "@/lib/devocional";
import { IconBook, IconColumns, IconDoc, IconLayers, IconLetter, IconLibrary, IconLink, IconMap, IconScroll } from "../Icons";

const BibleMap = dynamic(() => import("@/components/meta/BibleMap").then((m) => m.BibleMap), {
  ssr: false,
  loading: () => <div className="h-[220px] animate-pulse rounded-xl bg-accent-soft" />,
});

export type RomContext = {
  autor: string;
  data: string;
  destinatarios: string;
  cenario: string;
};

type R = {
  id: string;
  t: string;
  d: string;
  Icon: (p: { className?: string }) => React.ReactNode;
};
const RESOURCES: R[] = [
  {
    id: "original",
    t: "Texto original",
    d: "Hebraico e grego, palavra por palavra",
    Icon: IconLetter,
  },
  {
    id: "palavras",
    t: "Estudo de palavras",
    d: "Toque e veja o léxico",
    Icon: IconBook,
  },
  {
    id: "contexto",
    t: "Contexto histórico",
    d: "Quem, quando, para quem",
    Icon: IconScroll,
  },
  {
    id: "reformada",
    t: "Leitura reformada",
    d: "Calvino, Henry, Gill…",
    Icon: IconColumns,
  },
  {
    id: "confissoes",
    t: "Confissões",
    d: "Quem cita o versículo",
    Icon: IconDoc,
  },
  {
    id: "referencias",
    t: "Notas e referências",
    d: "Um texto explica o outro",
    Icon: IconLink,
  },
  {
    id: "lxx",
    t: "Septuaginta e variantes",
    d: "O AT em grego",
    Icon: IconLayers,
  },
  {
    id: "mapas",
    t: "Mapas, cronologia e pessoas",
    d: "Onde aconteceu",
    Icon: IconMap,
  },
  {
    id: "biblioteca",
    t: "Biblioteca reformada",
    d: "Owen, Watson, Bunyan…",
    Icon: IconLibrary,
  },
];

const strip = (s: string) => s.replace(/[¶\\/]/g, "").replace(/[.,·;:]+$/, "");
const Loading = () => <div className="h-24 animate-pulse rounded-xl bg-accent-soft/60" />;

function Cta({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-bg hover:opacity-90">
      {children} →
    </Link>
  );
}

/* 1. texto original: Gn 1:1 em hebraico, cada palavra com a glosa por baixo (toque para destacar) */
function OriginalPreview() {
  const [ws, setWs] = useState<Word[] | null>(null);
  const [sel, setSel] = useState(1);
  useEffect(() => {
    Promise.all([getOrig("Gen", 1), getOrigPt("Gen", 1)]).then(([o, pt]) =>
      setWs(
        toWords("he", o.v["1"]).map((w) => ({
          ...w,
          pt: pt?.["1"]?.[w.index] || undefined,
        })),
      ),
    );
  }, []);
  if (!ws) return <Loading />;
  const w = ws[sel];
  return (
    <div>
      <p className="text-sm text-muted">Gênesis 1:1 no hebraico (lê-se da direita para a esquerda). Toque numa palavra.</p>
      <div dir="rtl" className="mt-3 flex flex-wrap gap-2">
        {ws.map((x, i) => (
          <button
            key={i}
            onClick={() => setSel(i)}
            className={`rounded-xl border px-2.5 py-1.5 text-center transition ${i === sel ? "border-accent bg-accent-soft" : "border-line hover:border-accent"}`}
          >
            <span className="hebrew block !text-2xl !leading-snug">{strip(x.text)}</span>
            <span dir="ltr" className="block text-[11px] text-muted">
              {(x.pt || x.gloss).replace(/\//g, "")}
            </span>
          </button>
        ))}
      </div>
      {w && (
        <p className="mt-3 rounded-xl bg-bg/70 p-3 text-sm">
          <b className="hebrew !text-xl">{strip(w.text)}</b> <i>{w.translit.replace(/\//g, "")}</i> — “{(w.pt || w.gloss).replace(/\//g, "")}” · {w.strong} ·{" "}
          {parseHebrewMorph(w.morph).summary}
        </p>
      )}
      <Cta href="/estudo/genesis/1?v=1">Ler Gênesis 1 no original</Cta>
    </div>
  );
}

/* 2. estudo de palavras: τετέλεσται em Jo 19:30 */
function WordPreview() {
  const [ws, setWs] = useState<Word[] | null>(null);
  const [sel, setSel] = useState<Word | null>(null);
  const [lex, setLex] = useState<LexEntry | null>(null);
  useEffect(() => {
    Promise.all([getOrig("Jhn", 19), getOrigPt("Jhn", 19)]).then(([o, pt]) => {
      const list = toWords("gr", o.v["30"])
        .filter((w) => w.inNA)
        .map((w) => ({ ...w, pt: pt?.["30"]?.[w.index] || undefined }));
      setWs(list);
      setSel(list.find((w) => w.strong.startsWith("G5055")) || list[0]);
    });
  }, []);
  useEffect(() => {
    setLex(null);
    if (sel) getLex(sel.strong).then((r) => setLex(r?.entry || null));
  }, [sel]);
  if (!ws) return <Loading />;
  return (
    <div>
      <p className="text-sm text-muted">João 19:30 em grego — as últimas palavras de Jesus na cruz. Toque em “τετέλεσται” ou em qualquer outra.</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {ws.map((w, i) => (
          <button
            key={i}
            onClick={() => setSel(w)}
            className={`greek rounded-lg border px-2 py-0.5 transition ${w === sel ? "border-accent bg-accent-soft text-accent" : "border-line hover:border-accent"}`}
          >
            {strip(w.text)}
          </button>
        ))}
      </div>
      {sel && (
        <div className="mt-3 rounded-2xl border border-line bg-bg/70 p-4">
          <p>
            <b className="greek !text-2xl">{lex?.l || strip(sel.text)}</b> <i className="text-muted">{lex?.t || sel.translit}</i>{" "}
            <span className="ml-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">{sel.strong}</span>
          </p>
          <p className="mt-1 text-sm">
            <b>Aqui:</b> {strip(sel.text)} = {parseGreekMorph(sel.morph).summary || sel.morph} · “{sel.pt || sel.gloss}”
          </p>
          {lex ? (
            <>
              <p className="mt-1 text-sm">
                <b>Sentido:</b> {lex.pt?.g || lex.g}
                {lex.pt?.def || lex.s?.def ? ` — ${(lex.pt?.def || lex.s?.def || "").slice(0, 180)}` : ""}
              </p>
              <p className="mt-1 text-xs text-muted">{lex.n} ocorrências no NT · Strong, Abbott-Smith e Dodson no estudo completo</p>
            </>
          ) : (
            <p className="mt-1 text-xs text-muted">Abrindo o léxico…</p>
          )}
        </div>
      )}
      <Cta href={`/estudo/joao/19?v=30&w=${encodeURIComponent(sel ? strip(sel.text) : "τετέλεσται")}`}>Abrir o estudo completo da palavra</Cta>
    </div>
  );
}

/* 3. contexto: um "quiz" de Romanos — toque para revelar */
function ContextPreview({ rom }: { rom: RomContext }) {
  const [open, setOpen] = useState<number[]>([]);
  const qs: [string, string][] = [
    ["Quem escreveu Romanos?", rom.autor],
    ["Quando e onde?", rom.data],
    ["Para quem?", rom.destinatarios],
  ];
  return (
    <div>
      <p className="text-sm text-muted">Toque nas perguntas para revelar a resposta (do contexto histórico de Romanos no app).</p>
      <ul className="mt-3 space-y-2">
        {qs.map(([q, a], i) => (
          <li key={q}>
            <button
              onClick={() => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))}
              className="w-full rounded-xl border border-line px-3 py-2.5 text-left hover:border-accent"
              aria-expanded={open.includes(i)}
            >
              <span className="flex items-center justify-between gap-2 font-semibold">
                {q} <span className="text-accent">{open.includes(i) ? "−" : "+"}</span>
              </span>
              {open.includes(i) && <span className="rise mt-1 block text-sm text-muted">{a}</span>}
            </button>
          </li>
        ))}
      </ul>
      <Cta href="/estudo/romanos/1?v=1&aba=contexto">Ver o contexto completo de Romanos</Cta>
    </div>
  );
}

/* 4. leitura reformada: uma citação do Estudo de hoje (comentário traduzido) */
function ReformedPreview() {
  const [d, setD] = useState<Devocional | null>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = todayNY();
    const item = [...DEV_INDEX].reverse().find((x) => x.date <= t) || DEV_INDEX[0];
    fetch(`/data/devocional/${item.date}.json`)
      .then((r) => r.json())
      .then(setD)
      .catch(() => {});
  }, []);
  if (!d) return <Loading />;
  const cs = d.tradicao.comentarios;
  const c = cs[i % cs.length];
  return (
    <div>
      <p className="text-sm text-muted">Do Estudo do dia ({d.leitura.rotulo}). Toque em “outro” para ouvir mais um autor.</p>
      <figure key={i} className="rise mt-3 rounded-2xl border-l-4 border-gold bg-bg/70 p-4">
        <blockquote className="font-reading !text-base leading-relaxed">“{c.pt}”</blockquote>
        <figcaption className="mt-2 text-sm font-semibold">
          {c.autor},{" "}
          <span className="font-normal text-muted">
            {c.obra} ({c.rotulo})
          </span>
        </figcaption>
      </figure>
      <div className="mt-2 flex gap-2">
        {cs.length > 1 && (
          <button onClick={() => setI(i + 1)} className="rounded-full border border-line px-3 py-1 text-sm hover:border-accent">
            Outro ↻
          </button>
        )}
      </div>
      <Cta
        href={`${c.href.split("?")[0]}?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(c.href.split("?")[1] || "")), aba: "comentarios" })}`}
      >
        Ler os comentários completos
      </Cta>
    </div>
  );
}

/* 5. confissões: quem cita Rm 8:28 */
function ConfPreview() {
  const [items, setItems] = useState<{ id: string; k: string; title: string; label: string; text: string }[] | null>(null);
  const [sel, setSel] = useState(0);
  useEffect(() => {
    getConfIdx("Rom").then(async (idx) => {
      const seen = new Set<string>();
      const list = (idx["8:28"] || []).filter(([doc]) => !seen.has(doc) && seen.add(doc)).slice(0, 5);
      const out = await Promise.all(
        list.map(async ([doc, k]) => {
          const d = await getConfDoc(doc);
          const s = d.sections.find((x) => x.k === k);
          return {
            id: doc,
            k,
            title: d.title,
            label: s?.label || k,
            text: ((s?.q ? `${s.q} ${s.a}` : s?.text) || "").replace(/\[\d+\]/g, ""),
          };
        }),
      );
      setItems(out);
    });
  }, []);
  if (!items) return <Loading />;
  const it = items[sel];
  return (
    <div>
      <p className="text-sm text-muted">
        Romanos 8:28 — “todas as coisas cooperam para o bem daqueles que amam a Deus” — é texto-prova nestes documentos. Toque em um.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {items.map((x, i) => (
          <button
            key={x.id}
            onClick={() => setSel(i)}
            className={`rounded-full border px-3 py-1 text-sm ${i === sel ? "border-accent bg-accent-soft text-accent" : "border-line hover:border-accent"}`}
          >
            {x.title.replace(/ \(.*\)$/, "")}
          </button>
        ))}
      </div>
      {it && (
        <figure key={it.id} className="rise mt-3 rounded-2xl bg-bg/70 p-4 text-sm">
          <figcaption className="font-semibold">
            {it.title} · {it.label} <span className="font-normal text-muted">(original em inglês)</span>
          </figcaption>
          <blockquote className="mt-1 italic leading-relaxed text-muted">{it.text.length > 320 ? it.text.slice(0, 320) + "…" : it.text}</blockquote>
        </figure>
      )}
      <Cta href="/estudo/romanos/8?v=28&aba=confissoes">Ver todas as confissões que citam Rm 8:28</Cta>
    </div>
  );
}

/* 6. referências cruzadas de Jo 3:16 (toque para ler o texto) */
function XrefPreview() {
  const [refs, setRefs] = useState<[string, number][] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState<Record<string, string>>({});
  useEffect(() => {
    getXrefs("Jhn").then((x) => setRefs((x["3:16"] || []).slice(0, 5)));
  }, []);
  async function show(r: string) {
    setOpen(open === r ? null : r);
    if (text[r]) return;
    const [b, c, v] = r.split("-")[0].split(".");
    const ch = await getChapterText("blivre", b, +c).catch(() => [] as string[]);
    const t = (ch[+v - 1] || "").replace(/[¶[\]]/g, "").trim();
    setText((x) => ({ ...x, [r]: t }));
  }
  if (!refs) return <Loading />;
  return (
    <div>
      <p className="text-sm text-muted">João 3:16 e os textos que mais o explicam (votos do OpenBible). Toque para ler.</p>
      <ul className="mt-3 space-y-1.5">
        {refs.map(([r, n]) => {
          const { label, passage } = osisToLabel(r);
          return (
            <li key={r}>
              <button
                onClick={() => show(r)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-left hover:border-accent"
                aria-expanded={open === r}
              >
                <b>{label}</b> <span className="text-xs text-muted">{n} votos</span>
              </button>
              {open === r && (
                <p className="rise px-3 pt-1.5 font-reading !text-[0.95rem]">
                  {text[r] ?? "…"}{" "}
                  {passage && (
                    <Link href={passageHref(passage)} className="font-sans text-sm text-accent hover:underline">
                      abrir
                    </Link>
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">No estudo você também escreve notas em cada passagem — no aparelho ou na sua conta.</p>
      <Cta href="/estudo/joao/3?v=16&aba=referencias">Ver todas as referências de Jo 3:16</Cta>
    </div>
  );
}

/* 7. Septuaginta: Is 7:14 — hebraico ‘almah × grego parthenos */
function LxxPreview() {
  const [he, setHe] = useState<Word[] | null>(null);
  const [gr, setGr] = useState<string>("");
  useEffect(() => {
    getOrig("Isa", 7).then((o) => setHe(toWords("he", o.v["14"])));
    getLxx("Isa").then((l) => setGr(l.g[6]?.[14] || ""));
  }, []);
  if (!he) return <Loading />;
  const parts = gr.split(/(παρθένος)/);
  return (
    <div>
      <p className="text-sm text-muted">
        Isaías 7:14 — a profecia do Emanuel em hebraico e na Septuaginta, a tradução grega que os apóstolos citavam (Mt 1:23).
      </p>
      <div className="mt-3 space-y-3">
        <div className="rounded-xl bg-bg/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Hebraico (Códice de Leningrado)</p>
          <p dir="rtl" className="hebrew mt-1 !text-xl">
            {he.map((w, i) => (
              <span key={i} className={w.strong === "H5959" ? "rounded bg-hl px-1" : ""}>
                {strip(w.text)}{" "}
              </span>
            ))}
          </p>
          <p className="text-sm">
            <b className="hebrew !text-lg">עַלְמָה</b> <i>‘almah</i>: “moça, jovem (em idade de casar)”
          </p>
        </div>
        <div className="rounded-xl bg-bg/70 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Grego (Septuaginta)</p>
          <p className="greek mt-1 !text-base">
            {parts.map((p, i) =>
              p === "παρθένος" ? (
                <mark key={i} className="rounded bg-hl px-1 text-ink">
                  {p}
                </mark>
              ) : (
                <span key={i}>{p}</span>
              ),
            )}
          </p>
          <p className="text-sm">
            <b className="greek">παρθένος</b> <i>parthenos</i>: “virgem” — a palavra que Mateus cita.
          </p>
        </div>
      </div>
      <Cta href="/estudo/isaias/7?v=14&aba=lxx">Comparar no estudo</Cta>
    </div>
  );
}

/* 8. mapa de João 19 */
function MapPreview() {
  const [pl, setPl] = useState<Place[] | null>(null);
  useEffect(() => {
    Promise.all([getChMeta("Jhn"), getPlaces()]).then(([m, places]) => {
      const ids = new Set(m["19"]?.pl || []);
      setPl(places.filter((p) => ids.has(p.id) && p.lat !== null && p.lon !== null));
    });
  }, []);
  if (!pl) return <Loading />;
  return (
    <div>
      <p className="text-sm text-muted">Os lugares de João 19 — Gábata, o Gólgota, Arimateia… Toque num marcador.</p>
      <div className="mt-3 overflow-hidden rounded-xl">
        <BibleMap
          height={220}
          markers={pl.map((p) => ({
            id: p.id,
            lat: p.lat!,
            lon: p.lon!,
            label: ptName(p.n),
            sub: "",
            href: `/lugares/${p.id}`,
            strong: true,
          }))}
        />
      </div>
      <p className="mt-2 text-sm text-muted">Cada capítulo também mostra a época na linha do tempo e as pessoas que aparecem nele (3.068 com genealogia).</p>
      <Cta href="/estudo/joao/19?v=17&aba=mapa">Abrir o mapa de João 19</Cta>
    </div>
  );
}

/* 9. biblioteca: quem cita Rm 8:28 */
function LibPreview() {
  const [list, setList] = useState<{ w: LibWork; s: number }[] | null>(null);
  useEffect(() => {
    Promise.all([getLibWorks(), getLibIdx("Rom")]).then(([works, idx]) => {
      const seen = new Set<number>();
      const out: { w: LibWork; s: number }[] = [];
      for (const [wi, s] of idx["8:28"] || []) if (!seen.has(wi) && works[wi]) (seen.add(wi), out.push({ w: works[wi], s }));
      setList(out.slice(0, 8));
    });
  }, []);
  if (!list) return <Loading />;
  return (
    <div>
      <p className="text-sm text-muted">Obras integrais de domínio público que citam Romanos 8:28. Toque para abrir o trecho exato.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {list.map(({ w, s }) => (
          <li key={w.id}>
            <Link href={`/biblioteca/${w.id}/${s}`} className="block h-full rounded-xl border border-line px-3 py-2 hover:border-accent">
              <span className="block text-sm font-semibold leading-snug">{w.title}</span>
              <span className="block text-xs text-muted">
                {w.author} · {w.year}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Cta href="/biblioteca">Abrir a biblioteca</Cta>
    </div>
  );
}

export function ResourceExplorer({ rom }: { rom: RomContext }) {
  const [sel, setSel] = useState("palavras");
  const r = RESOURCES.find((x) => x.id === sel)!;
  const preview =
    sel === "original" ? (
      <OriginalPreview />
    ) : sel === "palavras" ? (
      <WordPreview />
    ) : sel === "contexto" ? (
      <ContextPreview rom={rom} />
    ) : sel === "reformada" ? (
      <ReformedPreview />
    ) : sel === "confissoes" ? (
      <ConfPreview />
    ) : sel === "referencias" ? (
      <XrefPreview />
    ) : sel === "lxx" ? (
      <LxxPreview />
    ) : sel === "mapas" ? (
      <MapPreview />
    ) : (
      <LibPreview />
    );
  return (
    <section aria-labelledby="experimente" className="mt-12">
      <h2 id="experimente" className="font-serif text-2xl font-extrabold tracking-tight">
        Experimente agora
      </h2>
      <p className="mt-1 text-sm text-muted">Escolha um recurso e mexa na prévia — tudo aqui vem do próprio app.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[17rem_1fr]">
        <div role="tablist" aria-label="Recursos" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
          {RESOURCES.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={x.id === sel}
              onClick={() => setSel(x.id)}
              className={`flex shrink-0 items-center gap-3 rounded-2xl border px-3 py-2 text-left transition lg:py-2.5 ${
                x.id === sel ? "border-accent bg-accent-soft text-accent shadow-sm" : "border-line bg-panel hover:border-accent"
              }`}
            >
              <x.Icon className="h-5 w-5 shrink-0" />
              <span>
                <span className="block whitespace-nowrap text-sm font-semibold lg:whitespace-normal">{x.t}</span>
                <span className="hidden text-xs text-muted lg:block">{x.d}</span>
              </span>
            </button>
          ))}
        </div>
        <div role="tabpanel" aria-label={r.t} className="min-w-0 rounded-3xl border border-line bg-panel p-4 shadow-sm sm:p-6">
          <h3 className="mb-2 flex items-center gap-2 font-serif text-xl font-extrabold tracking-tight">
            <r.Icon className="h-5 w-5 text-accent" /> {r.t}
          </h3>
          <div key={sel} className="rise">
            {preview}
          </div>
        </div>
      </div>
    </section>
  );
}
