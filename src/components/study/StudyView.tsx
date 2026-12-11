"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BOOK_BY_ID, formatPassage, nextChapter, passageHref, prevChapter } from "@/lib/books";
import { getChapterText, getLxx, getOrig, getOrigPt, type LxxBook, type OrigChapter, type VersionKey } from "@/lib/data";
import { shownGloss, toWords, stripCantillation, type Word } from "@/lib/words";
import { usePrefs } from "@/lib/prefs";
import { HL_COLORS, useHighlights } from "@/lib/highlights";
import type { PanelTab } from "./VersePanel";
import { API_BIBLE, NT_ONLY, ORIGINAL_CREDIT, READ_VERSIONS, type ApiBibleVersion, VERSION_CREDIT, bookName, passageLabel, useLang, useT, type ReadVersion } from "@/lib/i18n";
import { FontSizeControl } from "@/components/FontSize";
import { addHistory } from "@/lib/history";

const VersePanel = dynamic(() => import("./VersePanel").then((m) => m.VersePanel), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-muted">…</p>,
});

const ESV_NOTICE =
  "Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.";

/** lê ?v=16 ou ?v=16-18 */
function parseV(v: string | null, max: number): [number | undefined, number | undefined] {
  const m = v?.match(/^(\d+)(?:-(\d+))?$/);
  if (!m) return [undefined, undefined];
  const s = +m[1];
  if (s < 1 || s > max) return [undefined, undefined];
  const e = Math.min(Math.max(m[2] ? +m[2] : s, s), max);
  return [s, e];
}

