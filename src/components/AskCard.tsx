"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconAsk } from "./Icons";

/** Card da home: pergunta ao Knox, o assistente de estudo (a passagem é detectada na pergunta ou vem da última leitura). */
export function AskCard() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/assistente?q=${encodeURIComponent(q.trim())}` : "/assistente");
      }}
      className="mx-auto mt-4 max-w-2xl rounded-2xl border-2 border-accent/40 bg-panel p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-bg">
          <IconAsk className="h-6 w-6" />
        </span>
        <span>
          <span className="block font-serif text-xl font-semibold">Pergunte ao Knox</span>
          <span className="block text-sm text-muted">Seu assistente de estudo (IA): responde com base no original, nos léxicos, comentários e confissões do app, sempre citando a fonte.</span>
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ex.: O que significa “está consumado” em Jo 19:30?"
          className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2.5 text-base"
          aria-label="Sua pergunta"
        />
        <button className="shrink-0 rounded-lg bg-accent px-4 py-2.5 font-medium text-bg">Perguntar</button>
      </div>
    </form>
  );
}
