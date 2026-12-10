"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getLibSection, getLibToc, getLibWorks, type LibSection, type LibWork } from "@/lib/data";
import { linkifyRefs } from "@/lib/html";
import { refHref } from "@/components/study/LibraryPanel";
import { BOOK_BY_ID } from "@/lib/books";

export function LibReader(props: { work: string; sec: number }) {
  return (
    <Suspense fallback={<p className="text-muted">Carregando…</p>}>
      <Reader {...props} />
    </Suspense>
  );
}

function Reader({ work, sec }: { work: string; sec: number }) {
  const sp = useSearchParams();
  const ref = sp.get("ref");
  const [w, setW] = useState<LibWork | null>(null);
  const [toc, setToc] = useState<string[]>([]);
  const [s, setS] = useState<LibSection | null>(null);
  useEffect(() => {
    getLibWorks().then((ws) => setW(ws.find((x) => x.id === work) || null));
    getLibToc(work).then(setToc);
    getLibSection(work, sec).then(setS).catch(() => setS({ t: "Seção não encontrada", p: [] }));
  }, [work, sec]);
  useEffect(() => {
    if (!s || !ref) return;
    const el = document.querySelector(".lib-text a.hit");
    el?.scrollIntoView({ block: "center" });
  }, [s, ref]);
  const [rb, rc, rv] = (ref || "").split(".");
  const html = (p: string) => {
    let h = linkifyRefs(p, refHref);
    if (ref && BOOK_BY_ID[rb]) h = h.replace(new RegExp(`href="/estudo/${BOOK_BY_ID[rb].slug}/${rc}\\?v=${rv}(?:-\\d+)?"`, "g"), (m) => `${m} class="hit"`);
    return h;
  };
  return (
    <div>
      <p className="text-sm text-muted">
        <Link href="/biblioteca" className="hover:underline">Biblioteca</Link> ·{" "}
        <Link href={`/biblioteca/${work}`} className="hover:underline">{w?.title || work}</Link>
      </p>
      <h1 className="mt-1 font-serif text-2xl font-semibold">{s?.t || "…"}</h1>
      <p className="text-sm text-muted">{w?.author} · seção {sec + 1} de {toc.length || "…"}</p>
      <div className="lib-text prose-comm mt-6 font-reading">
        {s?.p.map((p, i) => (
          <p key={i} className={/^\[\d+\]/.test(p) ? "!text-sm text-muted" : ""} dangerouslySetInnerHTML={{ __html: html(p) }} />
        ))}
      </div>
      <div className="mt-8 flex justify-between border-t border-line pt-3 text-sm">
        {sec > 0 ? <Link href={`/biblioteca/${work}/${sec - 1}`} className="text-accent hover:underline">‹ {toc[sec - 1]?.slice(0, 50)}</Link> : <span />}
        {sec < toc.length - 1 ? <Link href={`/biblioteca/${work}/${sec + 1}`} className="text-accent hover:underline">{toc[sec + 1]?.slice(0, 50)} ›</Link> : <span />}
      </div>
    </div>
  );
}