export function StudyView({ bookId, chapter, initialText }: { bookId: string; chapter: number; initialText?: string[] }) {
  const book = BOOK_BY_ID[bookId];
  // o HTML estático não tem o ?v=; ele é lido depois da hidratação (o texto não é re-renderizado)
  const [vParam, setVParam] = useState<string | null>(null);
  const [vStart, vEnd] = parseV(vParam, book.verses[chapter - 1]);
  const router = useRouter();
  const [prefs, setPrefs] = usePrefs();
  const [texts, setTexts] = useState<Partial<Record<string, string[]>>>(initialText ? { blivre: initialText } : {});
  const [esvMissing, setEsvMissing] = useState(false);
  // a ESV só aparece no seletor quando o servidor tem a chave (GET /api/esv?probe=1)
  const [esvEnabled, setEsvEnabled] = useState(false);
  // traduções da API.Bible liberadas pela chave do servidor (GET /api/apibible?probe=1)
  const [apiVersions, setApiVersions] = useState<string[]>([]);
  const [apiMeta, setApiMeta] = useState<Record<string, { copyright: string }>>({});
  const [apiMissing, setApiMissing] = useState(false);
  useEffect(() => {
    fetch("/api/esv?probe=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setEsvEnabled(!!j.enabled))
      .catch(() => {});
    fetch("/api/apibible?probe=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setApiVersions(j.versions || []))
      .catch(() => {});
  }, []);
  const t = useT();
  const [uiLang] = useLang();
  const [orig, setOrig] = useState<OrigChapter | null>(null);
  const [lxx, setLxx] = useState<LxxBook | null>(null);
  const [selWord, setSelWord] = useState<{ word: Word; verse: number } | null>(null);
  const [tab, setTab] = useState<PanelTab>("original");
  const highlights = useHighlights();
  const scrolled = useRef<string>("");

  const reading = prefs.mode === "leitura";
  const verseCount = book.verses[chapter - 1];
  const open = !!vStart;
  const focusStart = vStart ?? 1;
  const focusEnd = vEnd ?? focusStart;
  // histórico de leitura (Meu estudo → Histórico; "Ler" na barra de baixo volta aqui)
  useEffect(() => addHistory(book.id, chapter, vStart ?? undefined), [book.id, chapter, vStart]);

  // versão lida de fato: sem chave, a ESV vira BSB; traduções só do NT mostram a Bíblia Livre no AT
  const ntOnlyInOt = NT_ONLY.includes(prefs.readVersion) && book.testament === "AT";
  const isApi = API_BIBLE.includes(prefs.readVersion as ApiBibleVersion);
  const effVersion: ReadVersion =
    prefs.readVersion === "esv" && esvMissing ? "bsb" : ntOnlyInOt || (isApi && apiMissing) ? "blivre" : prefs.readVersion;
  // versões necessárias: na leitura, só a escolhida (+ Bíblia Livre para o painel)
  const needed = useMemo(() => {
    const n = new Set<string>(["blivre"]);
    if (reading) n.add(effVersion);
    else {
      if (prefs.showBpm) n.add("bpm");
      if (prefs.showKjv) n.add("kjv");
    }
    return [...n];
  }, [reading, effVersion, prefs.showBpm, prefs.showKjv]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setTexts(initialText ? { blivre: initialText } : {});
    setSelWord(null);
  }, [bookId, chapter, initialText]);

  useEffect(() => {
    let alive = true;
    for (const v of needed) {
      if (v === "blivre" && initialText) continue;
      if (v === "esv") {
        // ESV: API oficial pelo Worker, sem guardar em cache (termos da Crossway)
        fetch(`/api/esv?book=${bookId}&ch=${chapter}`, { cache: "no-store" })
          .then(async (r) => {
            if (!r.ok) throw new Error(String(r.status));
            const j = (await r.json()) as { verses: string[] };
            if (alive) setTexts((x) => ({ ...x, esv: j.verses }));
          })
          .catch(() => alive && setEsvMissing(true));
        continue;
      }
      if (API_BIBLE.includes(v as ApiBibleVersion)) {
        // API.Bible: sem cache; o FUMS registra a leitura (termos da API.Bible)
        fetch(`/api/apibible?v=${v}&book=${bookId}&ch=${chapter}`, { cache: "no-store" })
          .then(async (r) => {
            if (!r.ok) throw new Error(String(r.status));
            const j = (await r.json()) as { verses: string[]; copyright: string; fumsToken: string };
            if (!alive) return;
            setTexts((x) => ({ ...x, [v]: j.verses }));
            setApiMeta((m) => ({ ...m, [v]: { copyright: j.copyright } }));
            if (j.fumsToken) trackFums(j.fumsToken);
          })
          .catch(() => alive && setApiMissing(true));
        continue;
      }
      getChapterText(v as VersionKey, bookId, chapter)
        .then((d) => alive && setTexts((x) => (x[v] ? x : { ...x, [v]: d || [] })))
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [needed, bookId, chapter, initialText]);

  // o original só é baixado quando o painel abre ou no modo de estudo
  const wantOrig = open || !reading;
  useEffect(() => {
    if (!wantOrig) return;
    let alive = true;
    setOrig(null);
    getOrig(bookId, chapter)
      .then((d) => alive && setOrig(d))
      .catch(() => alive && setOrig({ lang: book.testament === "AT" ? "he" : "gr", v: {} }));
    return () => {
      alive = false;
    };
  }, [wantOrig, bookId, chapter, book.testament]);

  useEffect(() => {
    if (book.testament === "AT" && prefs.showLxx && !reading) getLxx(bookId).then(setLxx).catch(() => {});
  }, [bookId, book.testament, prefs.showLxx, reading]);

  // mantém o versículo em foco visível acima da folha (celular) ou centralizado
  useEffect(() => {
    if (!vStart || !texts.blivre) return;
    const key = `${bookId}.${chapter}.${vStart}`;
    if (scrolled.current === key) return;
    scrolled.current = key;
    const el = document.getElementById(`v${vStart}`);
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const mobile = window.innerWidth < 1024;
    const limit = mobile ? window.innerHeight * 0.4 - 40 : window.innerHeight - 120;
    if (top < 70 || top > limit) window.scrollBy({ top: top - (mobile ? 80 : window.innerHeight / 3), behavior: "smooth" });
  }, [texts.blivre, vStart, bookId, chapter]);

  // glosas em português (tradução automática) para a interface em português
  const [origPt, setOrigPt] = useState<Record<string, string[]> | null>(null);
  useEffect(() => {
    let alive = true;
    setOrigPt(null);
    if (wantOrig && uiLang === "pt") getOrigPt(bookId, chapter).then((d) => alive && setOrigPt(d));
    return () => {
      alive = false;
    };
  }, [wantOrig, uiLang, bookId, chapter]);

  const words = useMemo(() => {
    const m: Record<number, Word[]> = {};
    if (!orig) return m;
    for (const [v, ws] of Object.entries(orig.v)) {
      m[+v] = toWords(orig.lang, ws);
      const pt = origPt?.[v];
      if (pt) m[+v].forEach((w, i) => pt[i] && (w.pt = pt[i]));
    }
    return m;
  }, [orig, origPt]);

  const lang = orig?.lang ?? (book.testament === "AT" ? "he" : "gr");
  const hasTitle = !reading && lang === "he" && words[0]?.length > 0;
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
      closePanel();
      return;
    }
    setSelWord(null);
    router.replace(passageHref({ book, chapter, vStart: s, vEnd: e }), { scroll: false });
  }

  function closePanel() {
    setSelWord(null);
    router.replace(passageHref({ book, chapter }), { scroll: false });
  }

  function openWord(word: Word, verse: number) {
    setSelWord({ word, verse });
    setTab("original");
    if (!(vStart && vStart <= verse && verse <= (vEnd ?? vStart))) router.replace(passageHref({ book, chapter, vStart: verse, vEnd: verse }), { scroll: false });
  }

  // seleção de texto com o dedo/mouse abre o intervalo selecionado
  useEffect(() => {
    if (!reading) return;
    const onUp = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const find = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>("[data-v]");
      const a = find(sel.anchorNode),
        b = find(sel.focusNode);
      if (!a || !b) return;
      const x = +a.dataset.v!,
        y = +b.dataset.v!;
      if (x === y) return;
      router.replace(passageHref({ book, chapter, vStart: Math.min(x, y), vEnd: Math.max(x, y) }), { scroll: false });
    };
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    return () => {
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
    };
  }, [reading, router, book, chapter]);

  const edition = prefs.edition;
  // ?aba=contexto|comentarios|confissoes|mapa|… abre o painel na aba pedida (links da home); ?w=lema abre a palavra
  const onTabParam = useCallback((a: string) => {
    const tabs: PanelTab[] = ["original", "contexto", "comentarios", "confissoes", "referencias", "variantes", "lxx", "mapa", "tempo", "biblioteca", "ia", "notas"];
    if (a === "perguntar") setTab("ia");
    else if ((tabs as string[]).includes(a)) setTab(a as PanelTab);
  }, []);
  const [wParam, setWParam] = useState<string | null>(null);
  const wDone = useRef("");
  useEffect(() => {
    if (!wParam || !vStart || wDone.current === `${chapter}:${vStart}:${wParam}`) return;
    const ws = words[vStart];
    if (!ws?.length) return;
    const norm = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").toLowerCase();
    const w = ws.find((x) => norm(x.text).includes(norm(wParam)) || x.strong === wParam);
    if (w) {
      wDone.current = `${chapter}:${vStart}:${wParam}`;
      setSelWord({ word: w, verse: vStart });
      setTab("original");
    }
  }, [wParam, words, vStart, chapter]);
  const visibleWords = (v: number) => (words[v] || []).filter((w) => w.lang === "he" || (edition === "tr" ? w.inTR : w.inNA));
  const verseDiffers = (v: number) => lang === "gr" && (words[v] || []).some((w) => w.differs && /[NK]/.test((w.type || "").replace(/[^A-Z()]/g, "")));
  const ptText = (v: number) => cleanPt((reading ? texts[effVersion] : undefined)?.[v - 1] ?? texts.blivre?.[v - 1]);

  const cols: { key: string; label: string }[] = [];
  if (prefs.showBlivre) cols.push({ key: "blivre", label: "Bíblia Livre" });
  if (prefs.showBpm) cols.push({ key: "bpm", label: "BPM" });
  if (prefs.showKjv) cols.push({ key: "kjv", label: "KJV" });
  if (prefs.showOrig && prefs.mode === "paralelo") cols.push({ key: "orig", label: lang === "he" ? "Hebraico (WLC)" : edition === "tr" ? "Grego (TR 1894)" : "Grego (NA28 · TAGNT)" });
  if (lang === "he" && prefs.showLxx && prefs.mode === "paralelo") cols.push({ key: "lxx", label: "Septuaginta (LXX)" });

  const shownVersion: ReadVersion = effVersion;
  const readText = texts[shownVersion];

  return (
    <div className={`mx-auto px-3 py-4 sm:px-4 ${reading && !open ? "max-w-3xl" : "max-w-7xl"}`}>
      <Suspense fallback={null}>
        <VSync onChange={setVParam} onTab={onTabParam} onWord={setWParam} />
      </Suspense>
      {/* cabeçalho da passagem */}
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {prev ? (
          <Link href={passageHref(prev)} className="rounded border border-line px-2.5 py-1 text-sm hover:bg-accent-soft" title={formatPassage(prev)} aria-label={t("prevChapter")}>
            ‹ <span className="hidden sm:inline">{formatPassage(prev, true)}</span>
          </Link>
        ) : (
          <span />
        )}
        <h1 className="font-serif text-3xl font-semibold tracking-tight">
          <Link href={`/livros/${book.slug}`} className="hover:text-accent">
            {bookName(book, uiLang)}
          </Link>{" "}
          {chapter}
        </h1>
        {next ? (
          <Link href={passageHref(next)} className="rounded border border-line px-2.5 py-1 text-sm hover:bg-accent-soft" title={formatPassage(next)} aria-label={t("nextChapter")}>
            <span className="hidden sm:inline">{formatPassage(next, true)}</span> ›
          </Link>
        ) : null}
        <ChapterPicker bookId={bookId} chapter={chapter} label={t("chapter")} />
        <div className="ml-auto flex flex-wrap items-center gap-1.5 text-xs no-print">
          {reading && (
            <select
              value={prefs.readVersion}
              onChange={(e) => setPrefs({ readVersion: e.target.value as ReadVersion })}
              className="rounded border border-line bg-panel px-1.5 py-1"
              aria-label={t("version")}
            >
              {[...READ_VERSIONS]
                .filter((v) => (v.id !== "esv" || esvEnabled || prefs.readVersion === "esv") && (!API_BIBLE.includes(v.id as ApiBibleVersion) || apiVersions.includes(v.id) || prefs.readVersion === v.id))
                .sort((a, b) => (a.lang === uiLang ? 0 : 1) - (b.lang === uiLang ? 0 : 1))
                .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          )}
          <FontSizeControl />
          <select
            value={prefs.mode}
            onChange={(e) => setPrefs({ mode: e.target.value as "leitura" | "paralelo" | "interlinear" })}
            className="rounded border border-line bg-panel px-1.5 py-1"
            aria-label={t("mode")}
          >
            <option value="leitura">{t("modeRead")}</option>
            <option value="paralelo">{t("modeParallel")}</option>
            <option value="interlinear">{t("modeInterlinear")}</option>
          </select>
          {!reading && (
            <>
              <Toggle on={prefs.showBlivre} onClick={() => setPrefs({ showBlivre: !prefs.showBlivre })}>BLIVRE</Toggle>
              <Toggle on={prefs.showBpm} onClick={() => setPrefs({ showBpm: !prefs.showBpm })}>BPM</Toggle>
              <Toggle on={prefs.showKjv} onClick={() => setPrefs({ showKjv: !prefs.showKjv })}>KJV</Toggle>
              <Toggle on={prefs.showOrig} onClick={() => setPrefs({ showOrig: !prefs.showOrig })}>{lang === "he" ? "Hebraico" : "Grego"}</Toggle>
              {lang === "he" && (
                <Toggle on={prefs.showLxx} onClick={() => setPrefs({ showLxx: !prefs.showLxx })}>
                  LXX
                </Toggle>
              )}
            </>
          )}
          {lang === "gr" && (open || !reading) && (
            <select value={edition} onChange={(e) => setPrefs({ edition: e.target.value as "na" | "tr" })} className="rounded border border-line bg-panel px-1.5 py-1" title="Edição do texto grego">
              <option value="na">NA28</option>
              <option value="tr">TR 1894</option>
            </select>
          )}
          {lang === "he" && (open || !reading) && (
            <Toggle on={prefs.cantillation} onClick={() => setPrefs({ cantillation: !prefs.cantillation })}>
              {t("accents")}
            </Toggle>
          )}
        </div>
      </div>

      <div className={open ? "lg:grid lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-5" : ""}>
        {reading ? (
          <article className={`fs-scale min-w-0 ${open ? "pb-[62vh] lg:pb-0" : ""}`}>
            {!readText && <p className="p-6 text-muted">{t("loading")}</p>}
            {readText && (
              <p className="font-reading reading-text text-[1.12rem] leading-[1.85]" lang={["kjv", "bsb", "esv"].includes(shownVersion) ? "en" : shownVersion === "rv" ? "es" : "pt"}>
                {readText.map((t, i) => {
                  const v = i + 1;
                  const inFocus = open && v >= focusStart && v <= focusEnd;
                  const hl = highlights[`${bookId}.${chapter}.${v}`];
                  const para = /^\s*¶/.test(t || "") && v > 1;
                  return (
                    <span key={v}>
                      {para && <span className="block h-3" />}
                      <span
                        id={`v${v}`}
                        data-v={v}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (window.getSelection()?.toString()) return;
                          selectVerse(v, e.shiftKey);
                        }}
                        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), selectVerse(v, e.shiftKey))}
                        className={`scroll-mt-24 cursor-pointer rounded-sm transition-colors hover:bg-accent-soft/60 ${inFocus ? "bg-accent-soft underline decoration-accent/50 decoration-2 underline-offset-4" : ""}`}
                        style={hl && !inFocus ? { background: `${HL_COLORS[hl]}55` } : undefined}
                      >
                        <sup className="mr-0.5 select-none font-sans text-[0.62em] font-semibold text-accent">{v}</sup>
                        <ReadText text={t} />{" "}
                      </span>
                    </span>
                  );
                })}
              </p>
            )}
            {readText && !open && <p className="mt-6 text-center text-xs text-muted no-print">{t("tapVerse")}</p>}
            {readText && prefs.readVersion === "esv" && esvMissing && <p className="mt-3 text-center text-xs text-muted">{t("esvNotice")}</p>}
            {isApi && apiMissing && <p className="mt-3 text-center text-xs text-muted">Esta tradução depende da API.Bible, que não está ativa neste servidor; mostrando a Bíblia Livre.</p>}
            {readText && isApi && !apiMissing && (
              <p className="mt-3 text-center text-xs text-muted">
                {prefs.readVersion.toUpperCase()} · {apiMeta[prefs.readVersion]?.copyright || "texto com direitos autorais"} · fornecido por{" "}
                <a href="https://api.bible" target="_blank" rel="noreferrer" className="underline">
                  API.Bible
                </a>{" "}
                · <Link href="/fontes#direitos" className="underline">direitos autorais</Link>
              </p>
            )}
            {readText && ntOnlyInOt && (
              <p className="mt-3 text-center text-xs text-muted">Esta tradução só tem o Novo Testamento; no Antigo, mostramos a Bíblia Livre.</p>
            )}
            {readText && VERSION_CREDIT[shownVersion] && <p className="mt-4 text-[11px] leading-snug text-muted">Texto: {VERSION_CREDIT[shownVersion]}</p>}
            {readText && shownVersion === "esv" && (
              <p className="mt-4 text-[11px] leading-snug text-muted">
                {ESV_NOTICE}{" "}
                <a href="https://www.esv.org" target="_blank" rel="noreferrer" className="underline">
                  www.esv.org
                </a>
              </p>
            )}
            <div className="mt-8 flex justify-between border-t border-line pt-3 text-sm no-print">
              {prev ? <Link href={passageHref(prev)} className="text-accent hover:underline">‹ {passageLabel(prev.book, uiLang, prev.chapter)}</Link> : <span />}
              {next ? <Link href={passageHref(next)} className="text-accent hover:underline">{passageLabel(next.book, uiLang, next.chapter)} ›</Link> : <span />}
            </div>
          </article>
        ) : (
          <section className={`min-w-0 rounded-xl border border-line bg-panel ${open ? "mb-[62vh] lg:mb-0" : ""}`}>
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
            {!texts.blivre && <p className="p-6 text-muted">{t("loading")}</p>}
            <ol className="divide-y divide-line/60">
              {texts.blivre &&
                verseNums.map((v) => {
                  const inFocus = open && v >= focusStart && v <= focusEnd;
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
            <p className="border-t border-line px-4 py-2 text-[11px] leading-snug text-muted">
              {VERSION_CREDIT.blivre}
              {prefs.showKjv ? ` · ${VERSION_CREDIT.kjv}` : ""}
              {prefs.showBpm ? ` · ${VERSION_CREDIT.bpm}` : ""} · {ORIGINAL_CREDIT}
            </p>
            <div className="flex justify-between border-t border-line px-4 py-3 text-sm no-print">
              {prev ? <Link href={passageHref(prev)} className="text-accent hover:underline">‹ {passageLabel(prev.book, uiLang, prev.chapter)}</Link> : <span />}
              {next ? <Link href={passageHref(next)} className="text-accent hover:underline">{passageLabel(next.book, uiLang, next.chapter)} ›</Link> : <span />}
            </div>
          </section>
        )}

        {/* painel do versículo: folha de baixo no celular, painel lateral no computador */}
        {open && (
          <aside
            className="fixed inset-x-0 bottom-0 z-40 h-[60vh] overflow-hidden rounded-t-2xl border-t border-line lg:sticky lg:inset-auto lg:top-[60px] lg:z-auto lg:h-[calc(100vh-72px)] lg:rounded-xl lg:border lg:shadow-none print-full"
            aria-label="Estudo do versículo"
          >
            <VersePanel
              book={book}
              chapter={chapter}
              vStart={focusStart}
              vEnd={focusEnd}
              lang={lang}
              edition={edition}
              cantillation={prefs.cantillation}
              words={words}
              visibleWords={visibleWords}
              ptText={ptText}
              ptName={reading ? READ_VERSIONS.find((x) => x.id === effVersion)?.label.replace(/ · API\.Bible$/, "") : "Bíblia Livre"}
              selWord={selWord}
              setSelWord={setSelWord}
              tab={tab}
              setTab={setTab}
              onClose={closePanel}
            />
          </aside>
        )}
      </div>
    </div>
  );
}

