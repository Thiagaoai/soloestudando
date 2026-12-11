"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KnoxAvatar } from "./Brand";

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
      className="mx-auto mt-4 max-w-2xl rounded-3xl border border-line bg-panel p-4 shadow-[0_8px_30px_rgba(22,34,58,0.08)] sm:p-5"
    >
      <div className="flex items-center gap-3">
        <KnoxAvatar mood="saudacao" size={64} />
        <span>
          <span className="block font-serif text-2xl font-extrabold tracking-tight">Pergunte ao Knox</span>
          <span className="block text-sm text-muted">Seu assistente de estudo (IA): responde com base no original, nos léxicos, comentários e confissões do app, sempre citando a fonte.</span>
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ex.: O que significa “está consumado” em Jo 19:30?"
          className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2.5 text-base"
          aria-label="Sua pergunta"
        />
        <button className="shrink-0 rounded-xl bg-ember px-4 py-2.5 font-semibold text-white">Perguntar</button>
      </div>
    </form>
  );
}
