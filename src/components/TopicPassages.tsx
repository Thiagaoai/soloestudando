"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPassage, parseStepRef, passageHref } from "@/lib/books";
import { getText } from "@/lib/data";

export function TopicPassages({ passagens }: { passagens: { ref: string; nota: string }[] }) {
  return (
    <ul className="space-y-3">
      {passagens.map((p) => (
        <Item key={p.ref} refStr={p.ref} nota={p.nota} />
      ))}
    </ul>
  );
}

function Item({ refStr, nota }: { refStr: string; nota: string }) {
  const p = parseStepRef(refStr)!;
  const [txt, setTxt] = useState("");
  useEffect(() => {
    getText("blivre", p.book.id).then((d) => {
      const ch = d[p.chapter - 1] || [];
      setTxt(ch.slice(p.vStart! - 1, p.vEnd!).join(" ").replace(/\[\s*([^\]]*?)\s*\]/g, "$1"));
    });
  }, [refStr]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <li className="rounded-lg border border-line bg-panel p-3">
      <Link href={passageHref(p)} className="font-semibold text-accent hover:underline">{formatPassage(p)} →</Link>
      <span className="ml-2 text-sm text-muted">{nota}</span>
      <p className="mt-1 font-reading !text-[0.95rem]">{txt || "…"}</p>
    </li>
  );
}