function VSync({ onChange, onTab, onWord }: { onChange: (v: string | null) => void; onTab?: (a: string) => void; onWord?: (w: string | null) => void }) {
  const sp = useSearchParams();
  const aba = sp.get("aba");
  const w = sp.get("w");
  useEffect(() => onWord?.(w), [w, onWord]);
  // ?aba=perguntar abre o painel já no assistente (botão "Perguntar" da barra de baixo)
  useEffect(() => {
    if (aba && onTab) onTab(aba);
  }, [aba, onTab]);
  const v = sp.get("v");
  useEffect(() => onChange(v), [v, onChange]);
  return null;
}

function cleanPt(text?: string) {
  if (!text) return text;
  return text
    .replace(/¶/g, "")
    .replace(/\[\s*([^\]]*?)\s*\]/g, "$1")
    .replace(/\s+([,.;:!?)])/g, "$1")
    .trim();
}

function ReadText({ text }: { text?: string }) {
  if (!text) return null;
  let clean = text.replace(/¶/g, "").trim();
  clean = clean.replace(/\[\s*([^\]]*?)\s*\]/g, "‹$1›").replace(/\s+([,.;:!?)])/g, "$1").replace(/\(\s+/g, "(");
  const parts = clean.split(/(‹[^›]*›)/g);
  return <>{parts.map((p, i) => (p.startsWith("‹") ? <i key={i}>{p.slice(1, -1)}</i> : <span key={i}>{p}</span>))}</>;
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
  const [uiLang] = useLang();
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
            title={`${w.translit} — ${shownGloss(w, uiLang)} (${w.strong})`}
          >
            {lang === "he" && !cantillation ? stripCantillation(w.text) : w.text}
          </button>{" "}
        </span>
      ))}
    </p>
  );
}

