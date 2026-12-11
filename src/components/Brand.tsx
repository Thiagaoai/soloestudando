// Marca do Solo Estudando e avatar do Knox (assistente de estudo).
/** opção de logo escolhida (public/brand/logo-{a,b,c}.svg) */
export const LOGO = "a";

export function Logo({ size = 32, word = true, className = "" }: { size?: number; word?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <img src={`/brand/logo-${LOGO}.svg`} alt="" width={size} height={size} className="shrink-0 rounded-[22%]" />
      {word && (
        <span className="font-serif text-[1.15rem] leading-none tracking-tight text-ink">
          <b className="font-semibold">Solo</b> <span className="font-normal">Estudando</span>
        </span>
      )}
    </span>
  );
}

export type KnoxMood = "saudacao" | "pensando" | "respondendo" | "celebrando" | "explicando";

/**
 * Knox: só um nome com um monograma tipográfico discreto (sem mascote).
 * `mood` e `animate` ficam por compatibilidade; enquanto o Knox escreve, o monograma pulsa de leve.
 */
export function KnoxAvatar({
  mood = "saudacao",
  size = 40,
  animate = false,
  className = "",
}: {
  mood?: KnoxMood;
  size?: number;
  ring?: boolean;
  animate?: boolean;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label="Knox"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
      className={`inline-grid shrink-0 select-none place-items-center self-start rounded-md border border-accent/60 font-reading font-semibold leading-none text-accent ${
        animate && (mood === "pensando" || mood === "respondendo") ? "animate-pulse" : ""
      } ${className}`}
    >
      K
    </span>
  );
}
