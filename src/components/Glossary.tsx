"use client";
import { useState } from "react";

/** Uma frase em português para cada termo técnico que aparece no app. */
export const GLOSSARY = {
  tr: "Textus Receptus é o texto grego impresso no séc. XVI (aqui na edição de Scrivener, 1894), base da KJV e da Almeida antiga; o texto crítico (Nestle-Aland 27/28) é reconstruído a partir dos manuscritos mais antigos descobertos depois.",
  lxx: "LXX (Septuaginta) é a tradução grega do Antigo Testamento feita por judeus entre os séculos III e I a.C., muito citada pelos apóstolos.",
  strong: "Número Strong é o código que James Strong (1890) deu a cada palavra hebraica (H) e grega (G) da Bíblia, usado para ligar o texto aos dicionários.",
  ln: "L-N é a numeração do léxico de Louw e Nida, que agrupa as palavras gregas por domínios de sentido (por exemplo, 57 = posse e transferência).",
  morph: "O código de morfologia resume a forma gramatical da palavra (classe, tempo, voz, modo, caso, número, gênero); a tabela abaixo o traduz por extenso.",
  tvtms: "TVTMS é a tabela da Tyndale House que converte a numeração de capítulos e versículos entre as tradições (hebraica, grega, latina e inglesa).",
  abbott: "Abbott-Smith é um léxico grego-inglês do Novo Testamento publicado em 1922, hoje em domínio público.",
  dstrong: "dStrong (Strong desambiguado) é a divisão feita pela STEPBible de um mesmo número Strong em sentidos ou pessoas diferentes (ex.: dois homens com o mesmo nome).",
} as const;

export type GlossKey = keyof typeof GLOSSARY;

export function Gloss({ k, className = "" }: { k: GlossKey; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label="O que é isto?"
        className={`ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-line align-middle text-[10px] font-semibold normal-case leading-none text-muted hover:border-accent hover:text-accent ${className}`}
      >
        ?
      </button>
      {open && <span className="mt-1 block rounded bg-accent-soft/60 px-2 py-1 text-xs font-normal normal-case tracking-normal text-ink">{GLOSSARY[k]}</span>}
    </>
  );
}