function Interlinear({ lang, words, cantillation, selected, onWord }: { lang: "he" | "gr"; words: Word[]; cantillation: boolean; selected: number; onWord: (w: Word) => void }) {
  const [uiLang] = useLang();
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
          <span className="max-w-[9rem] text-[12px] leading-tight">{shownGloss(w, uiLang)}</span>
          <span className="text-[10px] text-accent">{w.strong}</span>
          <span className="text-[10px] text-muted">{lang === "he" ? w.morph.slice(1) : w.morph}</span>
        </button>
      ))}
    </div>
  );
}

function ChapterPicker({ bookId, chapter, label }: { bookId: string; chapter: number; label: string }) {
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
          {label} {i + 1}
        </option>
      ))}
    </select>
  );
}

/** FUMS v3 da API.Bible: carrega o script uma vez e registra a leitura (obrigatório para apps web). */
function trackFums(token: string) {
  const w = window as unknown as { fums?: (...a: unknown[]) => void; fumsData?: unknown[] };
  if (!w.fums) {
    w.fumsData = w.fumsData || [];
    w.fums = function (...a: unknown[]) {
      w.fumsData!.push(a);
    };
    const s = document.createElement("script");
    s.src = "https://pkg.api.bible/fumsV3.min.js";
    s.async = true;
    document.body.appendChild(s);
  }
  w.fums("trackView", token);
}
