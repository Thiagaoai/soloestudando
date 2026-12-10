"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BOOK_BY_ID, formatPassage, nextChapter, passageHref, prevChapter, type Passage } from "@/lib/books";
import { getLxx, getOrig, getText, VERSIONS, type LxxBook, type OrigChapter, type VersionKey } from "@/lib/data";
import { toWords, stripCantillation, type Word } from "@/lib/words";
import { usePrefs } from "@/lib/prefs";
import { HL_COLORS, setHighlight, useHighlights } from "@/lib/highlights";
import { WordPanel } from "./WordPanel";
import { ContextPanel } from "./ContextPanel";
import { CommentaryPanel } from "./CommentaryPanel";
import { ConfessionPanel } from "./ConfessionPanel";
import { XrefPanel } from "./XrefPanel";
import { NotesPanel } from "./NotesPanel";
import { VariantsPanel } from "./VariantsPanel";
import { LxxPanel } from "./LxxPanel";
import { MapPanel } from "./MapPanel";
import { LibraryPanel } from "./LibraryPanel";
import { AssistantPanel } from "./AssistantPanel";
import { TimelinePanel } from "./TimelinePanel";

type Tab = "palavra" | "contexto" | "comentarios" | "confissoes" | "referencias" | "variantes" | "lxx" | "mapa" | "tempo" | "biblioteca" | "ia" | "notas";

