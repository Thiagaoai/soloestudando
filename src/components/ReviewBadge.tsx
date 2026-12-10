/** Selo discreto para textos escritos pelo projeto (contexto, temas) que ainda não passaram por revisão teológica. */
export function ReviewBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block rounded-full border border-gold/60 px-2 py-0.5 align-middle text-[10px] font-normal normal-case tracking-normal text-gold ${className}`}
      title="Texto escrito para este app a partir das fontes citadas; ainda não revisado por um teólogo."
    >
      texto do projeto, revisão pendente
    </span>
  );
}
