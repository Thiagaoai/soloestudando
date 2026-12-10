"use client";
// Dicionários abertos da UBS (CC BY-SA 4.0): grego do NT (revisão do Louw-Nida) e hebraico bíblico (SDBH),
// com domínios semânticos navegáveis e todas as referências.
import Link from "next/link";
import { Gloss } from "@/components/Glossary";
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/data";
import { BOOK_BY_ID, passageHref } from "@/lib/books";
import { useLang, type Lang } from "@/lib/i18n";

type Meaning = { c: string; d: { c: string; n: string }[]; def: string; gl: string[]; cm: string; r: string[]; ai?: number };
type Entry = { l: string; p: string; m: Meaning[] };
type DomIdx = Record<string, { n: string; w: [string, string, string, string][] }>;

const UI: Record<Lang, Record<string, string>> = {
  pt: { gr: "Dicionário UBS do grego do NT (Louw-Nida revisado)", he: "Dicionário UBS do hebraico bíblico (SDBH)", refs: "referências", comment: "Comentário", sib: "Palavras do mesmo domínio", ai: "Definição traduzida por IA pela UBS (revisão humana recomendada).", attr: "© Sociedades Bíblicas Unidas, 2023, CC BY-SA 4.0." },
  en: { gr: "UBS Dictionary of the Greek New Testament (revised Louw-Nida)", he: "UBS Dictionary of Biblical Hebrew (SDBH)", refs: "references", comment: "Comment", sib: "Words in the same domain", ai: "Definition machine-translated by UBS (human review recommended).", attr: "© United Bible Societies, 2023, CC BY-SA 4.0." },
  es: { gr: "Diccionario UBS del griego del NT (Louw-Nida revisado)", he: "Diccionario UBS del hebreo bíblico (SDBH)", refs: "referencias", comment: "Comentario", sib: "Palabras del mismo dominio", ai: "Definición traducida por IA por la UBS (se recomienda revisión humana).", attr: "© Sociedades Bíblicas Unidas, 2023, CC BY-SA 4.0." },
};
const ATTR_LONG = {
  G: "UBS Dictionary of New Testament Greek, © United Bible Societies, 2023. Adapted from Semantic Dictionary of Biblical Greek, © UBS 2018-2023, adapted from Louw & Nida, Greek-English Lexicon of the New Testament: Based on Semantic Domains, © UBS 1988, 1989.",
  H: "UBS Dictionary of Biblical Hebrew, © United Bible Societies, 2023. Adapted from Semantic Dictionary of Biblical Hebrew, © 2000-2023 United Bible Societies.",
};

const bucket = (s: string) => `${s[0]}${String(Math.floor(parseInt(s.slice(1, 5), 10) / 100)).padStart(2, "0")}`;

export function UbsEntry({ strong }: { strong: string }) {
  const [lang] = useLang();
  const key = strong.slice(0, 5);
  const kind = key[0] as "G" | "H";
  const [data, setData] = useState<Entry[] | null | undefined>(undefined);
  const [dom, setDom] = useState<{ code: string; n: string } | null>(null);
  const u = UI[lang];
  useEffect(() => {
    let alive = true;
    setData(undefined);
    setDom(null);
    fetchJson<Record<string, Entry[]>>(`/data/ubs/${lang}/${bucket(key)}.json`)
      .then((d) => alive && setData(d[key] || null))
      .catch(() => alive && setData(null));
    return () => {
      alive = false;
    };
  }, [key, lang]);
  if (!data) return null;
  return (
    <section className="rounded-lg border border-line p-2.5">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{kind === "G" ? u.gr : u.he}{kind === "G" && <Gloss k="ln" />}</h3>
      {data.map((e, ei) => (
        <div key={ei} className="space-y-2">
          <div className="text-sm">
            <span className={kind === "H" ? "hebrew !text-xl" : "greek !text-lg"}>{e.l}</span> <span className="text-xs text-muted">{e.p}</span>
          </div>
          {e.m.map((m, i) => (
            <Meaning key={i} m={m} n={e.m.length > 1 ? i + 1 : 0} u={u} onDomain={(code, n) => setDom({ code, n })} />
          ))}
        </div>
      ))}
      {dom && <DomainWords kind={kind} lang={lang} code={dom.code} name={dom.n} title={u.sib} current={key} onClose={() => setDom(null)} />}
      <p className="mt-2 text-[10px] leading-snug text-muted">{ATTR_LONG[kind]} CC BY-SA 4.0 · github.com/ubsicap/ubs-open-license</p>
    </section>
  );
}

