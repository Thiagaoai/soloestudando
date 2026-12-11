// Marca do Solo Estudando e avatar do Knox (assistente de estudo).
/** opção de logo escolhida (public/brand/logo-{a,b,c}.svg) */
export const LOGO = "a";

export function Logo({ size = 32, word = true, className = "" }: { size?: number; word?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <img src={`/brand/logo-${LOGO}.svg`} alt="" width={size} height={size} className="shrink-0 rounded-[22%]" />
      {word && (
        <span className="font-serif text-[1.15rem] leading-none tracking-tight text-ink">
          <b className="font-extrabold">Solo</b> <span className="font-normal">Estudando</span>
        </span>
      )}
    </span>
  );
}

export type KnoxMood = "saudacao" | "pensando" | "respondendo" | "celebrando" | "explicando";
/** Avatar do Knox. `animate` dá vida de leve ao mascote (respeita "reduzir movimento" do sistema). */
export function KnoxAvatar({
  mood = "saudacao",
  size = 40,
  ring = true,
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
    <img
      src={`/brand/knox-${mood}${size <= 44 ? "-rosto" : ""}.svg`}
      alt="Knox"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 self-start rounded-full bg-[#fff6e8] ${ring ? "ring-2 ring-ember/70" : ""} ${animate ? `knox-anim knox-${mood}` : ""} ${className}`}
    />
  );
}