export function StudyView({ bookId, chapter, vStart, vEnd }: { bookId: string; chapter: number; vStart?: number; vEnd?: number }) {
  const book = BOOK_BY_ID[bookId];
  const router = useRouter();
  const [prefs, setPrefs] = usePrefs();
  const [texts, setTexts] = useState<Partial<Record<VersionKey, string[]>>>({});
  const [orig, setOrig] = useState<OrigChapter | null>(null);
  const [lxx, setLxx] = useState<LxxBook | null>(null);
  const [selWord, setSelWord] = useState<{ word: Word; verse: number } | null>(null);
  const [tab, setTab] = useState<Tab>("contexto");
  const [sheet, setSheet] = useState(false); // painel em tela cheia no celular
  const highlights = useHighlights();
  const scrolled = useRef<string>("");

  const passage: Passage = { book, chapter, vStart, vEnd };
  const verseCount = book.verses[chapter - 1];
  const focusStart = vStart ?? 1;
  const focusEnd = vEnd ?? (vStart ? vStart : verseCount);

  useEffect(() => {
    let alive = true;
    setTexts({});
    setOrig(null);
    setSelWord(null);
    for (const v of VERSIONS) {
      getText(v.key, bookId)
        .then((d) => alive && setTexts((t) => ({ ...t, [v.key]: d[chapter - 1] || [] })))
        .catch(() => {});
    }
    if (book.testament === "AT" && prefs.showLxx) getLxx(bookId).then((d) => alive && setLxx(d)).catch(() => {});
    getOrig(bookId, chapter)
      .then((d) => alive && setOrig(d))
      .catch(() => alive && setOrig({ lang: book.testament === "AT" ? "he" : "gr", v: {} }));
    return () => {
      alive = false;
    };
  }, [bookId, chapter, book.testament, prefs.showLxx]);

  // rola até o versículo em foco
  useEffect(() => {
    const key = `${bookId}.${chapter}.${vStart ?? ""}`;
    if (!vStart || !texts.blivre || scrolled.current === key) return;
    scrolled.current = key;
    const el = document.getElementById(`v${vStart}`);
    if (el) el.scrollIntoView({ block: vStart > 1 ? "center" : "start", behavior: "smooth" });
  }, [texts.blivre, vStart, bookId, chapter]);

  const words = useMemo(() => {
    const m: Record<number, Word[]> = {};
    if (!orig) return m;
    for (const [v, ws] of Object.entries(orig.v)) m[+v] = toWords(orig.lang, ws);
    return m;
  }, [orig]);

  const lang = orig?.lang ?? (book.testament === "AT" ? "he" : "gr");
  const hasTitle = lang === "he" && words[0]?.length > 0;
  const verseNums = useMemo(() => {
    const n = [] as number[];
    if (hasTitle) n.push(0);
    for (let i = 1; i <= verseCount; i++) n.push(i);
    return n;
  }, [verseCount, hasTitle]);

  const prev = prevChapter(book, chapter);
  const next = nextChapter(book, chapter);

  function selectVerse(v: number, shift: boolean) {
    if (v === 0) return;
    let s = v,
      e = v;
    if (shift && vStart) {
      s = Math.min(vStart, v);
      e = Math.max(vEnd ?? vStart, v);
    } else if (vStart === v && (vEnd ?? v) === v) {
      router.replace(passageHref({ book, chapter }), { scroll: false });
      return;
    }
    router.replace(passageHref({ book, chapter, vStart: s, vEnd: e }), { scroll: false });
  }

  function openWord(word: Word, verse: number) {
    setSelWord({ word, verse });
    setTab("palavra");
    setSheet(true);
  }

  const edition = prefs.edition;
  const visibleWords = (v: number) => (words[v] || []).filter((w) => w.lang === "he" || (edition === "tr" ? w.inTR : w.inNA));
  const verseDiffers = (v: number) => lang === "gr" && (words[v] || []).some((w) => w.differs && /[NK]/.test((w.type || "").replace(/[^A-Z()]/g, "")));

  const cols: { key: string; label: string }[] = [];
  if (prefs.showBlivre) cols.push({ key: "blivre", label: "Bíblia Livre" });
  if (prefs.showBpm) cols.push({ key: "bpm", label: "BPM" });
  if (prefs.showKjv) cols.push({ key: "kjv", label: "KJV" });
  if (prefs.showOrig && prefs.mode === "paralelo") cols.push({ key: "orig", label: lang === "he" ? "Hebraico (WLC)" : edition === "tr" ? "Grego (TR 1894)" : "Grego (NA28/SBL)" });
  if (lang === "he" && prefs.showLxx && prefs.mode === "paralelo") cols.push({ key: "lxx", label: "Septuaginta (LXX)" });

  const TABS: { id: Tab; label: string }[] = [
    { id: "palavra", label: "Palavra" },
    { id: "contexto", label: "Contexto" },
    { id: "mapa", label: "Mapa" },
    { id: "tempo", label: "Tempo" },
    { id: "comentarios", label: "Comentários" },
    { id: "confissoes", label: "Confissões" },
    { id: "biblioteca", label: "Biblioteca" },
    { id: "referencias", label: "Referências" },
    ...(lang === "gr" ? [{ id: "variantes" as Tab, label: "TR × Crítico" }] : [{ id: "lxx" as Tab, label: "LXX" }]),
    { id: "ia", label: "Assistente IA" },
    { id: "notas", label: "Notas" },
  ];

  const focusLabel = formatPassage({ book, chapter, vStart: focusStart, vEnd: focusEnd });

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-4">
      {/* cabeçalho da passagem */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {prev ? (
          <Link href={passageHref(prev)} className="rounded border border-line px-2.5 py-1 text-sm hover:bg-accent-soft" title={formatPassage(prev)}>
            ‹ <span className="hidden sm:inline">{formatPassage(prev, true)}</span>
          </Link>
        ) : (
          <span />
        )}
        <h1 className="font-serif text-2xl font-semibold">
          <Link href={`/livros/${book.slug}`} className="hover:text-accent">
            {book.pt}
          </Link>{" "}
          {chapter}
          {vStart ? <span className="text-accent">:{vStart}{vEnd && vEnd !== vStart ? `-${vEnd}` : ""}</span> : null}
        </h1>
        {next ? (
          <Link href={passageHref(next)} className="rounded border border-line px-2.5 py-1 text-sm hover:bg-accent-soft" title={formatPassage(next)}>
            <span className="hidden sm:inline">{formatPassage(next, true)}</span> ›
          </Link>
        ) : null}
        <ChapterPicker bookId={bookId} chapter={chapter} />
        <div className="ml-auto flex flex-wrap items-center gap-1.5 text-xs no-print">
          <Toggle on={prefs.mode === "interlinear"} onClick={() => setPrefs({ mode: prefs.mode === "interlinear" ? "paralelo" : "interlinear" })}>
            Interlinear
          </Toggle>
          <Toggle on={prefs.showBlivre} onClick={() => setPrefs({ showBlivre: !prefs.showBlivre })}>BLIVRE</Toggle>
          <Toggle on={prefs.showBpm} onClick={() => setPrefs({ showBpm: !prefs.showBpm })}>BPM</Toggle>
          <Toggle on={prefs.showKjv} onClick={() => setPrefs({ showKjv: !prefs.showKjv })}>KJV</Toggle>
          <Toggle on={prefs.showOrig} onClick={() => setPrefs({ showOrig: !prefs.showOrig })}>{lang === "he" ? "Hebraico" : "Grego"}</Toggle>
          {lang === "gr" && (
            <select
              value={edition}
              onChange={(e) => setPrefs({ edition: e.target.value as "na" | "tr" })}
              className="rounded border border-line bg-panel px-1.5 py-1"
              title="Edição do texto grego"
            >
              <option value="na">Texto crítico (NA28)</option>
              <option value="tr">Textus Receptus (1894)</option>
            </select>
          )}
          {lang === "he" && (
            <Toggle on={prefs.showLxx} onClick={() => setPrefs({ showLxx: !prefs.showLxx })}>
              LXX
            </Toggle>
          )}
          {lang === "he" && (
            <Toggle on={prefs.cantillation} onClick={() => setPrefs({ cantillation: !prefs.cantillation })}>
              Acentos
            </Toggle>
          )}
          {vStart && (
            <span className="flex items-center gap-0.5 rounded border border-line px-1 py-0.5" title="Destacar os versículos em foco">
              {Object.entries(HL_COLORS).map(([name, c]) => (
                <button
                  key={name}
                  aria-label={`Destacar em ${name}`}
                  onClick={() => setHighlight(bookId, chapter, range(focusStart, focusEnd), name)}
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ background: c }}
                />
              ))}
              <button aria-label="Remover destaque" onClick={() => setHighlight(bookId, chapter, range(focusStart, focusEnd), null)} className="px-1 text-muted">
                ✕
              </button>
            </span>
          )}
          <Link
            href={`/imprimir?ref=${bookId}.${chapter}${vStart ? `.${vStart}-${vEnd ?? vStart}` : ""}`}
            className="rounded border border-line px-2 py-1 hover:bg-accent-soft"
            title="Exportar o estudo (imprimir / salvar PDF)"
          >
            ⎙ PDF
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* texto */}
        <section className="min-w-0 rounded-xl border border-line bg-panel">
          {cols.length > 0 && prefs.mode === "paralelo" && (
            <div
              className="sticky top-[49px] z-10 hidden gap-4 border-b border-line bg-panel/95 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted backdrop-blur md:grid"
              style={{ gridTemplateColumns: `2rem repeat(${cols.length}, minmax(0,1fr))` }}
            >
              <span />
              {cols.map((c) => (
                <span key={c.key} className={c.key === "orig" && lang === "he" ? "text-right" : ""}>
                  {c.label}
                </span>
              ))}
            </div>
          )}
          {!texts.blivre && <p className="p-6 text-muted">Carregando…</p>}
          <ol className="divide-y divide-line/60">
            {texts.blivre &&
              verseNums.map((v) => {
                const inFocus = vStart ? v >= focusStart && v <= focusEnd : false;
                const hl = highlights[`${bookId}.${chapter}.${v}`];
                return (
                  <li
                    key={v}
                    id={`v${v}`}
                    className={`scroll-mt-28 px-3 py-2.5 sm:px-4 ${inFocus ? "verse-hl" : ""}`}
                    style={hl && !inFocus ? { boxShadow: `inset 4px 0 0 ${HL_COLORS[hl]}`, background: `${HL_COLORS[hl]}40` } : hl ? { boxShadow: `inset 4px 0 0 ${HL_COLORS[hl]}` } : undefined}
                  >
                    {prefs.mode === "paralelo" ? (
                      <div className="grid gap-x-4 gap-y-1.5 md:grid-cols-[2rem_repeat(var(--n),minmax(0,1fr))]" style={{ ["--n" as string]: cols.length }}>
                        <VerseNum v={v} onClick={(e) => selectVerse(v, e.shiftKey)} differs={verseDiffers(v)} />
                        {cols.map((c) =>
                          v === 0 && c.key !== "orig" && c.key !== "lxx" ? (
                            <span key={c.key} className="hidden md:block" />
                          ) : c.key === "lxx" ? (
                            <LxxCell key="lxx" g={lxx?.g[chapter - 1]?.[v]} e={lxx?.e[chapter - 1]?.[v]} lab={lxx?.map[`${chapter}:${v}`]} loaded={!!lxx} />
                          ) : c.key === "orig" ? (
                            <OrigLine
                              key={c.key}
                              lang={lang}
                              words={visibleWords(v)}
                              cantillation={prefs.cantillation}
                              selected={selWord?.verse === v ? selWord.word.index : -1}
                              onWord={(w) => openWord(w, v)}
                            />
                          ) : (
                            <VerseText key={c.key} text={v === 0 ? "" : texts[c.key as VersionKey]?.[v - 1]} lang={c.key === "kjv" ? "en" : "pt"} label={c.label} />
                          ),
                        )}
                      </div>
                    ) : (
                      <div>
                        <div className="mb-1.5 flex items-baseline gap-2">
                          <VerseNum v={v} onClick={(e) => selectVerse(v, e.shiftKey)} differs={verseDiffers(v)} />
                          {prefs.showBlivre && v > 0 && <VerseText text={texts.blivre?.[v - 1]} lang="pt" />}
                        </div>
                        <Interlinear
                          lang={lang}
                          words={visibleWords(v)}
                          cantillation={prefs.cantillation}
                          selected={selWord?.verse === v ? selWord.word.index : -1}
                          onWord={(w) => openWord(w, v)}
                        />
                        {prefs.showKjv && v > 0 && (
                          <div className="mt-1.5 pl-8">
                            <VerseText text={texts.kjv?.[v - 1]} lang="en" />
                          </div>
                        )}
                        {prefs.showBpm && v > 0 && (
                          <div className="mt-1 pl-8 text-muted">
                            <VerseText text={texts.bpm?.[v - 1]} lang="pt" />
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
          </ol>
          <div className="flex justify-between border-t border-line px-4 py-3 text-sm no-print">
            {prev ? <Link href={passageHref(prev)} className="text-accent hover:underline">‹ {formatPassage(prev)}</Link> : <span />}
            {next ? <Link href={passageHref(next)} className="text-accent hover:underline">{formatPassage(next)} ›</Link> : <span />}
          </div>
        </section>

        {/* painel de estudo */}
        <aside
          className={`print-full min-w-0 ${
            sheet ? "fixed inset-0 z-40 flex flex-col bg-bg lg:static lg:z-auto" : "hidden lg:block"
          } lg:sticky lg:top-[60px] lg:max-h-[calc(100vh-72px)]`}
        >
          <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel">
            <div className="flex items-center border-b border-line no-print">
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-2 py-1.5 scrollbar-thin">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`shrink-0 rounded px-2.5 py-1 text-sm ${tab === t.id ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
              <button className="shrink-0 px-3 py-1.5 text-muted lg:hidden" onClick={() => setSheet(false)} aria-label="Fechar">
                ✕
              </button>
            </div>
            <div className="text-xs text-muted px-3 pt-2 no-print">
              Foco: <b className="text-ink">{focusLabel}</b>
              {!vStart && <span> — clique no número de um versículo para focar (Shift+clique para um intervalo)</span>}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3 scrollbar-thin">
              {tab === "palavra" &&
                (selWord ? (
                  <WordPanel word={selWord.word} refLabel={`${book.abbr} ${chapter}:${selWord.verse}`} bookId={bookId} chapter={chapter} />
                ) : (
                  <p className="text-sm text-muted">Clique em qualquer palavra hebraica ou grega para ver lema, transliteração, Strong, morfologia, definição e todas as ocorrências.</p>
                ))}
              {tab === "contexto" && <ContextPanel bookId={bookId} chapter={chapter} />}
              {tab === "comentarios" && <CommentaryPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "confissoes" && <ConfessionPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "referencias" && <XrefPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "ia" && <AssistantPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "biblioteca" && <LibraryPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "mapa" && <MapPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "tempo" && <TimelinePanel bookId={bookId} chapter={chapter} />}
              {tab === "lxx" && <LxxPanel bookId={bookId} chapter={chapter} vStart={focusStart} vEnd={focusEnd} />}
              {tab === "variantes" && <VariantsPanel words={words} vStart={focusStart} vEnd={focusEnd} onWord={(w, v) => openWord(w, v)} />}
              {tab === "notas" && <NotesPanel passage={{ book, chapter, vStart, vEnd }} />}
            </div>
          </div>
        </aside>
      </div>

      {/* atalhos do painel no celular */}
      <div className="fixed bottom-3 left-1/2 z-30 flex max-w-[94vw] -translate-x-1/2 gap-1 overflow-x-auto rounded-full border border-line bg-panel/95 p-1 shadow-lg backdrop-blur scrollbar-thin lg:hidden no-print">
        {TABS.filter((t) => t.id !== "palavra" || selWord).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              setSheet(true);
            }}
            className="shrink-0 rounded-full px-2.5 py-1.5 text-xs text-muted hover:bg-accent-soft"
          >
            {t.label}
          </button>
        ))}
      </div>
      <span className="hidden">{passage.book.id}</span>
    </div>
  );
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded border px-2 py-1 ${on ? "border-accent bg-accent-soft text-accent" : "border-line text-muted hover:bg-accent-soft"}`}
      aria-pressed={on}
    >
      {children}
    </button>
  );
}

function VerseNum({ v, onClick, differs }: { v: number; onClick: (e: React.MouseEvent) => void; differs?: boolean }) {
  return (
    <button
      onClick={onClick}
      className="relative min-w-8 shrink-0 text-left font-sans text-xs font-semibold text-accent hover:underline"
      title={v === 0 ? "Título (sobrescrito)" : "Focar este versículo (Shift+clique: intervalo)"}
    >
      {v === 0 ? "título" : v}
      {differs && <span className="ml-0.5 align-super text-[9px] text-gold" title="Diferença entre TR e texto crítico">≠</span>}
    </button>
  );
}

function VerseText({ text, lang, label }: { text?: string; lang: "pt" | "en"; label?: string }) {
  if (text === undefined) return <span className="text-muted">…</span>;
  let clean = text.replace(/^¶\s*/, "").replace(/¶/g, "");
  // Bíblia Livre: palavras implícitas entre colchetes -> itálico (como a KJV)
  if (lang === "pt") clean = clean.replace(/\[\s*([^\]]*?)\s*\]/g, "‹$1›").replace(/\s+([,.;:!?)])/g, "$1").replace(/\(\s+/g, "(");
  const parts = clean.split(/(‹[^›]*›)/g);
  return (
    <p className="font-reading" lang={lang}>
      {label && <span className="mr-1 text-[10px] font-sans uppercase tracking-wide text-muted md:hidden">{label}</span>}
      {parts.map((p, i) => (p.startsWith("‹") ? <i key={i} className="text-muted">{p.slice(1, -1)}</i> : <span key={i}>{p}</span>))}
      {!clean && <span className="text-muted">—</span>}
    </p>
  );
}

function LxxCell({ g, e, lab, loaded }: { g?: string; e?: string; lab?: string; loaded: boolean }) {
  if (!loaded) return <p className="text-sm text-muted">…</p>;
  if (!g) return <p className="text-xs text-muted">— (sem paralelo direto na LXX)</p>;
  return (
    <p className="greek !text-[1.05rem]" lang="grc" title={e}>
      {lab && <span className="mr-1 font-sans text-[10px] text-gold">LXX {lab}</span>}
      {g}
    </p>
  );
}

function OrigLine({ lang, words, cantillation, selected, onWord }: { lang: "he" | "gr"; words: Word[]; cantillation: boolean; selected: number; onWord: (w: Word) => void }) {
  if (!words.length) return <p className="text-muted text-sm">—</p>;
  return (
    <p className={lang === "he" ? "hebrew" : "greek"} lang={lang === "he" ? "he" : "grc"}>
      {words.map((w) => (
        <span key={w.index}>
          <button
            onClick={() => onWord(w)}
            className={`rounded px-0.5 hover:bg-accent-soft ${selected === w.index ? "bg-accent-soft text-accent" : ""} ${
              w.differs ? "underline decoration-gold decoration-dotted underline-offset-4" : ""
            }`}
            title={`${w.translit} — ${w.gloss} (${w.strong})`}
          >
            {lang === "he" && !cantillation ? stripCantillation(w.text) : w.text}
          </button>{" "}
        </span>
      ))}
    </p>
  );
}

function Interlinear({ lang, words, cantillation, selected, onWord }: { lang: "he" | "gr"; words: Word[]; cantillation: boolean; selected: number; onWord: (w: Word) => void }) {
  return (
    <div className={`flex flex-wrap gap-x-1.5 gap-y-2 ${lang === "he" ? "flex-row-reverse justify-start" : ""}`} dir="ltr">
      {words.map((w) => (
        <button
          key={w.index}
          onClick={() => onWord(w)}
          className={`flex min-w-[3.2rem] flex-col items-center rounded-md border px-1.5 py-1 text-center ${
            selected === w.index ? "border-accent bg-accent-soft" : "border-transparent hover:border-line hover:bg-accent-soft/60"
          } ${w.differs ? "outline outline-1 outline-dotted outline-gold" : ""}`}
        >
          <span className={lang === "he" ? "hebrew !text-[1.3rem] !leading-snug" : "greek"}>
            {lang === "he" && !cantillation ? stripCantillation(w.text) : w.text}
          </span>
          <span className="text-[11px] italic text-muted">{w.translit}</span>
          <span className="max-w-[9rem] text-[12px] leading-tight">{w.gloss.replace(/[<>]/g, "")}</span>
          <span className="text-[10px] text-accent">{w.strong}</span>
          <span className="text-[10px] text-muted">{lang === "he" ? w.morph.slice(1) : w.morph}</span>
        </button>
      ))}
    </div>
  );
}

function ChapterPicker({ bookId, chapter }: { bookId: string; chapter: number }) {
  const book = BOOK_BY_ID[bookId];
  const router = useRouter();
  return (
    <select
      value={chapter}
      onChange={(e) => router.push(passageHref({ book, chapter: +e.target.value }))}
      className="rounded border border-line bg-panel px-1.5 py-1 text-sm no-print"
      aria-label="Capítulo"
    >
      {Array.from({ length: book.chapters }, (_, i) => (
        <option key={i + 1} value={i + 1}>
          cap. {i + 1}
        </option>
      ))}
    </select>
  );
}
