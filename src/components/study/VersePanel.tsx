"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Book } from "@/lib/books";
import { formatPassage, passageHref } from "@/lib/books";
import { parseGreekMorph, parseHebrewMorph } from "@/lib/morph";
import { VerseActions } from "./VerseActions";
import { shownGloss, stripCantillation, type Word } from "@/lib/words";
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
import { ORIGINAL_CREDIT, passageLabel, tMorph, useLang, useT, type Lang } from "@/lib/i18n";
import { LogosLexButtons, Pronounce, logosPassage } from "./Extras";

export type PanelTab = "original" | "contexto" | "comentarios" | "confissoes" | "referencias" | "variantes" | "lxx" | "mapa" | "tempo" | "biblioteca" | "ia" | "notas";

/** Língua do versículo a partir da morfologia (TAHOT: prefixo H = hebraico, A = aramaico). */
export function verseLanguage(lang: "he" | "gr", ws: Word[], edition: "na" | "tr", t: (k: string) => string = (k) => k) {
  if (lang === "gr") return t(edition === "tr" ? "langGreekTR" : "langGreekNA");
  const aram = ws.filter((w) => w.morph.startsWith("A")).length;
  const name = !ws.length || aram === 0 ? "langHebrew" : aram === ws.length ? "langAramaic" : "langHebAram";
  return `${t(name)} · ${t("leningrad")}`;
}

type Props = {
  book: Book;
  chapter: number;
  vStart: number;
  vEnd: number;
  lang: "he" | "gr";
  edition: "na" | "tr";
  cantillation: boolean;
  words: Record<number, Word[]>;
  visibleWords: (v: number) => Word[];
  ptText: (v: number) => string | undefined;
  ptName?: string; // nome da tradução de ptText (para citar ao copiar)
  selWord: { word: Word; verse: number } | null;
  setSelWord: (w: { word: Word; verse: number } | null) => void;
  tab: PanelTab;
  setTab: (t: PanelTab) => void;
  onClose: () => void;
};

