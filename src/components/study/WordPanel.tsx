"use client";
import Link from "next/link";
import { Gloss } from "@/components/Glossary";
import { useEffect, useMemo, useState } from "react";
import { BOOKS, BOOK_BY_ID, parseStepRef, passageHref } from "@/lib/books";
import { getChMeta, getLex, getLexFamily, getOcc, getPeople, getPlaces, getText, normStrong, type FamWord, type LexEntry, type Person, type Place } from "@/lib/data";
import { ptName, ptPlaceType } from "@/data/names-pt";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";
import { lexHtml } from "@/lib/html";
import { shownGloss, type Word } from "@/lib/words";
import { tMorph, useLang, useT } from "@/lib/i18n";
import { LogosLexButtons, Pronounce } from "./Extras";
import { UbsEntry } from "./UbsEntry";
import { GrammarNote, useGrammarTerms } from "./GrammarNote";
import { LsjEntry } from "./LsjEntry";

export function WordPanel({ word, refLabel, bookId, chapter }: { word: Word; refLabel: string; bookId?: string; chapter?: number }) {
  const [strong, setStrong] = useState(word.strong);
  useEffect(() => {
    setStrong(word.strong);
  }, [word]);
  const morph = useMemo(() => (word.lang === "he" ? parseHebrewMorph(word.morph) : parseGreekMorph(word.morph)), [word]);
  const t = useT();
  const [uiLang] = useLang();
  const gTerms = useGrammarTerms(word.lang);
  const [gTerm, setGTerm] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs text-muted">{refLabel} · palavra {word.index + 1}</div>
        <div className={`flex items-center gap-2 ${word.lang === "he" ? "flex-row-reverse" : ""}`}>
          <span className={word.lang === "he" ? "hebrew text-right !text-3xl" : "greek !text-3xl"}>{word.text}</span>
          <Pronounce text={word.text} translit={word.translit} lang={word.lang} />
        </div>
        <div className="text-sm">
          <span className="italic">{word.translit}</span> — <span className="font-medium">“{shownGloss(word, uiLang)}”</span>
          <span className="text-muted text-xs"> ({uiLang === "pt" && word.pt ? `glosa contextual, tradução automática do inglês “${word.gloss.replace(/[<>]/g, "")}”` : t("glossNote")})</span>
        </div>
        {word.es && (
          <div className="text-sm text-muted">
            Espanhol: <span className="text-ink">{word.es}</span>
          </div>
        )}
      </div>

      {word.lang === "he" && word.segs.length > 1 && (
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Partes da palavra</h3>
          <ul className="space-y-1 text-sm">
            {word.segs.map((s, i) => {
              const m = parseHebrewMorph(s.morph);
              return (
                <li key={i} className="flex flex-wrap items-baseline gap-2">
                  <button
                    onClick={() => s.strong && setStrong(s.strong)}
                    className={`rounded px-1.5 py-0.5 text-xs ${s.strong === strong ? "bg-accent text-bg" : "bg-accent-soft text-accent"}`}
                  >
                    {s.strong || "—"}
                  </button>
                  <span>“{s.gloss}”</span>
                  <span className="text-muted text-xs">{m.summary.replace(/^.*?:\s*/, "")}</span>
                  {s.root && <span className="text-[10px] uppercase text-gold">raiz</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Morfologia<Gloss k="morph" /></h3>
        <div className="text-xs text-muted mb-1 font-mono">{word.morph}</div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          {morph.parts.map((p, i) => (
            <div key={i} className="contents">
              <dt className="text-muted">{tMorph(p.label, uiLang)}</dt>
              <dd>
                {gTerms.has(p.value) ? (
                  <button onClick={() => setGTerm(gTerm === p.value ? null : p.value)} className="underline decoration-dotted underline-offset-2 hover:text-accent">
                    {tMorph(p.value, uiLang)}
                  </button>
                ) : (
                  tMorph(p.value, uiLang)
                )}
              </dd>
            </div>
          ))}
        </dl>
        {gTerm && <GrammarNote term={gTerm} lang={word.lang} onClose={() => setGTerm(null)} />}
        {word.lang === "he" && word.segs.length > 1 && (
          <p className="mt-1 text-xs text-muted">{tMorph(morph.summary, uiLang)}</p>
        )}
      </div>

      {(word.variant || word.notes || (word.lang === "gr" && word.differs)) && (
        <div className="rounded-lg border border-gold/50 bg-hl/40 p-2 text-sm">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gold">Variante textual</h3>
          {word.lang === "gr" && (
            <p>
              {word.inNA && word.inTR && "Presente no texto crítico e no Textus Receptus"}
              {word.inNA && !word.inTR && "Presente no texto crítico (NA28), ausente no Textus Receptus"}
              {!word.inNA && word.inTR && "Presente no Textus Receptus (Scrivener 1894), ausente no texto crítico"}
              {!word.inNA && !word.inTR && "Presente apenas em outras edições"}
              {word.editions && <span className="block text-xs text-muted">Edições: {word.editions}</span>}
            </p>
          )}
          {word.variant && <p className="mt-1 text-xs">{word.variant}</p>}
          {word.notes && <p className="mt-1 text-xs text-muted">{word.notes.replace(/<\/?i>/g, "")}</p>}
          {word.lang === "he" && word.type && word.type !== "L" && <p className="text-xs text-muted">Tipo de texto: {hebTextType(word.type)}</p>}
        </div>
      )}

      {strong && <LexiconEntry strong={strong} onStrong={setStrong} bookId={bookId} chapter={chapter} />}
    </div>
  );
}

function hebTextType(t: string) {
  if (t.startsWith("Q")) return "Qere (leitura marginal dos escribas); entre parênteses, o Ketiv (texto escrito)";
  if (t.startsWith("X")) return "texto reconstruído a partir da LXX (BHS/BHK)";
  if (t.startsWith("R")) return "texto restaurado a partir de paralelos";
  return t;
}

export function LexiconEntry({ strong, onStrong, bookId, chapter }: { strong: string; onStrong: (s: string) => void; bookId?: string; chapter?: number }) {
  const [lex, setLex] = useState<{ key: string; entry: LexEntry } | null | undefined>(undefined);
  const [occ, setOcc] = useState<string[] | null>(null);
  const [inPt, setInPt] = useState(true);
  useEffect(() => {
    let alive = true;
    setLex(undefined);
    setOcc(null);
    getLex(strong).then((d) => alive && setLex(d));
    getOcc(strong).then((d) => alive && setOcc(d));
    return () => {
      alive = false;
    };
  }, [strong]);

  if (lex === undefined) return <p className="text-sm text-muted">Carregando léxico…</p>;
  if (lex === null) return <p className="text-sm text-muted">Sem verbete para {strong}.</p>;
  const e = lex.entry;
  const pt = inPt && e.pt ? e.pt : null;
  const v = pt
    ? { g: pt.g || e.g, def: pt.def || e.s?.def, der: pt.der || e.s?.der, dod: pt.dod || e.dod, bdb: pt.bdb || e.bdb, d: pt.d || e.d }
    : { g: e.g, def: e.s?.def, der: e.s?.der, dod: e.dod, bdb: e.bdb, d: e.d };
  const isHeb = lex.key.startsWith("H");
  // idioma do texto mostrado em cada léxico (o original é inglês; com "Português", tradução automática)
  const lng = pt ? " — tradução automática para o português" : " — em inglês";
  const derivLinks = (v.der || "").split(/(\b[HG]\d+\b)/g);
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className={isHeb ? "hebrew !text-2xl" : "greek !text-2xl"}>{e.l}</span>
          <span className="italic">{e.s?.xlit || e.t}</span>
          {e.s?.pron && <span className="text-xs text-muted">[{e.s.pron}]</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-bg">Strong {lex.key}</span>
          <span className="text-muted">{posLabel(e.m)}</span>
          <span className="text-muted">· {e.n.toLocaleString("pt-BR")} ocorrência{e.n === 1 ? "" : "s"}</span>
        </div>
        <p className="mt-1 text-sm">
          <span className="text-muted">Glosa:</span> <b>{v.g}</b> <span className="text-xs text-muted">({pt ? "tradução automática da glosa" : "inglês"}, Tyndale House/STEPBible)</span>
        </p>
        {e.pt && (
          <div className="mt-1.5 flex items-center gap-1 text-xs">
            <button onClick={() => setInPt(true)} className={`rounded-full border px-2 py-0.5 ${inPt ? "border-accent bg-accent-soft text-accent" : "border-line text-muted"}`}>
              Português <span className="opacity-70">(tradução automática)</span>
            </button>
            <button onClick={() => setInPt(false)} className={`rounded-full border px-2 py-0.5 ${!inPt ? "border-accent bg-accent-soft text-accent" : "border-line text-muted"}`}>
              Original (inglês)
            </button>
          </div>
        )}
        {e.r && <p className="text-xs text-muted">Relação: {e.r}</p>}
        {e.m.startsWith("N:") && bookId && chapter && <NameLinks bookId={bookId} chapter={chapter} name={e.g} />}
      </div>

      {e.s && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Dicionário de Strong (1890/1894){lng}<Gloss k="strong" /></h3>
          <p className="text-sm">{v.def}</p>
          {e.s.kjv && (
            <p className="mt-1 text-xs text-muted">
              Traduzido na KJV como: <span className="text-ink">{e.s.kjv}</span>
            </p>
          )}
          {v.der && (
            <p className="mt-1 text-xs text-muted">
              Etimologia:{" "}
              {derivLinks.map((p, i) =>
                /^[HG]\d+$/.test(p) ? (
                  <StrongLink key={i} code={p} onClick={() => onStrong(p)} />
                ) : (
                  <span key={i}>{p}</span>
                ),
              )}
            </p>
          )}
        </section>
      )}

      <UbsEntry strong={lex.key} />

      <LogosLexButtons lemma={e.l} lang={isHeb ? "he" : "gr"} />

      <Senses strongKey={lex.key} onStrong={onStrong} />

      {e.sr && e.sr.length > 0 && <SemanticRange sr={e.sr} />}

      {v.dod && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Léxico de Dodson (2010, domínio público){lng}</h3>
          <p className="text-sm">
            <b>{v.dod[0]}</b> — {v.dod[1]}
          </p>
        </section>
      )}

      {v.bdb && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Brown-Driver-Briggs (1906){lng}{e.twot && <span className="ml-2 normal-case">· TWOT {e.twot}</span>}
          </h3>
          <div className="lex-def bdb text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: lexHtml(v.bdb) }} />
        </section>
      )}

      {v.d && (
        <section>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            {isHeb ? `Definição${lng}` : <>Léxico de Abbott-Smith (1922){lng}<Gloss k="abbott" /></>}
          </h3>
          <div className="lex-def text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: lexHtml(v.d) }} />
        </section>
      )}

      {!isHeb && <LsjEntry strong={lex.key} />}
      {!isHeb && <OpenLexLinks strongKey={lex.key} />}

      {(e.fam || e.par || e.kid) && <Family e={e} isHeb={isHeb} current={lex.key} onStrong={onStrong} />}

      <Occurrences refs={occ} />
    </div>
  );
}

function NameLinks({ bookId, chapter, name }: { bookId: string; chapter: number; name: string }) {
  const [hits, setHits] = useState<{ pe: Person[]; pl: Place[] }>({ pe: [], pl: [] });
  useEffect(() => {
    let alive = true;
    Promise.all([getChMeta(bookId), getPeople(), getPlaces()]).then(([meta, people, places]) => {
      const m = meta[chapter];
      if (!m || !alive) return;
      const key = name.replace(/[()]/g, "").split(/[ ,;/]/)[0].toLowerCase();
      const ok = (n: string) => n.toLowerCase() === key || n.toLowerCase().startsWith(key + " ");
      setHits({
        pe: people.filter((p) => m.pe.includes(p.id) && ok(p.n)),
        pl: places.filter((p) => m.pl.includes(p.id) && ok(p.n)),
      });
    });
    return () => {
      alive = false;
    };
  }, [bookId, chapter, name]);
  if (!hits.pe.length && !hits.pl.length) return null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1 text-xs">
      <span className="text-muted">Quem/onde é:</span>
      {hits.pe.map((p) => (
        <Link key={p.id} href={`/pessoas/${p.id}`} className="rounded-full border border-gold bg-hl/40 px-2 py-0.5 hover:border-accent">
          👤 {ptName(p.n)} · {p.v.length} vv.
        </Link>
      ))}
      {hits.pl.map((p) => (
        <Link key={p.id} href={`/lugares/${p.id}`} className="rounded-full border border-gold bg-hl/40 px-2 py-0.5 hover:border-accent">
          📍 {ptName(p.n)} · {ptPlaceType(p.t)}
        </Link>
      ))}
    </div>
  );
}

function Senses({ strongKey, onStrong }: { strongKey: string; onStrong: (s: string) => void }) {
  const [fam, setFam] = useState<[string, LexEntry][]>([]);
  useEffect(() => {
    getLexFamily(strongKey).then(setFam);
  }, [strongKey]);
  if (fam.length < 2) return null;
  const total = fam.reduce((a, [, x]) => a + (x.n || 0), 0) || 1;
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Sentidos distintos deste número Strong (dStrong)<Gloss k="dstrong" /></h3>
      <ul className="space-y-0.5">
        {fam.map(([k, x]) => (
          <li key={k}>
            <button onClick={() => onStrong(k)} className={`flex w-full items-center gap-2 rounded px-1 text-left text-sm hover:bg-accent-soft/60 ${k === strongKey ? "font-semibold text-accent" : ""}`}>
              <span className="w-16 shrink-0 font-mono text-xs">{k}</span>
              <span className="min-w-0 flex-1 truncate">{x.g}</span>
              <span className="h-2 shrink-0 rounded bg-gold/70" style={{ width: `${Math.max(3, (x.n / total) * 35)}%` }} />
              <span className="w-10 text-right text-xs text-muted">{x.n}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-0.5 text-[11px] text-muted">Desambiguação de Tyndale House/STEPBible (sentidos e indivíduos homônimos).</p>
    </section>
  );
}

function SemanticRange({ sr }: { sr: [string, number][] }) {
  const max = sr[0][1];
  const total = sr.reduce((a, [, n]) => a + n, 0);
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Campo semântico — como é traduzida no contexto</h3>
      <ul className="space-y-0.5">
        {sr.map(([g, n]) => (
          <li key={g} className="flex items-center gap-2 text-sm">
            <span className="w-32 shrink-0 truncate" title={g}>{g}</span>
            <span className="h-2 shrink-0 rounded bg-accent/60" style={{ width: `${Math.max(3, (n / max) * 40)}%` }} />
            <span className="whitespace-nowrap text-xs text-muted">
              {n} <span className="text-[10px]">({Math.round((n / total) * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-0.5 text-[11px] text-muted">Glosas contextuais (inglês) de cada ocorrência no TAHOT/TAGNT, agrupadas.</p>
    </section>
  );
}

function Family({ e, isHeb, current, onStrong }: { e: LexEntry; isHeb: boolean; current: string; onStrong: (s: string) => void }) {
  const fam = e.fam;
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{isHeb ? "Raiz e família de palavras" : "Família de palavras (etimologia)"}</h3>
      {fam && (
        <div className="rounded-lg border border-line p-2">
          <FamNode w={fam.root} isHeb={isHeb} current={current} onStrong={onStrong} root />
          {fam.root.r && <div className="text-[11px] text-muted">raiz √{fam.root.r}</div>}
          {fam.m.length > 0 && (
            <ul className="ml-3 mt-1 space-y-0.5 border-l border-line pl-2">
              {fam.m.map((m, i) => (
                <li key={i}>
                  <FamNode w={m} isHeb={isHeb} current={current} onStrong={onStrong} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {e.par && e.par.length > 0 && (
        <div className="mt-2 text-xs">
          <span className="text-muted">Deriva de: </span>
          {e.par.map((p) => (
            <StrongChip key={p} code={p} onStrong={onStrong} />
          ))}
        </div>
      )}
      {e.kid && e.kid.length > 0 && (
        <div className="mt-1 text-xs">
          <span className="text-muted">Palavras derivadas: </span>
          {e.kid.map((p) => (
            <StrongChip key={p} code={p} onStrong={onStrong} />
          ))}
        </div>
      )}
    </section>
  );
}

function FamNode({ w, isHeb, current, onStrong, root }: { w: FamWord; isHeb: boolean; current: string; onStrong: (s: string) => void; root?: boolean }) {
  const active = w.s && normStrong(w.s) === normStrong(current);
  return (
    <button
      disabled={!w.s}
      onClick={() => w.s && onStrong(w.s)}
      className={`flex w-full flex-wrap items-baseline gap-2 rounded px-1 text-left hover:bg-accent-soft/60 disabled:hover:bg-transparent ${active ? "bg-accent-soft" : ""}`}
    >
      <span className={isHeb ? "hebrew !text-lg !leading-snug" : "greek !text-base"}>{w.w}</span>
      <span className="text-xs italic">{w.x}</span>
      <span className="text-xs">{w.def}</span>
      <span className="text-[10px] text-muted">{w.pos}</span>
      {w.s && <span className="font-mono text-[10px] text-accent">{w.s}</span>}
      {root && <span className="text-[10px] uppercase text-gold">raiz</span>}
    </button>
  );
}

function StrongChip({ code, onStrong }: { code: string; onStrong: (s: string) => void }) {
  const [x, setX] = useState<LexEntry | null>(null);
  useEffect(() => {
    getLex(code).then((d) => setX(d?.entry || null));
  }, [code]);
  return (
    <button onClick={() => onStrong(code)} className="mb-1 mr-1 inline-flex items-baseline gap-1 rounded-full border border-line px-2 py-0.5 hover:border-accent">
      <span className={code.startsWith("H") ? "hebrew !text-sm !leading-none" : "greek !text-sm !leading-none"}>{x?.l || ""}</span>
      <span>{x?.g || code}</span>
      <span className="font-mono text-[10px] text-muted">{code}</span>
    </button>
  );
}

function StrongLink({ code, onClick }: { code: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="font-mono text-accent underline" title="Abrir a raiz/etimologia">
      {code}
    </button>
  );
}

function posLabel(m: string) {
  const t = (m || "").split(":")[1] || "";
  const base = t.split("-")[0];
  const map: Record<string, string> = {
    V: "verbo", N: "substantivo", A: "adjetivo", Adv: "advérbio", Art: "artigo", Conj: "conjunção", Prep: "preposição",
    Intj: "interjeição", Part: "partícula", PerP: "pronome pessoal", DemP: "pronome demonstrativo", RelP: "pronome relativo",
    IntgP: "pronome interrogativo", Neg: "negação", Cond: "condicional",
  };
  const lang = m.startsWith("A:") ? "aramaico · " : m.startsWith("H:") ? "hebraico · " : m.startsWith("G:") ? "grego · " : m.startsWith("N:") ? "nome próprio · " : "";
  return lang + (map[base] || base);
}

function Occurrences({ refs }: { refs: string[] | null }) {
  const [openBook, setOpenBook] = useState<string | null>(null);
  const grouped = useMemo(() => {
    const g = new Map<string, string[]>();
    for (const r of refs || []) {
      const b = r.split(".")[0];
      if (!g.has(b)) g.set(b, []);
      g.get(b)!.push(r);
    }
    return [...g.entries()].sort((a, b) => BOOK_BY_ID[a[0]].n - BOOK_BY_ID[b[0]].n);
  }, [refs]);
  if (!refs) return <p className="text-sm text-muted">Carregando ocorrências…</p>;
  if (!refs.length) return null;
  const max = Math.max(...grouped.map(([, r]) => r.length));
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
        Ocorrências — {refs.length.toLocaleString("pt-BR")} versículo{refs.length === 1 ? "" : "s"} em {grouped.length} livro{grouped.length === 1 ? "" : "s"}
      </h3>
      <ul className="space-y-0.5">
        {grouped.map(([b, rs]) => (
          <li key={b}>
            <button onClick={() => setOpenBook(openBook === b ? null : b)} className="flex w-full items-center gap-2 text-left text-sm hover:bg-accent-soft/60 rounded px-1">
              <span className="w-12 shrink-0 text-xs text-muted">{BOOK_BY_ID[b].abbr}</span>
              <span className="h-2.5 rounded bg-accent/70" style={{ width: `${Math.max(4, (rs.length / max) * 100)}%`, maxWidth: "70%" }} />
              <span className="text-xs">{rs.length}</span>
            </button>
            {openBook === b && <OccList refs={rs} />}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-muted">Toque num livro para ver os versículos.</p>
      <span className="hidden">{BOOKS.length}</span>
    </section>
  );
}

function OccList({ refs }: { refs: string[] }) {
  const [texts, setTexts] = useState<string[][] | null>(null);
  const bookId = refs[0].split(".")[0];
  useEffect(() => {
    getText("blivre", bookId).then(setTexts).catch(() => setTexts([]));
  }, [bookId]);
  return (
    <ul className="my-1 ml-2 space-y-1 border-l border-line pl-2">
      {refs.slice(0, 200).map((r) => {
        const p = parseStepRef(r)!;
        const t = texts?.[p.chapter - 1]?.[(p.vStart || 1) - 1];
        return (
          <li key={r} className="text-xs">
            <Link href={passageHref(p)} className="font-semibold text-accent hover:underline">
              {p.chapter}:{p.vStart}
            </Link>{" "}
            <span className="font-reading !text-xs">{t ? (t.length > 140 ? t.slice(0, 140) + "…" : t) : ""}</span>
          </li>
        );
      })}
      {refs.length > 200 && <li className="text-xs text-muted">… e mais {refs.length - 200}</li>}
    </ul>
  );
}

/** Léxicos gregos clássicos de domínio público que não têm texto digital aberto e revisado para importar: só links. */
function OpenLexLinks({ strongKey }: { strongKey: string }) {
  const n = parseInt(strongKey.slice(1, 5), 10);
  const links: [string, string, string][] = [
    ["Thayer (1889)", `https://biblehub.com/thayers/${n}.htm`, "verbete pelo Strong (Bible Hub)"],
    ["Moulton-Milligan, Vocabulary of the Greek Testament (1914–1929)", "https://archive.org/details/vocabularyofgree00mouluoft", "fac-símile (papiros; ex.: recibos com τετέλεσται)"],
    ["Cremer, Biblico-Theological Lexicon (1895)", "https://archive.org/details/biblicotheologic00cremuoft", "fac-símile"],
    ["Trench, Synonyms of the New Testament (1880)", "https://archive.org/details/synonymsofnewtes00tren", "fac-símile"],
  ];
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Outros léxicos (domínio público, links externos, em inglês)</h3>
      <ul className="space-y-1 text-sm">
        {links.map(([t, href, note]) => (
          <li key={t}>
            <a href={href} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              {t} ↗
            </a>{" "}
            <span className="text-xs text-muted">· {note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-muted">
        Não estão dentro do app porque não há transcrição aberta e revisada (só OCR ou sites sem licença aberta). BDAG, TDNT, NIDNTT e HALOT têm
        direitos: só como referência.
      </p>
    </section>
  );
}
