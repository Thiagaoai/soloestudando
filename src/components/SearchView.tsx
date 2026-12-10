"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPassage, parseReference, passageHref } from "@/lib/books";
import { search, searchOriginal, type Hit, type OrigHit } from "@/lib/search";
import { useT } from "@/lib/i18n";

const SCOPES = [
  { id: "biblia", label: "scopeBible" },
  { id: "confissoes", label: "scopeConf" },
  { id: "biblioteca", label: "scopeLib" },
];

export function SearchView() {
  const sp = useSearchParams();
  const tr = useT();
  const router = useRouter();
  const [q, setQ] = useState(sp.get("q") || "");
  const scope = sp.get("scope") || "biblia";
  const ver = sp.get("ver") || "blivre";
  const t = sp.get("t") || "";
  const [res, setRes] = useState<{ hits: Hit[]; total: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [prog, setProg] = useState<[number, number] | null>(null);
  const query = sp.get("q") || "";
  const [orig, setOrig] = useState<OrigHit[]>([]);
  useEffect(() => {
    let alive = true;
    setOrig([]);
    if (query.trim().length >= 2) searchOriginal(query).then((r) => alive && setOrig(r)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [query]);

  useEffect(() => {
    if (query.length < 3) return;
    let alive = true;
    setLoading(true);
    setProg(null);
    search(query, scope, ver, t, (d, n) => alive && setProg([d, n]))
      .then((r) => alive && setRes(r))
      .catch(() => alive && setRes({ hits: [], total: 0 }))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [query, scope, ver, t]);

  const go = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ q, scope, ver, t, ...patch });
    router.replace(`/busca?${p}`);
  };
  const strong = /^[HG]\d{1,4}[A-Z]?$/i.test(query.trim()) ? query.trim().toUpperCase() : null;
  const ref = query ? parseReference(query) : null;
  const esc = query.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const mark = (s: string) => {
    const n = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const i = n.indexOf(esc.toLowerCase());
    if (i < 0) return s;
    return (
      <>
        {s.slice(0, i)}
        <mark className="bg-hl text-ink">{s.slice(i, i + query.length)}</mark>
        {s.slice(i + query.length)}
      </>
    );
  };
  return (
    <div className="mt-4 space-y-3">
      <form onSubmit={(e) => { e.preventDefault(); go({ q }); }} className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus placeholder="Palavra ou frase (mín. 3 letras), número Strong (G26, H430)…" className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-3 py-2" />
        <button className="rounded-lg bg-accent px-4 text-bg">{tr("searchBtn")}</button>
      </form>
      <div className="flex flex-wrap items-center gap-1 text-sm">
        {SCOPES.map((s) => (
          <button key={s.id} onClick={() => go({ scope: s.id })} className={`rounded-full border px-3 py-1 ${scope === s.id ? "border-accent bg-accent text-bg" : "border-line"}`}>
            {tr(s.label)}
          </button>
        ))}
        {scope === "biblia" && (
          <>
            <select value={ver} onChange={(e) => go({ ver: e.target.value })} className="ml-2 rounded border border-line bg-panel px-2 py-1">
              <option value="blivre">Bíblia Livre</option>
              <option value="bpm">Bíblia Portuguesa Mundial</option>
              <option value="kjv">King James</option>
              <option value="bsb">Berean Standard Bible</option>
              <option value="rv">Reina-Valera 1909</option>
            </select>
            <select value={t} onChange={(e) => go({ t: e.target.value })} className="rounded border border-line bg-panel px-2 py-1">
              <option value="">AT + NT</option>
              <option value="AT">Antigo Testamento</option>
              <option value="NT">Novo Testamento</option>
            </select>
          </>
        )}
      </div>
      {strong && <p className="text-sm">Número Strong detectado: <Link className="text-accent underline" href={`/lexico/${strong}`}>abrir o verbete {strong} com todas as ocorrências</Link></p>}
      {orig.length > 0 && (
        <div className="rounded-lg border border-line bg-panel p-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">No texto original (hebraico/grego)</p>
          <ul className="space-y-1">
            {orig.map((o) => (
              <li key={o.strong} className="text-sm">
                <Link href={`/lexico/${o.strong}`} className="text-accent hover:underline">
                  <span className={o.strong.startsWith("H") ? "hebrew !text-lg" : "greek !text-lg"}>{o.lemma}</span>
                </Link>{" "}
                <i>{o.translit}</i> — {o.gloss} <span className="text-xs text-muted">(glosa em inglês) · {o.strong} · {o.n} ocorrências</span>{" "}
                <Link href={`/lexico/${o.strong}`} className="text-xs text-accent underline">
                  verbete e ocorrências
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {ref?.ok && <p className="text-sm">Referência detectada: <Link className="text-accent underline" href={passageHref(ref.passage)}>abrir {formatPassage(ref.passage)}</Link></p>}
      {scope !== "biblia" && <p className="text-xs text-muted">Confissões e obras da biblioteca estão em inglês: busque termos em inglês (justification, covenant, elect…).</p>}
      {loading && <p className="text-muted">{tr("searching")}{prog ? ` (${prog[0]} de ${prog[1]})` : ""}</p>}
      {res && !loading && query.length >= 3 && (
        <>
          <p className="text-sm text-muted">{res.total.toLocaleString()} {tr("results")}{res.total > res.hits.length ? ` — mostrando ${res.hits.length}` : ""}</p>
          <ul className="space-y-1.5">
            {res.hits.map((h, i) => (
              <li key={i} className="rounded-lg border border-line bg-panel p-2">
                <Link href={h.href} className="text-sm font-semibold text-accent hover:underline">{h.ref}</Link>
                <span className="ml-2 text-xs text-muted">{h.title}</span>
                <p className="font-reading !text-[0.95rem]">{mark(h.snippet)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