function Meaning({ m, n, u, onDomain }: { m: Meaning; n: number; u: Record<string, string>; onDomain: (code: string, n: string) => void }) {
  const [showRefs, setShowRefs] = useState(false);
  const [showCm, setShowCm] = useState(false);
  return (
    <div className="border-t border-line/60 pt-1.5 text-sm">
      <div className="flex flex-wrap items-center gap-1">
        {n > 0 && <b className="text-accent">{n}.</b>}
        {m.c && <span className="rounded bg-accent-soft px-1 text-[11px] text-accent">L-N {m.c}</span>}
        {m.d.map((d) => (
          <button key={d.c} onClick={() => onDomain(d.c, d.n)} className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted hover:border-accent hover:text-accent">
            {d.n}
          </button>
        ))}
      </div>
      {m.gl.length > 0 && <p className="mt-1 font-medium">{m.gl.join("; ")}</p>}
      {m.def && <p className="text-muted">{m.def}</p>}
      {m.ai ? <p className="text-[10px] italic text-muted">{u.ai}</p> : null}
      <div className="mt-1 flex gap-3 text-xs">
        {m.r.length > 0 && (
          <button onClick={() => setShowRefs(!showRefs)} className="text-accent hover:underline">
            {m.r.length} {u.refs}
          </button>
        )}
        {m.cm && (
          <button onClick={() => setShowCm(!showCm)} className="text-accent hover:underline">
            {u.comment}
          </button>
        )}
      </div>
      {showCm && <p className="mt-1 text-xs leading-relaxed">{m.cm}</p>}
      {showRefs && (
        <p className="mt-1 text-xs leading-relaxed">
          {m.r.map((r, i) => {
            const [b, c, v] = r.split(".");
            const bk = BOOK_BY_ID[b];
            if (!bk) return null;
            return (
              <span key={r}>
                <Link href={passageHref({ book: bk, chapter: +c, vStart: +v, vEnd: +v })} className="text-accent hover:underline">
                  {bk.abbr} {c}:{v}
                </Link>
                {i < m.r.length - 1 ? "; " : ""}
              </span>
            );
          })}
        </p>
      )}
    </div>
  );
}

function DomainWords({ kind, lang, code, name, title, current, onClose }: { kind: "G" | "H"; lang: Lang; code: string; name: string; title: string; current: string; onClose: () => void }) {
  const [idx, setIdx] = useState<DomIdx | null>(null);
  useEffect(() => {
    fetchJson<DomIdx>(`/data/ubs/${lang}/dom-${kind}.json`).then(setIdx).catch(() => setIdx({}));
  }, [kind, lang]);
  // inclui os subdomínios (códigos que começam com o código escolhido)
  const words = idx ? Object.entries(idx).filter(([c]) => c.startsWith(code)).flatMap(([, d]) => d.w) : null;
  return (
    <div className="mt-2 rounded border border-accent/40 bg-accent-soft/30 p-2 text-sm">
      <div className="mb-1 flex items-center justify-between">
        <b className="text-xs">
          {title}: {name}
        </b>
        <button onClick={onClose} className="text-muted" aria-label="×">
          ×
        </button>
      </div>
      {!words && <p className="text-xs text-muted">…</p>}
      {words && (
        <ul className="max-h-64 space-y-0.5 overflow-y-auto">
          {words.slice(0, 300).map(([l, s, g, c], i) => (
            <li key={i} className={s === current ? "font-semibold" : ""}>
              <Link href={`/lexico/${s}`} className="hover:text-accent">
                <span className={kind === "H" ? "hebrew !text-base" : "greek !text-base"}>{l}</span>
              </Link>{" "}
              <span className="text-xs text-muted">
                {g} {c && `· ${c}`} · {s}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
