"use client";
import { useState } from "react";
import { LexiconEntry } from "@/components/study/WordPanel";

export function LexiconPage({ strong }: { strong: string }) {
  const [s, setS] = useState(strong);
  return (
    <div>
      <h1 className="mb-2 font-serif text-2xl font-semibold">Léxico — {s}</h1>
      <LexiconEntry strong={s} onStrong={(x) => { setS(x); history.replaceState(null, "", `/lexico/${x}`); }} />
    </div>
  );
}