export function VersePanel(p: Props) {
  const { book, chapter, vStart, vEnd, lang, tab, setTab, selWord, setSelWord } = p;
  const bookId = book.id;
  const [lang0] = useLang();
  const label = lang0 === "pt" ? formatPassage({ book, chapter, vStart, vEnd }) : passageLabel(book, lang0, chapter, vStart, vEnd);
  const verses = range(vStart, Math.min(vEnd, vStart + 11));
  const t = useT();
  const [uiLang] = useLang();

  const TABS: { id: PanelTab; label: string }[] = [
    { id: "original", label: t("tabOriginal") },
    { id: "contexto", label: t("tabContext") },
    { id: "comentarios", label: t("tabComments") },
    { id: "confissoes", label: t("tabConfessions") },
    { id: "referencias", label: t("tabXrefs") },
    { id: "biblioteca", label: t("tabLibrary") },
    { id: "mapa", label: t("tabMap") },
    { id: "tempo", label: t("tabTime") },
    lang === "gr" ? { id: "variantes", label: t("tabVariants") } : { id: "lxx", label: t("tabLxx") },
    { id: "ia", label: t("tabAssistant") },
    { id: "notas", label: t("tabNotes") },
  ];

  // a aba ativa fica visível na faixa de abas (ex.: ao abrir pelo botão Anotar ou Perguntar)
  useEffect(() => {
    document.querySelector<HTMLElement>(`[data-tab="${tab}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [tab]);

  // Esc fecha
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && p.onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [p]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-panel">
      <div className="flex justify-center pt-2 lg:hidden" aria-hidden>
        <span className="h-1.5 w-10 rounded-full bg-line" />
      </div>
      <div className="flex items-start gap-2 border-b border-line px-3 pb-2 pt-1.5 lg:pt-3">
        <div className="min-w-0 flex-1">
          <div className="font-serif text-lg font-semibold leading-tight">{label}</div>
          <div className="text-xs text-muted">{verseLanguage(lang, p.words[vStart] || [], p.edition, t)}</div>
          <a href={logosPassage(book, chapter, vStart, vEnd)} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">
            {t("openPassageLogos")} ↗
          </a>
        </div>
        <Link href={`/imprimir?ref=${bookId}.${chapter}.${vStart}-${vEnd}`} className="mt-0.5 rounded border border-line px-1 text-[10px] font-semibold leading-4 text-muted hover:text-accent" title={t("exportPdf")}>
          PDF
        </Link>
        <button onClick={p.onClose} className="-mr-1 rounded px-2 text-xl leading-none text-muted hover:bg-accent-soft" aria-label={t("closePanel")}>
          ×
        </button>
      </div>
      <VerseActions
        bookId={bookId}
        chapter={chapter}
        vStart={vStart}
        vEnd={vEnd}
        label={label}
        href={passageHref({ book, chapter, vStart, vEnd })}
        text={() => `${label} — ${range(vStart, vEnd).map((v) => p.ptText(v) || "").join(" ").trim()} (${p.ptName || "Bíblia Livre"})`}
        onNote={() => setTab("notas")}
        onAsk={() => setTab("ia")}
      />
      <div className="flex gap-1 overflow-x-auto border-b border-line px-2 py-1.5 scrollbar-thin no-print">
        {TABS.map((t) => (
          <button
            key={t.id}
            data-tab={t.id}
            onClick={() => {
              setTab(t.id);
              if (t.id === "original") setSelWord(null);
            }}
            className={`shrink-0 rounded-md px-3 py-1 text-sm ${tab === t.id ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 scrollbar-thin"><div className="fs-scale">
        {tab === "original" &&
          (selWord ? (
            <div>
              <button onClick={() => setSelWord(null)} className="mb-3 text-sm text-accent hover:underline">
                ‹ {t("backTo")} {book.abbr} {chapter}:{selWord.verse}
              </button>
              <WordPanel word={selWord.word} refLabel={`${book.abbr} ${chapter}:${selWord.verse}`} bookId={bookId} chapter={chapter} />
            </div>
          ) : (
            <div className="space-y-5">
              {verses.map((v) => (
                <VerseWords
                  key={v}
                  v={v}
                  lang={lang}
                  pt={p.ptText(v)}
                  words={p.visibleWords(v)}
                  cantillation={p.cantillation}
                  multi={vEnd > vStart}
                  uiLang={uiLang}
                  t={t}
                  onWord={(w) => setSelWord({ word: w, verse: v })}
                />
              ))}
              {vEnd > vStart + 11 && <p className="text-xs text-muted">{t("first12")}</p>}
              <p className="border-t border-line pt-2 text-[11px] leading-snug text-muted">{ORIGINAL_CREDIT}. Glosas e morfologia: STEPBible; glosas em inglês.</p>
            </div>
          ))}
        {tab === "contexto" && <ContextPanel bookId={bookId} chapter={chapter} />}
        {tab === "comentarios" && <CommentaryPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "confissoes" && <ConfessionPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "referencias" && <XrefPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "ia" && <AssistantPanel key={`${bookId}.${chapter}.${vStart}.${vEnd}`} bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "biblioteca" && <LibraryPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "mapa" && <MapPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "tempo" && <TimelinePanel bookId={bookId} chapter={chapter} />}
        {tab === "lxx" && <LxxPanel bookId={bookId} chapter={chapter} vStart={vStart} vEnd={vEnd} />}
        {tab === "variantes" && (
          <VariantsPanel
            words={p.words}
            vStart={vStart}
            vEnd={vEnd}
            onWord={(w, v) => {
              setSelWord({ word: w, verse: v });
              setTab("original");
            }}
          />
        )}
        {tab === "notas" && <NotesPanel passage={{ book, chapter, vStart, vEnd }} />}
      </div></div>
    </div>
  );
}

function VerseWords({ v, lang, pt, words, cantillation, multi, onWord, uiLang, t }: { v: number; lang: "he" | "gr"; pt?: string; words: Word[]; cantillation: boolean; multi: boolean; onWord: (w: Word) => void; uiLang: Lang; t: (k: string) => string }) {
  const [plain, setPlain] = useState(false);
  const text = words.map((w) => (lang === "he" && !cantillation ? stripCantillation(w.text) : w.text)).join(" ");
  return (
    <section>
      {multi && <div className="mb-1 text-xs font-semibold text-accent">v. {v}</div>}
      {pt && <p className="mb-2 font-reading !text-[0.95rem] text-muted">{pt}</p>}
      {words.length > 0 && (
        <p className={`mb-2 ${lang === "he" ? "hebrew text-right" : "greek"}`} lang={lang === "he" ? "he" : "grc"} dir={lang === "he" ? "rtl" : "ltr"}>
          {text}
        </p>
      )}
      {!words.length && <p className="text-sm text-muted">{t("noOriginal")}</p>}
      {words.length > 0 && (
        <>
          <div className="mb-1 flex items-center justify-between text-[11px] uppercase tracking-wide text-muted">
            <span>
              {t("wordByWord")}{" "}
              <span className="normal-case tracking-normal">
                {uiLang === "pt" && words.some((w) => w.pt) ? "(glosas: tradução automática do inglês)" : uiLang === "pt" ? "(glosas em inglês)" : ""}
              </span>
            </span>
            <button onClick={() => setPlain(!plain)} className="normal-case hover:text-accent">
              {plain ? t("detailed") : t("compact")}
            </button>
          </div>
          <ol className="divide-y divide-line/60 rounded-lg border border-line">
            {words.map((w) => (
              <li key={w.index}>
                <button onClick={() => onWord(w)} className="flex w-full items-start gap-3 px-2.5 py-2 text-left hover:bg-accent-soft">
                  <span
                    className={`w-[38%] shrink-0 ${lang === "he" ? "hebrew text-right !text-[1.35rem] !leading-snug" : "greek !text-[1.15rem]"} ${
                      w.differs ? "underline decoration-gold decoration-dotted underline-offset-4" : ""
                    }`}
                    dir={lang === "he" ? "rtl" : "ltr"}
                  >
                    {lang === "he" && !cantillation ? stripCantillation(w.text) : w.text}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug">
                    <span className="italic text-muted">{w.translit}</span>
                    <Pronounce text={w.text} translit={w.translit} lang={lang} />{" "}
                    <span className="font-medium">“{shownGloss(w, uiLang)}”</span>
                    {!plain && (
                      <span className="block text-xs text-muted">
                        {w.lemma && <span className={lang === "gr" ? "greek !text-[0.85rem] text-ink" : ""}>{w.lemma} · </span>}
                        <span className="text-accent">{w.strong}</span> · {tMorph(morphSummary(w), uiLang)}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

function morphSummary(w: Word) {
  try {
    const m = w.lang === "he" ? parseHebrewMorph(w.morph) : parseGreekMorph(w.morph);
    const s = (m.summary || "").replace(/^.*?:\s*/, "");
    return w.lang === "he" && w.morph.startsWith("A") ? `aramaico · ${s}` : s;
  } catch {
    return w.morph;
  }
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
